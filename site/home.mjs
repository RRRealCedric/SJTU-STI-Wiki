import { paths, tools, link, preface, homeLinks, quickTemplates } from './catalog.mjs'
import { homeCopy } from './home-copy.mjs'
import { layout } from './layout.mjs'
import { icon } from './icons.mjs'

export function home(data) {
  const { field, lines, pair } = homeCopy(data)
  const principles = ['principle1', 'principle2', 'principle3'].map(pair)
  const stops = [
    ['top', field('homeLabel'), 0], ['principles', field('principlesTitle'), 2.45],
    ['paths', field('guidesTitle'), 10.75], ['home-links-title', field('resourcesTitle'), 18],
  ]
  const anchors = stops.map(([, , stop]) => `<div style="--stop:${stop}"></div>`)

  return layout({ home: true, field, content: `
  <div id="track" aria-hidden="true">${anchors.join('')}</div>
  <main id="main">
    <canvas id="fibres" aria-hidden="true"></canvas>
    <div id="stage">
      <section id="top" class="scene hero" aria-label="${field('title')}">
        <p class="eyebrow">${field('title')}</p>
        <h1>${lines('headline').map(line => `<span>${line}</span>`).join(' ')}</h1>
        <p class="intro">${lines('intro').join('<br>')}</p>
        <div class="hero-links">
          <a class="pill primary" href="#paths">${field('primaryButton')} <span>${icon('next')}</span></a>
          <a class="pill secondary" href="#home-links-title">${icon('book')} ${field('secondaryButton')}</a>
        </div>
      </section>

      <section id="principles" class="scene principles" aria-label="${field('principlesTitle')}">
        <dl>${principles.map(([word, question]) =>
          `<div><dt>${word}</dt><dd>${question}</dd></div>`
        ).join('')}</dl>
        <a class="text-link" href="${preface}">${field('prefaceLink')} ${icon('next')}</a>
      </section>

      <section id="paths" class="scene journeys" aria-label="${field('guidesTitle')}">
        <h2>${field('guidesTitle')}</h2>
        <nav>${paths.map(p => `<a href="${link(p.key)}"><strong>${field(p.key)}</strong>${icon('diagonal')}</a>`).join('')}</nav>
        <a class="text-link" href="${homeLinks.casesLink}">${field('casesLink')} ${icon('next')}</a>
      </section>

      <section id="home-links-title" class="scene desk" aria-label="${field('resourcesTitle')}">
        <div class="desk-bar"><h2>${field('resourcesTitle')}</h2><a class="text-link" href="${link('overview')}">${field('overview')} ${icon('next')}</a></div>
        <nav class="tool-list">${tools.map(p => `<a href="${link(p.key)}">
          ${icon(p.key)}<strong>${field(p.key)}</strong>${icon('diagonal')}</a>`).join('')}
        </nav>
        <nav class="quick" aria-label="${field('quickTitle')}">${Object.entries(quickTemplates).map(([key, anchor]) => `<a href="${link('templates', anchor)}">${field(key)}</a>`).join('')}</nav>
        <footer><span>${field('credit')}</span><a href="${homeLinks.readme}">${field('readme')} ${icon('next')}</a></footer>
      </section>
    </div>

    <div class="transport">
      <a class="advance" href="#${stops[1][0]}" data-back="${field('backToTop')}"><span>${icon('down')}</span><b>${stops[1][1]}</b></a>
      <nav aria-label="${field('progressLabel')}">${stops.map(([id, label]) => `<a aria-label="${label}" title="${label}" href="#${id}"></a>`).join('')}</nav>
      <button class="motion" aria-label="${field('pauseAnimation')}" data-play="${field('playAnimation')}" aria-pressed="false">${icon('pause')}${icon('play')}</button>
    </div>
  </main>` })
}
