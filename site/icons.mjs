// The mark is three intertwined strands, also used for the favicon.
export const mark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 36" fill="none" aria-hidden="true">
  <defs><linearGradient id="filament" x1="0" y1="0" x2=".9" y2="1">
    <stop stop-color="#fff1bd"/><stop offset=".45" stop-color="#f4d898"/><stop offset="1" stop-color="#c8913f"/>
  </linearGradient></defs>
  <g stroke="url(#filament)" transform="rotate(-10 28 18)">
    <path stroke-width="3.6" d="M28 18C20 5 14 3 7 8S1 29 13 29C24 29 31 7 42 7C55 7 56 25 47 28S33 24 28 18Z"/>
    <path stroke-width="1.5" d="M28 18C14 1 5 10 5 17S16 32 28 18S50 5 50 18S37 30 28 18Z"/>
  </g>
</svg>`

const icons = {
  next: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  diagonal: '<path d="M5 19 19 5M6 5h13v13"/>',
  down: '<path d="M12 3v18m-7-7 7 7 7-7"/>',
  caret: '<path d="m6 9 6 6 6-6"/>',
  search: '<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  book: '<path d="M12 6C9 4 6 4 2 4.5v14c4-.5 7-.5 10 1.5 3-2 6-2 10-1.5v-14C18 4 15 4 12 6v14"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  moon: '<path d="M20 14A8.6 8.6 0 0 1 10 4a8.7 8.7 0 1 0 10 10Z"/>',
  menu: '<path d="M3 7h18M3 16h18"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  contents: '<path d="M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1"/>',
  pause: '<path stroke-width="2.7" d="M8 5v14M16 5v14"/>',
  play: '<path fill="currentColor" d="m7 4 13 8-13 8Z"/>',
  github: '<path stroke="none" fill="currentColor" d="M12 .8a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.24.79-.55v-2.14c-3.2.7-3.88-1.36-3.88-1.36-.52-1.32-1.28-1.67-1.28-1.67-1.04-.72.08-.7.08-.7 1.15.09 1.76 1.19 1.76 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.74.4-1.25.74-1.53-2.55-.3-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.12-3.04 0 0 .96-.31 3.16 1.18a11 11 0 0 1 5.76 0c2.19-1.49 3.16-1.18 3.16-1.18.63 1.58.24 2.75.12 3.04.73.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.12c0 .31.21.66.79.55A11.5 11.5 0 0 0 12 .8Z"/>',
  skills: '<path d="M12 2 2 7l10 5 10-5L12 2Zm-10 10 10 5 10-5M2 17l10 5 10-5"/>',
  map: '<circle cx="12" cy="12" r="10"/><path d="m16.5 7.5-3 6-6 3 3-6Z"/>',
  templates: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M10 9v12"/>',
  cases: '<path d="M3 7h18v14H3zM2 3h20v4H2zM9 12h6"/>',
}

export const icon = name => `<svg aria-hidden="true" class="icon icon-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65">${icons[name]}</svg>`
