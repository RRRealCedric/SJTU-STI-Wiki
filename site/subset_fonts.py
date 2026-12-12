"""Optional refresh after docs:build. Requires fonttools[woff]."""
from html import unescape
from pathlib import Path
import re

from fontTools.fontBuilder import FontBuilder
from fontTools.ttLib import TTFont

OUT = Path("site/assets/fonts")


def characters(source):
    text = unescape(re.sub(r"<[^>]*>", "", source))
    return {ord(c) for c in text if ord(c) >= 32}


def subset(style, common, article):
    # Fontsource distributes separate Unicode ranges. Join their simple glyphs
    # and weight deltas, keeping the homepage independent of the larger reader.
    family = f"noto-{style}-sc"
    files = Path("node_modules/@fontsource-variable") / family / "files"
    wanted = common | article
    glyphs = {}
    # Fontsource's standard slices omit 䇹 in 䇹政. These single-glyph
    # supplements come from google/fonts ofl/notosanssc and ofl/notoserifsc
    # (U+41F9 from each variable TTF, same license as assets/fonts/OFL.txt).
    sources = [Path("site/font-sources") / f"{family}-41f9.woff2",
               files / f"{family}-latin-wght-normal.woff2",
               *sorted(files.glob(f"{family}-[0-9]*-wght-normal.woff2"))]
    for path in sources:
        source = TTFont(path)
        cmap = source.getBestCmap()
        for code in sorted(wanted & cmap.keys()):
            key = cmap[code]
            glyph = source["glyf"][key]
            if glyph.isComposite():
                continue
            glyphs[code] = (glyph, source["hmtx"][key], source["gvar"].variations[key])
            wanted.remove(code)

    axis = source["fvar"].axes[0]
    head, header = source["head"], source["hhea"]
    for suffix, chars in [("", common), ("-reader", article - common)]:
        name = f"Wiki {style.title()}{suffix.replace('-', ' ').title()}"
        cmap = {code: f"uni{code:04X}" for code in sorted(chars & glyphs.keys())}
        data = {".notdef": (source["glyf"][".notdef"], source["hmtx"][".notdef"], [])}
        data.update({key: glyphs[code] for code, key in cmap.items()})
        builder = FontBuilder(head.unitsPerEm, isTTF=True)
        builder.setupGlyphOrder(list(data))
        builder.setupCharacterMap(cmap)
        builder.setupGlyf({k: v[0] for k, v in data.items()})
        builder.setupHorizontalMetrics({k: v[1] for k, v in data.items()})
        builder.setupHorizontalHeader(ascent=header.ascent, descent=header.descent)
        builder.setupNameTable({
            "familyName": name, "styleName": "Regular", "fullName": name,
            "psName": name.replace(" ", ""), "copyright": source["name"].getDebugName(0),
            "licenseDescription": "SIL Open Font License 1.1",
            "licenseInfoURL": source["name"].getDebugName(14),
        })
        builder.setupOS2(sTypoAscender=880, sTypoDescender=-120, usWinAscent=header.ascent,
                         usWinDescent=-header.descent, usWeightClass=int(axis.defaultValue))
        builder.setupPost()
        builder.setupFvar([("wght", axis.minValue, axis.defaultValue, axis.maxValue, "Weight")], [])
        builder.font["avar"] = source["avar"]
        builder.setupGvar({k: v[2] for k, v in data.items()})
        builder.font.recalcTimestamp = False
        builder.font["head"].created = builder.font["head"].modified = head.created
        builder.font.flavor = "woff2"
        output = OUT / f"{style}{suffix}.woff2"
        builder.save(output)
        print(output, len(cmap), "characters")


if __name__ == "__main__":
    site = Path("dist")
    home = (site / "index.html").read_text(encoding="utf-8")
    articles = "".join(p.read_text(encoding="utf-8") for p in site.rglob("*.html"))
    ui = (site / "assets/common.js").read_text(encoding="utf-8")
    titles = "".join(re.findall(r"<h[1-4]\b[^>]*>(.*?)</h[1-4]>", articles, re.S))
    OUT.mkdir(parents=True, exist_ok=True)
    subset("sans", characters(home + ui) | set(range(32, 127)), characters(articles))
    subset("serif", characters(home), characters(titles))
