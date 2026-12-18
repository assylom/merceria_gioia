# merceria_gioia — sito e-commerce merceria e filati

Sito statico (HTML, CSS, JavaScript) con:

- catalogo con filtri, scheda prodotto, carrello e cassa
- pagamento online sicuro con Stripe Checkout (carta, Apple Pay, Google Pay)
- ritiro e pagamento in negozio tramite modulo di prenotazione (Netlify Forms)
- blog, pagina Chi siamo e newsletter
- pannello di gestione in `/admin` (Decap CMS) per prodotti, articoli e impostazioni

I contenuti si trovano in `data/` (`prodotti.json`, `blog.json`, `impostazioni.json`).

Per la pubblicazione: collegare il repository a Netlify (nessun comando di build, nessuna base directory).

La guida completa (realizzazione, messa online, pagamenti, gestione prodotti e personalizzazione) è in [GUIDA.md](GUIDA.md).
