// The two title treatments share a small hand-lettered pixel alphabet.
const glyphs: Record<string, string> = {
  A: 'M0 10V3h1V1h1V0h5v1h1v2h1v7H6V7H3v3z M3 2v3h3V2z',
  D: 'M0 10V0h7v1h1v1h1v6H8v1H7v1z M3 2v6h3V2z',
  E: 'M0 10V0h8v2H3v2h4v2H3v2h5v2z',
  F: 'M0 10V0h8v2H3v2h4v2H3v4z',
  H: 'M0 0h3v4h3V0h3v10H6V6H3v4H0z',
  I: 'M0 0h3v10H0z',
  J: 'M8 0v8H7v1H6v1H2V9H1V8H0V5h3v3h2V0z',
  L: 'M0 0h3v8h5v2H0z',
  N: 'M0 0h3v1h1v2h1v1h1V0h3v10H6V8H5V7H4V5H3v5H0z',
  O: 'M0 2h1V1h1V0h5v1h1v1h1v6H8v1H7v1H2V9H1V8H0z M3 2v6h3V2z',
  P: 'M0 0h7v1h1v1h1v3H8v1H7v1H3v3H0z M3 2v3h3V2z',
  S: 'M0 2h1V1h1V0h7v2H3v2h5v1h1v3H8v1H7v1H0V8h6V6H1V5H0z',
  T: 'M0 0h9v2H6v8H3V2H0z',
  W: 'M0 0h3v7h1V3h3v4h1V0h3v8h-1v2H7V9H6V7H5v2H4v1H1V8H0z',
  Y: 'M0 0h3v3h1v1h1V3h1V0h3v3H8v1H7v1H6v5H3V5H2V4H1V3H0z',
  Z: 'M0 0h9v3H8v1H7v1H6v1H5v1H4v1h5v2H0V7h1V6h1V5h1V4h1V3h1V2H0z',
}

function line(word: string, top: boolean) {
  let x = 0
  const paths = [...word].map(c => {
    const path = `<path transform="translate(${x})" d="${glyphs[c]}"/>`
    x += (c === 'I' ? 3 : c === 'W' ? 11 : 'EFJL'.includes(c) ? 8 : 9) + 1
    return path
  }).join('')
  const id = top ? 'upper' : 'lower'
  const colors = top
    ? ['#fffce0','#ffed95','#ffca45','#ff971d','#ffd44a','#ffda5c']
    : ['#ffbd70','#ff683d','#ff3925','#df141c','#fc2824','#ff5632']
  const stops = colors.map((color,i) => `<stop offset="${[0,.13,.48,.48,.86,1][i]}" stop-color="${color}"/>`).join('')
  return `<g transform="translate(${top ? '7 2' : '1 14.2'}) skewX(-10) scale(${(top ? 88 : 100)/(x-1)} 1)">
    <defs>
      <linearGradient id="${id}-color" x2="0%" y2="100%">${stops}</linearGradient>
      <g id="${id}" fill-rule="evenodd">${paths}</g>
    </defs>
    <use href="#${id}" y="0.8" stroke="#180c1a" stroke-width="2.2"/>
    <use href="#${id}" stroke="#1e0e1d" stroke-width="1.8"/>
    <use href="#${id}" y="1" fill="#6b151a" stroke="#6b151a" stroke-width=".28"/>
    <use href="#${id}" y=".55" fill="${top ? '#b54611' : '#9d0f18'}"/>
    <use href="#${id}" y="-.36" fill="${top ? '#ffffea' : '#ffe286'}"/>
    <use href="#${id}" fill="url(#${id}-color)"/>
  </g>`
}

export function logo(pl: boolean) {
  const title = pl ? ['Filozofia','stosowana'] : ['Applied','Philosophy']
  return `<h1 aria-label="${title.join(' ')}"><svg viewBox="-4 0 108 28" aria-hidden="true">${title.map((word,i) => line(word.toUpperCase(), !i)).join('')}</svg></h1>`
}

const icons = {
  sound: 'M0 6h3V5h1V4h1V3h1V2h2v12H6v-1H5v-1H4v-1H3v-1H0z M10 5h1v1h1v4h-1v1h-1z M12 2h1v1h1v1h1v2h1v4h-1v2h-1v1h-1v1h-1v-2h1v-2h1V6h-1V4h-1z',
  mute: 'M0 6h3V5h1V4h1V3h1V2h2v12H6v-1H5v-1H4v-1H3v-1H0z M10 5h2v1h2V5h2v2h-1v2h1v2h-2v-1h-2v1h-2V9h1V7h-1z',
  solo: 'M6 1h4v1h1v4h-1v1H6V6H5V2h1z M4 8h8v1h2v5H2V9h2z',
  pair: 'M3 2h4v4H3z M10 2h4v4h-4z M2 7h6v1h1v5H0V8h2z M10 7h5v1h1v5h-5V8h-1z',
  arrow: 'M1 7h2V5h2V3h2V1h2v2h2v2h2v2h2v2h-5v6H6V9H1z',
}
export function icon(name: keyof typeof icons) {
  return `<svg viewBox="0 0 16 16" aria-hidden="true" class="icon"><path fill="currentColor" d="${icons[name]}"/></svg>`
}
