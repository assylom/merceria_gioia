/* =========================================================
   LOGICA DEL SITO
   - legge i dati da data/*.json (modificabili dal pannello /admin)
   - disegna testata, piè di pagina e carrello
   - fa funzionare ogni pagina (vedi "PAGINE" in fondo)
   ========================================================= */
{
  const D = Disegni;
  const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' });
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hex = (c, riserva) => /^#[0-9a-f]{3,8}$/i.test(c || '') ? c : riserva;
  const url = u => /^\s*(javascript|data|vbscript):/i.test(u || '') ? '#' : esc(u);

  /* ---------- Icone ---------- */
  const I = {
    borsa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    piu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    chiudi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    lucchetto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    furgone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 6h11v10H2zM13 10h4l3 3v3h-7z"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
    bottega: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l2-5h14l2 5M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0V9ZM5 13v8h14v-8M10 21v-5h4v5"/></svg>'
  };

  /* ---------- Dati ---------- */
  const carica = nome => fetch(`data/${nome}.json`, { cache: 'no-cache' }).then(r => r.json());
  const DATI = Promise.all([carica('impostazioni'), carica('prodotti'), carica('blog'), carica('pagine').catch(() => ({}))]).then(([imp, cat, blog, pag]) => ({
    pagine: (pag.pagine || []).filter(p => p && p.id),
    imp,
    prodotti: (cat.prodotti || []).filter(p => p && p.id),
    articoli: (blog.articoli || []).filter(a => a.pubblicato !== false).sort((a, b) => String(b.data).localeCompare(String(a.data)))
  }));

  const COLORI = { principale: '#DCD0F7', secondario: '#F8CBD6', terzo: '#C4EBDA', quarto: '#FFEFB8', accento: '#D6457A', testo: '#33264A', sfondo: '#FFF9F6' };
  const colori = imp => Object.fromEntries(Object.entries(COLORI).map(([k, v]) => [k, hex(imp.colori?.[k], v)]));
  function applicaColori(imp) {
    const c = colori(imp), r = document.documentElement.style;
    for (const k of ['principale', 'secondario', 'terzo', 'quarto', 'accento']) r.setProperty(`--${k}`, c[k]);
    r.setProperty('--ink', c.testo);
    r.setProperty('--fondo', c.sfondo);
  }

  const categoria = (imp, slug) => (imp.categorie || []).find(c => c.slug === slug) || { nome: slug || '', colore: '#F8CBD6', icona: 'gomitolo' };
  const tinta = (p, imp) => hex(p.colori?.[0]?.hex, hex(categoria(imp, p.categoria).colore, '#F8CBD6'));
  const prezzoHTML = p => `${euro.format(p.prezzo)}${p.prezzo_barrato > p.prezzo ? `<s>${euro.format(p.prezzo_barrato)}</s>` : ''}`;
  const dataIT = d => { const [y, m, g] = String(d).split('-').map(Number); return y ? new Date(y, m - 1, g || 1).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }) : ''; };

  /* ---------- Markdown semplice (per descrizioni e articoli) ---------- */
  function md(testo) {
    const inl = s => esc(s)
      .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, a, u) => `<img src="${url(u)}" alt="${a}" loading="lazy">`)
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, a, u) => `<a href="${url(u)}">${a}</a>`)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>');
    return String(testo || '').trim().split(/\n\s*\n/).map(b => {
      const righe = b.split('\n');
      if (righe.every(r => /^\s*[-*] /.test(r))) return `<ul>${righe.map(r => `<li>${inl(r.replace(/^\s*[-*] /, ''))}</li>`).join('')}</ul>`;
      if (righe.every(r => /^\s*\d+\. /.test(r))) return `<ol>${righe.map(r => `<li>${inl(r.replace(/^\s*\d+\. /, ''))}</li>`).join('')}</ol>`;
      const h = b.match(/^(#{1,3}) (.*)/);
      if (h) return h[1].length < 3 ? `<h2>${inl(h[2])}</h2>` : `<h3>${inl(h[2])}</h3>`;
      return `<p>${righe.map(inl).join('<br>')}</p>`;
    }).join('');
  }

  /* ---------- Carrello (salvato nel browser del cliente) ---------- */
  const CHIAVE = 'carrello-v1';
  const Carrello = {
    leggi() { try { return JSON.parse(localStorage.getItem(CHIAVE)) || []; } catch { return []; } },
    salva(v) { try { localStorage.setItem(CHIAVE, JSON.stringify(v)); } catch { } aggiornaCarrello(); },
    aggiungi(id, colore, qta = 1) {
      const v = this.leggi(), r = v.find(x => x.id === id && x.colore === colore);
      if (r) r.qta = Math.min(99, r.qta + qta); else v.push({ id, colore, qta });
      this.salva(v);
    },
    imposta(i, qta) { const v = this.leggi(); if (!v[i]) return; if (qta < 1) v.splice(i, 1); else v[i].qta = Math.min(99, qta); this.salva(v); },
    svuota() { this.salva([]); },
    righe(prodotti) {
      return this.leggi().map((r, i) => {
        const p = prodotti.find(x => x.id === r.id);
        if (!p) return null;
        const col = (p.colori || []).find(c => c.nome === r.colore);
        return { i, p, col, qta: r.qta, img: col?.immagine || p.immagine, totale: p.prezzo * r.qta };
      }).filter(Boolean);
    }
  };
  const spedizione = (imp, sub) => sub === 0 || sub >= (imp.spedizione?.gratis_sopra ?? Infinity) ? 0 : (imp.spedizione?.costo || 0);

  let STATO, STATO_PAGINE;
  const rigaHTML = (r, imp, modificabile = true) => `
    <div class="riga">
      <img src="${url(r.img)}" alt="" style="--tinta:${hex(r.col?.hex, tinta(r.p, imp))}">
      <div>
        <strong>${esc(r.p.nome)}</strong>
        <small>${r.col ? esc(r.col.nome) + ' · ' : ''}${euro.format(r.p.prezzo)}${modificabile ? '' : ` × ${r.qta}`}</small>
        ${modificabile ? `<div class="qta"><button type="button" data-meno="${r.i}" aria-label="Diminuisci">−</button><input type="number" min="1" max="99" value="${r.qta}" data-qta="${r.i}" aria-label="Quantità"><button type="button" data-piu="${r.i}" aria-label="Aumenta">+</button></div>` : ''}
      </div>
      <div style="text-align:right"><strong>${euro.format(r.totale)}</strong>${modificabile ? `<button class="togli" data-togli="${r.i}">Rimuovi</button>` : ''}</div>
    </div>`;

  function aggiornaCarrello() {
    if (!STATO) return;
    const { imp, prodotti } = STATO;
    const righe = Carrello.righe(prodotti);
    const pezzi = righe.reduce((s, r) => s + r.qta, 0);
    const sub = righe.reduce((s, r) => s + r.totale, 0);
    const conta = $('#contaCarrello');
    if (conta) { conta.textContent = pezzi; conta.toggleAttribute('data-zero', !pezzi); }
    const lista = $('#cassettoLista');
    if (!lista) return;
    lista.innerHTML = righe.length ? righe.map(r => rigaHTML(r, imp)).join('') :
      `<div class="vuoto" style="margin-top:20px"><svg viewBox="0 0 200 160">${D.gomitolo(90, 80, 52, colori(imp).secondario)}</svg>Il carrello è vuoto.<br><a href="negozio.html">Inizia a curiosare</a></div>`;
    const soglia = imp.spedizione?.gratis_sopra;
    const manca = soglia ? Math.max(0, soglia - sub) : 0;
    $('#cassettoPiede').classList.toggle('nascosto', !righe.length);
    $('#subtotale').textContent = euro.format(sub);
    $('#soglia').innerHTML = soglia ? `${manca > 0 ? `Ti mancano <b>${euro.format(manca)}</b> per la spedizione gratuita` : 'Spedizione gratuita sbloccata!'}<div class="soglia-barra"><i style="width:${Math.min(100, sub / soglia * 100)}%"></i></div>` : '';
    document.dispatchEvent(new CustomEvent('carrello'));
  }

  function apriCarrello(on = true) {
    $('#cassetto').classList.toggle('on', on);
    $('#velo').classList.toggle('on', on);
    $('#cassetto').setAttribute('aria-hidden', !on);
    if (on) $('#chiudiCarrello').focus();
  }

  /* ---------- Testata, piè di pagina, carrello laterale ---------- */
  function logoHTML(imp) {
    const n = imp.negozio || {};
    const segno = n.logo ? `<img src="${url(n.logo)}" alt="">` : `<svg viewBox="0 0 64 64" aria-hidden="true">${D.gomitolo(30, 30, 24, colori(imp).secondario, { coda: false })}</svg>`;
    return `<a class="logo" href="index.html">${segno}<span>${esc(n.nome)}<small>${esc(n.slogan)}</small></span></a>`;
  }

  function struttura(imp) {
    const n = imp.negozio || {}, pagina = document.body.dataset.pagina;
    const voci = [['negozio', 'negozio.html', 'Negozio'], ['blog', 'blog.html', 'Blog'], ['chi-siamo', 'chi-siamo.html', 'Chi siamo']];
    $('#testata').outerHTML = `
      ${imp.testi?.barra_annuncio ? `<div class="annuncio">${esc(imp.testi.barra_annuncio)}</div>` : ''}
      <header class="testata"><div class="wrap testata-in">
        ${logoHTML(imp)}
        <nav class="menu" id="menu" aria-label="Menu principale">${voci.map(([k, h, t]) => `<a href="${h}"${pagina === k || (k === 'negozio' && pagina === 'prodotto') || (k === 'blog' && pagina === 'articolo') ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
        <button class="icona-btn" id="apriCarrello" aria-label="Apri il carrello">${I.borsa}<span class="conta" id="contaCarrello" data-zero>0</span></button>
        <button class="icona-btn menu-btn" id="menuBtn" aria-label="Menu" aria-expanded="false">${I.menu}</button>
      </div></header>`;

    $('#piede').outerHTML = `
      <footer class="piede"><div class="wrap">
        <div class="piede-griglia">
          <div>${logoHTML(imp)}<p>${esc(n.indirizzo)}</p></div>
          <div><h4>Negozio</h4><ul>${(imp.categorie || []).map(c => `<li><a href="negozio.html#${esc(c.slug)}">${esc(c.nome)}</a></li>`).join('')}</ul></div>
          <div><h4>Informazioni</h4><ul>${(STATO_PAGINE || []).map(p => `<li><a href="info.html#${esc(p.id)}">${esc(p.titolo)}</a></li>`).join('')}</ul></div>
          <div><h4>Contatti</h4><ul>
            <li>${esc(n.telefono)}</li><li>${esc(n.email)}</li>
            ${n.instagram ? `<li><a href="${url(n.instagram)}" rel="noopener">Instagram</a></li>` : ''}
            ${n.facebook ? `<li><a href="${url(n.facebook)}" rel="noopener">Facebook</a></li>` : ''}
          </ul></div>
          <div><h4>Acquista sicuro</h4><p>Paghi su una pagina protetta di Stripe: i dati della carta non passano mai da questo sito.</p>
            <div class="pagamenti"><span>Visa</span><span>Mastercard</span><span>Apple Pay</span><span>Google Pay</span>${imp.spedizione?.ritiro_in_negozio ? '<span>Paga in negozio</span>' : ''}</div></div>
        </div>
        <div class="piede-fondo"><span>© ${new Date().getFullYear()} ${esc(n.nome)} · ${esc(n.partita_iva)}</span><span><a href="chi-siamo.html">Chi siamo</a> · <a href="blog.html">Blog</a></span></div>
      </div></footer>`;

    document.body.insertAdjacentHTML('beforeend', `
      <div class="velo" id="velo"></div>
      <aside class="cassetto" id="cassetto" aria-hidden="true" aria-label="Carrello">
        <div class="cassetto-testa"><h2>Il tuo carrello</h2><button class="icona-btn" id="chiudiCarrello" aria-label="Chiudi il carrello">${I.chiudi}</button></div>
        <div class="cassetto-lista" id="cassettoLista"></div>
        <div class="cassetto-piede" id="cassettoPiede">
          <div class="soglia" id="soglia"></div>
          <div class="totale"><span>Subtotale</span><span id="subtotale"></span></div>
          <a class="btn largo" href="checkout.html">${I.lucchetto} Vai alla cassa</a>
          <div class="nota-sicura">${I.lucchetto} Pagamento sicuro con Stripe</div>
        </div>
      </aside>`);

    // Disegno decorativo nelle intestazioni delle pagine interne
    const c = colori(imp);
    document.querySelectorAll('.intesta').forEach(el => el.insertAdjacentHTML('beforeend',
      `<div class="decoro" aria-hidden="true"><svg viewBox="0 0 300 220">${D.gomitolo(130, 110, 80, c.principale)}${D.bottone(250, 60, 30, c.terzo)}${D.bottone(40, 190, 20, c.quarto)}</svg></div>`));

    $('#apriCarrello').addEventListener('click', () => apriCarrello(true));
    $('#chiudiCarrello').addEventListener('click', () => apriCarrello(false));
    $('#velo').addEventListener('click', () => apriCarrello(false));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') apriCarrello(false); });
    $('#menuBtn').addEventListener('click', e => {
      const on = $('#menu').classList.toggle('aperto');
      e.currentTarget.setAttribute('aria-expanded', on);
    });
    gestisciQuantita($('#cassettoLista'));
  }

  // Pulsanti +/−/rimuovi nelle righe del carrello
  function gestisciQuantita(box) {
    box.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const v = Carrello.leggi();
      if (b.dataset.piu) Carrello.imposta(+b.dataset.piu, v[+b.dataset.piu].qta + 1);
      if (b.dataset.meno) Carrello.imposta(+b.dataset.meno, v[+b.dataset.meno].qta - 1);
      if (b.dataset.togli) Carrello.imposta(+b.dataset.togli, 0);
    });
    box.addEventListener('change', e => {
      if (e.target.dataset.qta) Carrello.imposta(+e.target.dataset.qta, parseInt(e.target.value, 10) || 0);
    });
  }

  /* ---------- Scheda prodotto (usata in home, negozio, correlati) ---------- */
  function cardHTML(p, imp) {
    const cat = categoria(imp, p.categoria);
    const sconto = p.prezzo_barrato > p.prezzo ? Math.round((1 - p.prezzo / p.prezzo_barrato) * 100) : 0;
    const etich = [
      p.disponibile === false ? '<span class="etichetta esaurito">Esaurito</span>' : '',
      p.novita ? '<span class="etichetta">Novità</span>' : '',
      sconto ? `<span class="etichetta sconto">−${sconto}%</span>` : ''
    ].join('');
    return `<article class="card">
      <a class="card-img" href="prodotto.html#${esc(p.id)}" style="--tinta:${tinta(p, imp)}" aria-label="${esc(p.nome)}">
        <img src="${url(p.immagine)}" alt="${esc(p.nome)}" loading="lazy">
        <div class="etichette">${etich}</div>
      </a>
      <div class="card-corpo">
        <span class="card-cat">${esc(cat.nome)}</span>
        <h3><a href="prodotto.html#${esc(p.id)}">${esc(p.nome)}</a></h3>
        ${(p.colori || []).length ? `<div class="campioni" aria-label="${p.colori.length} colori">${p.colori.map(c => `<span class="campione" style="--c:${hex(c.hex, '#ddd')}" title="${esc(c.nome)}"></span>`).join('')}</div>` : ''}
        <div class="card-piede">
          <span class="prezzo">${prezzoHTML(p)}</span>
          ${p.disponibile === false ? '' : `<button class="add" data-add="${esc(p.id)}" aria-label="Aggiungi ${esc(p.nome)} al carrello">${I.borsa}</button>`}
        </div>
      </div>
    </article>`;
  }
  // Un solo ascoltatore per tutti i pulsanti "aggiungi" delle schede
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-add]'); if (!b || !STATO) return;
    const p = STATO.prodotti.find(x => x.id === b.dataset.add); if (!p) return;
    Carrello.aggiungi(p.id, p.colori?.[0]?.nome || '', 1);
    apriCarrello(true);
  });

  /* ---------- Moduli Netlify (newsletter, prenotazione ritiro) ---------- */
  async function inviaModulo(form) {
    const corpo = new URLSearchParams(new FormData(form)).toString();
    const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: corpo });
    if (!r.ok) throw new Error(r.status);
  }

  /* =========================================================
     PAGINE
     ========================================================= */
  const PAGINE = {
    home({ imp, prodotti, articoli }) {
      const c = colori(imp), t = imp.testi || {};
      $('#heroTitolo').textContent = t.hero_titolo || '';
      $('#heroSotto').textContent = t.hero_sottotitolo || '';
      $('#heroBtn').textContent = t.hero_bottone || 'Scopri il negozio';
      $('#heroDisegno').innerHTML = D.hero(c);
      // striscia che scorre: nomi delle categorie separati da piccoli gomitoli colorati
      // versione più viva di un colore pastello (più saturo e un po' più scuro), per i gomitolini
      const vivo = h => {
        const [r, g, b] = (h.length === 4 ? h.slice(1).replace(/./g, x => x + x) : h.slice(1, 7)).match(/../g).map(x => parseInt(x, 16) / 255);
        const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
        const hue = d === 0 ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
        return `hsl(${Math.round(hue * 60)} 72% 70%)`;
      };
      const toni = [vivo(c.secondario), vivo(c.principale), vivo(c.quarto), c.accento];
      const nomi = (imp.categorie || []).map((x, i) => `<span>${esc(x.nome)}</span><i class="gomitolino">${D.icona('gomitolo', toni[i % toni.length])}</i>`).join('');
      $('#striscia').innerHTML = nomi + nomi + nomi + nomi;
      $('#categorie').innerHTML = (imp.categorie || []).map(x =>
        `<a class="cat" href="negozio.html#${esc(x.slug)}"><span class="cat-tondo" style="--c:${hex(x.colore, c.secondario)}">${D.icona(x.icona, '#fff')}</span>${esc(x.nome)}</a>`).join('');
      // in evidenza: prodotti segnati "in evidenza", altrimenti i primi 4
      let scelti = prodotti.filter(p => p.in_evidenza).slice(0, 8);
      if (!scelti.length) scelti = prodotti.slice(0, 4);
      const fantasmi = Array.from({ length: Math.max(0, 4 - scelti.length) }, (_, i) => {
        const cat = (imp.categorie || [])[(i + 1) % Math.max(1, (imp.categorie || []).length)] || {};
        return `<div class="card fantasma"><div>${D.icona(cat.icona, hex(cat.colore, c.terzo))}${esc(cat.nome || 'Nuovi prodotti')}<br>in arrivo</div></div>`;
      }).join('');
      $('#inEvidenza').innerHTML = scelti.map(p => cardHTML(p, imp)).join('') + fantasmi;
      if (articoli.length) $('#blogHome').innerHTML = articoli.slice(0, 3).map(articoloCard).join('');
      else $('#sezBlog').classList.add('nascosto');
    },

    negozio({ imp, prodotti }) {
      const s = { q: '', cat: '', colori: new Set(), fibra: '', max: 0, disp: false, ordine: 'rilevanza' };
      const prezzoMax = Math.ceil(Math.max(1, ...prodotti.map(p => p.prezzo || 0)));
      s.max = prezzoMax;
      const tuttiColori = [...new Map(prodotti.flatMap(p => p.colori || []).map(c => [c.nome, c])).values()];
      const fibre = [...new Set(prodotti.map(p => p.fibra).filter(Boolean))];
      const leggiHash = () => { const h = decodeURIComponent(location.hash.slice(1)); s.cat = (imp.categorie || []).some(c => c.slug === h) ? h : ''; };
      leggiHash();

      $('#fColori').innerHTML = tuttiColori.map(c => `<button class="swatch-btn" style="--c:${hex(c.hex, '#ddd')}" data-colore="${esc(c.nome)}" aria-pressed="false" title="${esc(c.nome)}" aria-label="${esc(c.nome)}"></button>`).join('') || '<small>Nessun colore</small>';
      $('#fFibre').innerHTML = ['', ...fibre].map(f => `<button class="chip" data-fibra="${esc(f)}">${f ? esc(f) : 'Tutte'}</button>`).join('');
      $('#fMax').max = prezzoMax; $('#fMax').value = prezzoMax;

      function disegna() {
        $('#fCat').innerHTML = [{ slug: '', nome: 'Tutto' }, ...(imp.categorie || [])].map(c =>
          `<button class="chip" data-cat="${esc(c.slug)}" aria-pressed="${s.cat === c.slug}">${esc(c.nome)}</button>`).join('');
        document.querySelectorAll('[data-fibra]').forEach(b => b.setAttribute('aria-pressed', b.dataset.fibra === s.fibra));
        document.querySelectorAll('[data-colore]').forEach(b => b.setAttribute('aria-pressed', s.colori.has(b.dataset.colore)));
        $('#fMaxVal').textContent = euro.format(s.max);
        const cat = categoria(imp, s.cat);
        $('#titoloNegozio').textContent = s.cat ? cat.nome : 'Tutto il negozio';
        const q = s.q.trim().toLowerCase();
        let lista = prodotti.filter(p =>
          (!s.cat || p.categoria === s.cat) &&
          (!q || [p.nome, p.descrizione_breve, p.fibra, ...(p.colori || []).map(c => c.nome)].join(' ').toLowerCase().includes(q)) &&
          (!s.colori.size || (p.colori || []).some(c => s.colori.has(c.nome))) &&
          (!s.fibra || p.fibra === s.fibra) &&
          (p.prezzo || 0) <= s.max &&
          (!s.disp || p.disponibile !== false));
        const ord = { 'prezzo-su': (a, b) => a.prezzo - b.prezzo, 'prezzo-giu': (a, b) => b.prezzo - a.prezzo, nome: (a, b) => a.nome.localeCompare(b.nome, 'it') }[s.ordine];
        if (ord) lista = [...lista].sort(ord);
        $('#conteggio').textContent = `${lista.length} ${lista.length === 1 ? 'prodotto' : 'prodotti'}`;
        $('#risultati').innerHTML = lista.length ? lista.map(p => cardHTML(p, imp)).join('') :
          `<div class="vuoto" style="grid-column:1/-1"><svg viewBox="0 0 200 160">${D.gomitolo(90, 80, 52, hex(cat.colore, '#F8CBD6'))}</svg>Nessun prodotto con questi filtri.<br><button class="chip" id="azzera" style="margin-top:14px">Azzera filtri</button></div>`;
      }

      $('#fCerca').addEventListener('input', e => { s.q = e.target.value; disegna(); });
      $('#fCat').addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (!b) return; s.cat = b.dataset.cat; history.replaceState(null, '', s.cat ? '#' + s.cat : location.pathname); disegna(); });
      $('#fColori').addEventListener('click', e => { const b = e.target.closest('[data-colore]'); if (!b) return; const k = b.dataset.colore; s.colori.has(k) ? s.colori.delete(k) : s.colori.add(k); disegna(); });
      $('#fFibre').addEventListener('click', e => { const b = e.target.closest('[data-fibra]'); if (!b) return; s.fibra = b.dataset.fibra; disegna(); });
      $('#fMax').addEventListener('input', e => { s.max = +e.target.value; disegna(); });
      $('#fDisp').addEventListener('change', e => { s.disp = e.target.checked; disegna(); });
      $('#ordine').addEventListener('change', e => { s.ordine = e.target.value; disegna(); });
      $('#toggleFiltri').addEventListener('click', e => { const on = $('#filtri').classList.toggle('aperti'); e.currentTarget.setAttribute('aria-expanded', on); });
      $('#risultati').addEventListener('click', e => {
        if (e.target.id !== 'azzera') return;
        Object.assign(s, { q: '', cat: '', fibra: '', max: prezzoMax, disp: false }); s.colori.clear();
        $('#fCerca').value = ''; $('#fMax').value = prezzoMax; $('#fDisp').checked = false;
        history.replaceState(null, '', location.pathname); disegna();
      });
      addEventListener('hashchange', () => { leggiHash(); disegna(); });
      disegna();
    },

    prodotto({ imp, prodotti }) {
      const box = $('#prodotto');
      function mostra() {
        const id = decodeURIComponent(location.hash.slice(1));
        const p = prodotti.find(x => x.id === id);
        if (!p) { box.innerHTML = `<div class="vuoto">Prodotto non trovato. <a href="negozio.html">Torna al negozio</a></div>`; return; }
        document.title = `${p.nome} · ${imp.negozio?.nome || ''}`;
        const cols = p.colori || [];
        let scelto = cols[0] || null, qta = 1;
        const cat = categoria(imp, p.categoria);
        const disp = p.disponibile === false ? ['no', 'Esaurito'] : (p.scorte > 0 && p.scorte <= 5 ? ['poche', `Ultimi ${p.scorte} pezzi`] : ['', 'Disponibile · spedito in 1–2 giorni']);
        box.innerHTML = `
          <div>
            <div class="foto-grande" id="foto" style="--tinta:${tinta(p, imp)}"><img id="fotoImg" src="${url(scelto?.immagine || p.immagine)}" alt="${esc(p.nome)}"></div>
            ${cols.length > 1 ? `<div class="miniature">${cols.map((c, i) => `<button data-i="${i}" style="--c:${hex(c.hex, '#eee')}" aria-label="${esc(c.nome)}" aria-pressed="${i === 0}"><img src="${url(c.immagine || p.immagine)}" alt=""></button>`).join('')}</div>` : ''}
          </div>
          <div>
            <a class="card-cat" href="negozio.html#${esc(p.categoria)}">${esc(cat.nome)}</a>
            <h1>${esc(p.nome)}</h1>
            <span class="prezzo">${prezzoHTML(p)}</span>
            <p class="sotto">${esc(p.descrizione_breve)}</p>
            ${cols.length ? `<h3 style="margin:18px 0 4px">Colore</h3><div class="scelta-colore">${cols.map((c, i) => `<button class="swatch-btn" data-i="${i}" style="--c:${hex(c.hex, '#eee')}" aria-pressed="${i === 0}" aria-label="${esc(c.nome)}" title="${esc(c.nome)}"></button>`).join('')}</div><div class="colore-scelto" id="coloreNome">${esc(scelto.nome)}</div>` : ''}
            <div class="disp ${disp[0]}">${disp[1]}</div>
            ${p.disponibile === false ? '' : `<div class="acquista">
              <div class="qta"><button type="button" id="qMeno" aria-label="Diminuisci">−</button><input id="qVal" type="number" min="1" max="99" value="1" aria-label="Quantità"><button type="button" id="qPiu" aria-label="Aumenta">+</button></div>
              <button class="btn" id="aggiungi">${I.borsa} Aggiungi al carrello</button>
            </div>`}
            <div class="sicuro">${I.lucchetto} Pagamento protetto con Stripe: carta, Apple Pay o Google Pay. ${imp.spedizione?.ritiro_in_negozio ? 'Oppure ritiri e paghi in negozio.' : ''}</div>
            ${(p.dettagli || []).length ? `<table class="dettagli">${p.dettagli.map(d => `<tr><th>${esc(d.etichetta)}</th><td>${esc(d.valore)}</td></tr>`).join('')}</table>` : ''}
            <div class="testo-ricco">${md(p.descrizione)}</div>
          </div>`;
        const scegli = i => {
          scelto = cols[i];
          $('#fotoImg').src = scelto.immagine || p.immagine;
          $('#foto').style.setProperty('--tinta', hex(scelto.hex, tinta(p, imp)));
          $('#coloreNome').textContent = scelto.nome;
          box.querySelectorAll('[data-i]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === i));
        };
        box.querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', () => scegli(+b.dataset.i)));
        if (p.disponibile !== false) {
          const setQ = v => { qta = Math.max(1, Math.min(99, v || 1)); $('#qVal').value = qta; };
          $('#qMeno').addEventListener('click', () => setQ(qta - 1));
          $('#qPiu').addEventListener('click', () => setQ(qta + 1));
          $('#qVal').addEventListener('change', e => setQ(parseInt(e.target.value, 10)));
          $('#aggiungi').addEventListener('click', () => { Carrello.aggiungi(p.id, scelto?.nome || '', qta); apriCarrello(true); });
        }
        const simili = prodotti.filter(x => x.id !== p.id && x.categoria === p.categoria).slice(0, 4);
        $('#sezSimili').classList.toggle('nascosto', !simili.length);
        $('#simili').innerHTML = simili.map(x => cardHTML(x, imp)).join('');
        scrollTo(0, 0);
      }
      addEventListener('hashchange', mostra);
      mostra();
    },

    blog({ articoli }) {
      $('#articoli').innerHTML = articoli.length ? articoli.map(articoloCard).join('') : '<div class="vuoto">Presto i primi articoli!</div>';
    },

    articolo({ imp, articoli }) {
      const a = articoli.find(x => x.id === decodeURIComponent(location.hash.slice(1)));
      if (!a) { $('#articolo').innerHTML = '<div class="vuoto">Articolo non trovato. <a href="blog.html">Torna al blog</a></div>'; return; }
      document.title = `${a.titolo} · ${imp.negozio?.nome || ''}`;
      $('#articolo').innerHTML = `
        <div class="meta">${dataIT(a.data)} ${(a.tag || []).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
        <h1>${esc(a.titolo)}</h1>
        <p class="sotto">${esc(a.estratto)}</p>
        ${a.copertina ? `<img src="${url(a.copertina)}" alt="">` : ''}
        <div class="testo-ricco">${md(a.corpo)}</div>
        <p><a class="link-freccia" href="blog.html">← Tutti gli articoli</a></p>`;
    },

    'chi-siamo'({ imp }) {
      const n = imp.negozio || {};
      $('#storia').innerHTML = md(imp.testi?.chi_siamo);
      $('#orari').innerHTML = (n.orari || []).map(o => `<tr><td>${esc(o.giorni)}</td><td>${esc(o.ore)}</td></tr>`).join('');
      $('#contatti').innerHTML = `<p>${esc(n.indirizzo)}<br>${esc(n.telefono)}<br>${esc(n.email)}</p>${n.link_mappa ? `<a class="btn chiaro" href="${url(n.link_mappa)}" rel="noopener">Apri la mappa</a>` : ''}`;
    },

    checkout({ imp, prodotti }) {
      const ritiroOn = imp.spedizione?.ritiro_in_negozio !== false;
      if (!ritiroOn) $('#metodoRitiro').classList.add('nascosto');
      $('#indirizzoNegozio').textContent = imp.negozio?.indirizzo || '';
      gestisciQuantita($('#riepilogo'));
      const metodo = () => document.querySelector('input[name=metodo]:checked')?.value || 'online';

      function disegna() {
        const righe = Carrello.righe(prodotti);
        const sub = righe.reduce((s, r) => s + r.totale, 0);
        const sped = metodo() === 'online' ? spedizione(imp, sub) : 0;
        $('#cassaVuota').classList.toggle('nascosto', !!righe.length);
        $('#cassaPiena').classList.toggle('nascosto', !righe.length);
        $('#riepilogo').innerHTML = righe.map(r => rigaHTML(r, imp)).join('');
        $('#voci').innerHTML = `
          <div class="voce"><span>Subtotale</span><span>${euro.format(sub)}</span></div>
          <div class="voce"><span>${metodo() === 'online' ? 'Spedizione' : 'Ritiro in negozio'}</span><span>${sped ? euro.format(sped) : 'Gratis'}</span></div>
          <div class="totale" style="margin-top:10px"><span>Totale</span><span>${euro.format(sub + sped)}</span></div>`;
        $('#pannelloOnline').classList.toggle('nascosto', metodo() !== 'online');
        $('#pannelloRitiro').classList.toggle('nascosto', metodo() !== 'ritiro');
        $('#ordineTesto').value = righe.map(r => `${r.qta} × ${r.p.nome}${r.col ? ' (' + r.col.nome + ')' : ''} = ${euro.format(r.totale)}`).join('\n') + `\nTotale da pagare in negozio: ${euro.format(sub)}`;
      }
      document.querySelectorAll('input[name=metodo]').forEach(r => r.addEventListener('change', disegna));
      document.addEventListener('carrello', disegna);

      // Pagamento online: il server ricalcola i prezzi e apre la pagina protetta di Stripe
      $('#paga').addEventListener('click', async e => {
        const b = e.currentTarget, msg = $('#esitoOnline');
        b.disabled = true; msg.textContent = 'Ti stiamo portando alla pagina di pagamento sicura…';
        try {
          const r = await fetch('/.netlify/functions/crea-pagamento', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ articoli: Carrello.leggi() })
          });
          const d = await r.json();
          if (!r.ok || !d.url) throw new Error(d.errore || 'errore');
          location.href = d.url;
        } catch (err) {
          msg.textContent = err.message && err.message !== 'errore' && !/JSON|fetch/i.test(err.message) ? err.message :
            'Il pagamento online non è ancora attivo su questa anteprima: si attiva quando il sito è pubblicato su Netlify con la chiave Stripe (vedi la guida).';
          b.disabled = false;
        }
      });

      // Ritiro in negozio: invia la prenotazione (arriva via email al negozio)
      $('#formRitiro').addEventListener('submit', async e => {
        e.preventDefault();
        const f = e.currentTarget, msg = $('#esitoRitiro');
        msg.textContent = 'Invio della prenotazione…';
        try { await inviaModulo(f); Carrello.svuota(); location.href = 'grazie.html#ritiro'; }
        catch { msg.textContent = 'Invio non riuscito: su questa anteprima il modulo non è collegato. Funzionerà una volta pubblicato su Netlify.'; }
      });
      disegna();
    },

    info({ imp, pagine }) {
      function mostra() {
        const id = decodeURIComponent(location.hash.slice(1));
        const p = pagine.find(x => x.id === id) || pagine[0];
        $('#infoMenu').innerHTML = pagine.map(x => `<a href="#${esc(x.id)}"${x === p ? ' aria-current="page"' : ''}>${esc(x.titolo)}</a>`).join('');
        if (!p) { $('#infoTesto').innerHTML = '<div class="vuoto">Nessuna pagina informativa.</div>'; return; }
        $('#infoTitolo').textContent = p.titolo;
        document.title = `${p.titolo} · ${imp.negozio?.nome || ''}`;
        $('#infoTesto').innerHTML = md(p.corpo);
      }
      addEventListener('hashchange', () => { mostra(); scrollTo(0, 0); });
      mostra();
    },

    grazie({ imp }) {
      const ritiro = location.hash === '#ritiro';
      Carrello.svuota();
      $('#grazieTitolo').textContent = ritiro ? 'Prenotazione ricevuta!' : 'Grazie per il tuo ordine!';
      $('#grazieTesto').textContent = ritiro
        ? `Ti contatteremo appena l'ordine è pronto. Potrai ritirarlo e pagarlo in negozio: ${imp.negozio?.indirizzo || ''}.`
        : 'Il pagamento è andato a buon fine. Riceverai una email di conferma con il riepilogo dell\'ordine.';
      $('#grazieDisegno').innerHTML = `<svg viewBox="0 0 260 200">${D.gomitolo(110, 100, 70, colori(imp).secondario)}${D.bottone(205, 60, 26, colori(imp).terzo)}</svg>`;
    }
  };

  function articoloCard(a) {
    return `<a class="articolo-card" href="articolo.html#${esc(a.id)}">
      ${a.copertina ? `<img src="${url(a.copertina)}" alt="" loading="lazy">` : ''}
      <div><div class="meta">${dataIT(a.data)}</div><h3>${esc(a.titolo)}</h3><p>${esc(a.estratto)}</p>${(a.tag || []).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
    </a>`;
  }

  /* ---------- Newsletter (presente in più pagine) ---------- */
  document.querySelectorAll('form.newsletter-form').forEach(f => f.addEventListener('submit', async e => {
    e.preventDefault();
    const esito = f.parentElement.querySelector('.esito');
    try { await inviaModulo(f); esito.textContent = 'Grazie! Ti sei iscritta/o alla newsletter.'; f.reset(); }
    catch { esito.textContent = 'Su questa anteprima il modulo non è collegato: funzionerà una volta pubblicato su Netlify.'; }
  }));

  /* ---------- Avvio ---------- */
  DATI.then(d => {
    STATO = d; STATO_PAGINE = d.pagine;
    applicaColori(d.imp);
    if (d.imp.negozio?.nome && !document.title.includes('·')) document.title = `${document.title} · ${d.imp.negozio.nome}`;
    struttura(d.imp);
    if ($('#nlTitolo')) { $('#nlTitolo').textContent = d.imp.testi?.newsletter_titolo || ''; $('#nlTesto').textContent = d.imp.testi?.newsletter_testo || ''; }
    PAGINE[document.body.dataset.pagina]?.(d);
    aggiornaCarrello();
    addEventListener('storage', aggiornaCarrello);
  }).catch(err => {
    console.error(err);
    document.body.insertAdjacentHTML('afterbegin', '<p class="carica">Non riesco a caricare i dati del negozio. Controlla i file nella cartella data/ (una virgola in più o in meno blocca tutto).</p>');
  });
}
