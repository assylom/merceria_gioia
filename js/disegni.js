/* Illustrazioni SVG del sito (gomitoli, bottoni, rocchetti, aghi...).
   Disegnate in codice così si ricolorano da sole con i colori scelti nelle Impostazioni. */
const Disegni = (() => {
  const INK = '#33264A';
  let n = 0;
  const uid = p => `${p}${++n}`;

  // Gomitolo: base, piano d'ombra, fili avvolti, riflesso, codina di filo
  function gomitolo(cx, cy, r, fill, opz = {}) {
    const id = uid('g');
    const fasci = [[-32, [0.2, 0.48, 0.78]], [40, [0.28, 0.62]], [98, [0.42]]];
    const fili = fasci.map(([a, ks]) => ks.map(k => `
      <ellipse cx="${cx}" cy="${cy}" rx="${r * 0.99}" ry="${r * k}" transform="rotate(${a} ${cx} ${cy})" stroke="${INK}" stroke-opacity=".13" stroke-width="${r * 0.045}"/>
      <ellipse cx="${cx}" cy="${cy - r * 0.02}" rx="${r * 0.97}" ry="${r * k - r * 0.035}" transform="rotate(${a} ${cx} ${cy})" stroke="#fff" stroke-opacity=".45" stroke-width="${r * 0.018}"/>`).join('')).join('');
    const coda = opz.coda === false ? '' :
      `<path d="M${cx + r * 0.62} ${cy + r * 0.78} C ${cx + r * 1.0} ${cy + r * 1.25}, ${cx + r * 1.5} ${cy + r * 0.9}, ${cx + r * 1.75} ${cy + r * 1.08}" fill="none" stroke="${fill}" stroke-width="${r * 0.06}" stroke-linecap="round"/>
       <path d="M${cx + r * 0.62} ${cy + r * 0.78} C ${cx + r * 1.0} ${cy + r * 1.25}, ${cx + r * 1.5} ${cy + r * 0.9}, ${cx + r * 1.75} ${cy + r * 1.08}" fill="none" stroke="${INK}" stroke-opacity=".18" stroke-width="${r * 0.06}" stroke-linecap="round"/>`;
    const fascetta = opz.etichetta ? `
      <path d="M${cx - r} ${cy - r * 0.12} Q ${cx} ${cy - r * 0.32} ${cx + r} ${cy - r * 0.12} L ${cx + r} ${cy + r * 0.3} Q ${cx} ${cy + r * 0.1} ${cx - r} ${cy + r * 0.3} Z" fill="#fff" opacity=".96"/>
      <path d="M${cx - r} ${cy + r * 0.12} Q ${cx} ${cy - r * 0.08} ${cx + r} ${cy + r * 0.12}" fill="none" stroke="${INK}" stroke-opacity=".12" stroke-width="${r * 0.012}" stroke-dasharray="${r * 0.04} ${r * 0.03}"/>
      <text x="${cx}" y="${cy + r * 0.07}" text-anchor="middle" font-family="Georgia, serif" font-size="${r * 0.17}" font-weight="700" fill="${INK}" letter-spacing="${r * 0.01}">${opz.etichetta}</text>` : '';
    return `<g>
      <ellipse cx="${cx + r * 0.15}" cy="${cy + r * 0.97}" rx="${r * 0.9}" ry="${r * 0.13}" fill="${INK}" opacity=".13"/>
      <clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>
      <g clip-path="url(#${id})" fill="none">
        ${fili}
        <circle cx="${cx + r * 0.42}" cy="${cy + r * 0.5}" r="${r * 1.02}" fill="${INK}" opacity=".1"/>
        <circle cx="${cx - r * 0.5}" cy="${cy - r * 0.55}" r="${r * 0.5}" fill="#fff" opacity=".22"/>
        ${fascetta}
      </g>
      ${coda}
    </g>`;
  }

  // Bottone a quattro fori
  function bottone(cx, cy, r, fill) {
    const f = r * 0.17, d = r * 0.27;
    const fori = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) =>
      `<circle cx="${cx + x * d}" cy="${cy + y * d}" r="${f}" fill="${INK}" opacity=".55"/>`).join('');
    return `<g>
      <ellipse cx="${cx + r * 0.12}" cy="${cy + r * 0.95}" rx="${r * 0.85}" ry="${r * 0.16}" fill="${INK}" opacity=".12"/>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>
      <circle cx="${cx + r * 0.08}" cy="${cy + r * 0.1}" r="${r * 0.92}" fill="${INK}" opacity=".08"/>
      <circle cx="${cx}" cy="${cy}" r="${r * 0.72}" fill="${fill}" stroke="${INK}" stroke-opacity=".14" stroke-width="${r * 0.05}"/>
      <path d="M${cx - r * 0.62} ${cy - r * 0.35} A ${r * 0.72} ${r * 0.72} 0 0 1 ${cx - r * 0.1} ${cy - r * 0.7}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="${r * 0.07}" stroke-linecap="round"/>
      ${fori}
      <path d="M${cx - d} ${cy - d} L ${cx + d} ${cy + d} M ${cx + d} ${cy - d} L ${cx - d} ${cy + d}" stroke="${INK}" stroke-opacity=".55" stroke-width="${r * 0.08}" stroke-linecap="round"/>
    </g>`;
  }

  // Rocchetto di filo
  function rocchetto(cx, cy, h, fill) {
    const w = h * 0.62, t = h * 0.13;
    const giri = Array.from({ length: 9 }, (_, i) => {
      const y = cy - h / 2 + t + 6 + i * ((h - 2 * t - 12) / 8);
      return `<path d="M${cx - w * 0.38} ${y} Q ${cx} ${y + 5} ${cx + w * 0.38} ${y}" fill="none" stroke="${INK}" stroke-opacity=".16" stroke-width="2"/>`;
    }).join('');
    return `<g>
      <ellipse cx="${cx + 8}" cy="${cy + h / 2 + 4}" rx="${w * 0.7}" ry="${h * 0.07}" fill="${INK}" opacity=".12"/>
      <rect x="${cx - w * 0.38}" y="${cy - h / 2 + t / 2}" width="${w * 0.76}" height="${h - t}" fill="${fill}"/>
      <rect x="${cx + w * 0.12}" y="${cy - h / 2 + t / 2}" width="${w * 0.26}" height="${h - t}" fill="${INK}" opacity=".1"/>
      <rect x="${cx - w * 0.3}" y="${cy - h / 2 + t / 2}" width="${w * 0.08}" height="${h - t}" fill="#fff" opacity=".35"/>
      ${giri}
      ${[-1, 1].map(s => `
        <ellipse cx="${cx}" cy="${cy + s * (h / 2 - t / 2)}" rx="${w / 2}" ry="${t * 0.7}" fill="#E9C9A0"/>
        <ellipse cx="${cx}" cy="${cy + s * (h / 2 - t / 2) - t * 0.2}" rx="${w / 2}" ry="${t * 0.5}" fill="#F5DDBA"/>`).join('')}
      <ellipse cx="${cx}" cy="${cy - h / 2 + t * 0.3}" rx="${w * 0.1}" ry="${t * 0.18}" fill="${INK}" opacity=".35"/>
    </g>`;
  }

  // Ferro da maglia
  function ferro(x1, y1, x2, y2, fill) {
    return `<g stroke-linecap="round">
      <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#B9A98F" stroke-width="10"/>
      <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#fff" stroke-opacity=".5" stroke-width="3" transform="translate(-2 -2)"/>
      <circle cx="${x1}" cy="${y1}" r="15" fill="${fill}"/>
      <circle cx="${x1 - 4}" cy="${y1 - 5}" r="5" fill="#fff" opacity=".5"/>
    </g>`;
  }

  // Icone semplici per le categorie (64x64)
  const icone = {
    gomitolo: c => gomitolo(30, 30, 20, c, { coda: true }),
    bottone: c => bottone(32, 30, 22, c),
    rocchetto: c => rocchetto(32, 31, 44, c),
    nastro: c => `<path d="M10 22 C 22 10, 42 34, 54 22 L 54 38 C 42 50, 22 26, 10 38 Z" fill="${c}"/>
      <path d="M10 22 C 22 10, 42 34, 54 22" fill="none" stroke="${INK}" stroke-opacity=".3" stroke-width="2" stroke-dasharray="3 3"/>
      <path d="M10 38 C 22 26, 42 50, 54 38" fill="none" stroke="${INK}" stroke-opacity=".3" stroke-width="2" stroke-dasharray="3 3"/>
      <path d="M30 26 L 22 54 L 30 48 L 36 56 L 36 28 Z" fill="${c}" stroke="${INK}" stroke-opacity=".2" stroke-width="1.5"/>`,
    ago: c => `<line x1="14" y1="52" x2="50" y2="12" stroke="#9C93A8" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="46" cy="16.5" rx="2" ry="4.5" transform="rotate(42 46 16.5)" fill="#fff"/>
      <path d="M47 15 C 60 10, 58 34, 40 34 S 20 50, 10 44" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>
      <path d="M47 15 C 60 10, 58 34, 40 34 S 20 50, 10 44" fill="none" stroke="${INK}" stroke-opacity=".2" stroke-width="4" stroke-linecap="round"/>`,
    forbici: c => `<circle cx="20" cy="46" r="9" fill="none" stroke="${c}" stroke-width="6"/>
      <circle cx="44" cy="46" r="9" fill="none" stroke="${c}" stroke-width="6"/>
      <circle cx="20" cy="46" r="9" fill="none" stroke="${INK}" stroke-opacity=".2" stroke-width="6"/>
      <circle cx="44" cy="46" r="9" fill="none" stroke="${INK}" stroke-opacity=".2" stroke-width="6"/>
      <path d="M26 39 L 46 8 M 38 39 L 18 8" stroke="#9C93A8" stroke-width="5" stroke-linecap="round"/>
      <circle cx="32" cy="29" r="2.5" fill="${INK}"/>`
  };
  const icona = (nome, colore) =>
    `<svg viewBox="0 0 64 64" aria-hidden="true">${(icone[nome] || icone.gomitolo)(colore)}</svg>`;

  // Composizione grande della copertina (home)
  function hero(c) {
    return `<svg viewBox="0 0 640 560" role="img" aria-label="Gomitoli di lana, bottoni, un rocchetto e ferri da maglia">
      <circle cx="330" cy="285" r="238" fill="${c.quarto}"/>
      <circle cx="330" cy="285" r="210" fill="none" stroke="${INK}" stroke-opacity=".18" stroke-width="2.5" stroke-dasharray="10 9"/>
      <path class="filo-volante" d="M180 330 C 60 330, 40 470, 150 500 S 330 520, 420 500" fill="none" stroke="${c.accento}" stroke-width="5" stroke-linecap="round" stroke-dasharray="14 10"/>
      ${rocchetto(140, 175, 130, c.terzo)}
      ${ferro(250, 60, 470, 330, c.accento)}
      ${ferro(470, 55, 260, 320, c.accento)}
      ${gomitolo(330, 300, 150, c.secondario, { coda: false })}
      ${gomitolo(505, 410, 78, c.terzo, { coda: false })}
      ${gomitolo(185, 410, 64, c.principale)}
      ${bottone(545, 175, 38, c.principale)}
      ${bottone(92, 300, 26, c.secondario)}
      ${bottone(600, 290, 20, c.quarto)}
    </svg>`;
  }

  return { gomitolo, bottone, rocchetto, ferro, icona, hero, INK };
})();
if (typeof module !== 'undefined') module.exports = Disegni;
