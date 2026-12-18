# Guida al sito e-commerce di Merceria Gioia

Questa guida spiega **come è fatto il sito**, **come metterlo online**, **come gestire i prodotti** e **come personalizzarlo**.
Non serve saper programmare per l'uso quotidiano: prodotti, articoli, testi e colori si cambiano dal pannello `/admin`.

---

## Indice

1. [Cosa c'è nel sito](#1-cosa-cè-nel-sito)
2. [Come è stato realizzato](#2-come-è-stato-realizzato)
3. [I segnaposto da sostituire](#3-i-segnaposto-da-sostituire)
4. [Mettere il sito online (Netlify)](#4-mettere-il-sito-online-netlify)
5. [Attivare i pagamenti con Stripe](#5-attivare-i-pagamenti-con-stripe)
6. [Ricevere prenotazioni di ritiro e iscrizioni alla newsletter](#6-ricevere-prenotazioni-di-ritiro-e-iscrizioni-alla-newsletter)
7. [Attivare il pannello di gestione /admin](#7-attivare-il-pannello-di-gestione-admin)
8. [Aggiungere, modificare e togliere prodotti](#8-aggiungere-modificare-e-togliere-prodotti)
9. [Blog, Chi siamo e pagine informative](#9-blog-chi-siamo-e-pagine-informative)
10. [Personalizzare grafica e testi](#10-personalizzare-grafica-e-testi)
11. [Sicurezza dei pagamenti e privacy](#11-sicurezza-dei-pagamenti-e-privacy)
12. [Lista di controllo prima dell'apertura](#12-lista-di-controllo-prima-dellapertura)
13. [Problemi comuni](#13-problemi-comuni)
14. [Mappa dei file](#14-mappa-dei-file)

---

## 1. Cosa c'è nel sito

| Pagina | File | Cosa fa |
|---|---|---|
| Home | `index.html` | Copertina illustrata, categorie, prodotti in evidenza, garanzie, blog, newsletter |
| Negozio | `negozio.html` | Tutti i prodotti, con ricerca e filtri per categoria, colore, fibra, prezzo e disponibilità |
| Scheda prodotto | `prodotto.html#codice-prodotto` | Foto per ogni colore, prezzo, quantità, scheda tecnica, descrizione, prodotti simili |
| Carrello | (pannello laterale) | Si apre da ogni pagina, mostra quanto manca alla spedizione gratuita |
| Cassa | `checkout.html` | Due scelte: **paga online** (Stripe) oppure **ritira e paga in negozio** |
| Grazie | `grazie.html` | Conferma dopo il pagamento o la prenotazione |
| Blog | `blog.html`, `articolo.html#codice` | Elenco articoli e articolo singolo |
| Chi siamo | `chi-siamo.html` | Storia, orari, indirizzo, mappa |
| Informazioni | `info.html#...` | Spedizioni e resi, condizioni di vendita, privacy, cookie |
| Pannello | `admin/` | Gestione di prodotti, blog, pagine informative e impostazioni |

---

## 2. Come è stato realizzato

**Sito statico + dati in file JSON.** Le pagine sono semplici file HTML, CSS e JavaScript, senza database e senza piattaforme a pagamento. Tutti i contenuti stanno in quattro file nella cartella `data/`:

- `prodotti.json`: il catalogo
- `blog.json`: gli articoli
- `pagine.json`: spedizioni e resi, condizioni, privacy, cookie
- `impostazioni.json`: nome del negozio, contatti, orari, testi, colori, spedizione, categorie

Quando una pagina si apre, il file `js/app.js` legge questi dati e costruisce testata, menu, schede prodotto, carrello e piè di pagina. Cambiando i dati, cambia tutto il sito: non bisogna toccare l'HTML.

**Pannello di gestione (Decap CMS).** In `admin/` c'è [Decap CMS](https://decapcms.org), un pannello gratuito con moduli e caricamento foto. Quando salvi, il pannello aggiorna i file in `data/` sul repository GitHub e Netlify ripubblica il sito da solo in circa un minuto.

**Pagamenti (Stripe Checkout).** Il pulsante "Paga in modo sicuro" chiama una piccola funzione sul server (`netlify/functions/crea-pagamento.js`). La funzione:

1. rilegge **dal catalogo** prezzi, colori e disponibilità, senza fidarsi di quello che arriva dal browser;
2. calcola la spedizione dalle impostazioni;
3. crea una sessione di pagamento Stripe e rimanda il cliente alla pagina di pagamento di Stripe.

Il cliente inserisce i dati della carta (oppure usa Apple Pay o Google Pay) **sulla pagina di Stripe**, mai sul tuo sito.

**Ritiro in negozio e newsletter (Netlify Forms).** I moduli di prenotazione del ritiro e della newsletter sono raccolti da Netlify, che ti manda una email a ogni invio.

**Grafica.**
- Stile pastello: lavanda, rosa cipria, menta e burro, con un colore accento lampone per pulsanti e prezzi.
- Bordi tratteggiati che ricordano le cuciture, categorie a forma di bottone.
- Le illustrazioni (gomitoli, bottoni, rocchetti, ferri, forbici) sono disegnate in codice in `js/disegni.js`, quindi si ricolorano da sole quando cambi i colori nelle impostazioni.
- Caratteri: **Fraunces** per i titoli e **Nunito** per il testo, ospitati nella cartella `fonts/` (licenza SIL Open Font License, uso commerciale libero).

---

## 3. I segnaposto da sostituire

Tutto ciò che è scritto **tra parentesi quadre** va sostituito con i tuoi dati. Quasi tutto si cambia da **Pannello → Impostazioni del negozio** e **Pannello → Pagine informative**.

| Segnaposto | Dove si trova | Dove si cambia |
|---|---|---|
| ~~`[Nome Negozio]`~~ ✅ già sostituito con **Merceria Gioia** | testata, piè di pagina, testi | Impostazioni → Dati del negozio → Nome (e nei testi della home) |
| `[email@tuonegozio.it]` | contatti, pagine informative | Impostazioni → Dati del negozio → Email |
| `[+39 000 000 0000]` | contatti | Impostazioni → Dati del negozio → Telefono |
| `[Via Esempio 1, 00000 Città (XX)]` | piè di pagina, Chi siamo, cassa | Impostazioni → Dati del negozio → Indirizzo |
| `[P.IVA 00000000000]` | piè di pagina | Impostazioni → Dati del negozio → Partita IVA |
| Link Google Maps, Instagram, Facebook | Chi siamo, piè di pagina | Impostazioni → Dati del negozio |
| `[Racconta qui la storia…]` | pagina Chi siamo | Impostazioni → Testi del sito → Pagina Chi siamo |
| `[nome corriere]`, `[7]` giorni, ecc. | pagine informative | Pagine informative |
| `[Modello da completare…]` | condizioni di vendita, privacy | Pagine informative (da far verificare a un professionista) |
| Articolo di esempio | blog | Blog → Articoli |
| `assylom/merceria_gioia` e `[tuo-sito].netlify.app` | `admin/config.yml` | Si cambiano a mano nel file (vedi capitolo 7) |

**Primo prodotto già inserito:** *Gomitolo Merino Soffice*, 6,90 €, in 4 colori (rosa cipria, lavanda, menta, burro). Le immagini sono illustrazioni di prova: sostituiscile con le tue foto.

---

## 4. Mettere il sito online (Netlify)

Il codice è nel repository GitHub `assylom/merceria_gioia`.

1. Crea un account gratuito su [netlify.com](https://www.netlify.com), accedendo con GitHub.
2. **Add new site → Import an existing project → GitHub** e scegli il repository `assylom/merceria_gioia`.
3. Nelle impostazioni di pubblicazione inserisci:
   - **Base directory:** lascia vuoto
   - **Build command:** lascia vuoto
   - **Publish directory:** `.` (già indicato in `netlify.toml`)
   - **Functions directory:** `netlify/functions` (già indicato in `netlify.toml`)
4. Premi **Deploy**. Dopo circa un minuto il sito è online su un indirizzo del tipo `nome-a-caso.netlify.app`, già con HTTPS (lucchetto).
5. (Facoltativo) Rinomina l'indirizzo in **Site configuration → Change site name**, oppure collega un tuo dominio in **Domain management → Add a domain**. Il certificato HTTPS viene creato da Netlify gratuitamente.

Da qui in poi **ogni modifica salvata su GitHub, anche dal pannello, ripubblica il sito da sola.**

> Le voci dei menu di Netlify cambiano di tanto in tanto: se non trovi una voce, cerca il nome indicato nella documentazione di Netlify.

---

## 5. Attivare i pagamenti con Stripe

### 5.1 Creare l'account

1. Registrati su [stripe.com](https://stripe.com/it) e completa i dati dell'attività: P.IVA, IBAN per gli accrediti, documento.
2. Nel Dashboard trovi le chiavi in **Sviluppatori → Chiavi API**. Ci sono due modalità:
   - **Test** (chiave `sk_test_...`): pagamenti finti, per provare;
   - **Live** (chiave `sk_live_...`): pagamenti veri.

### 5.2 Collegare Stripe al sito (prima in modalità test)

1. In Netlify vai in **Site configuration → Environment variables → Add a variable**.
2. Nome: `STRIPE_SECRET_KEY`. Valore: la tua chiave **segreta** di test (`sk_test_...`).
3. Ripubblica il sito: **Deploys → Trigger deploy → Deploy site**.
4. Fai un ordine di prova con la carta di test `4242 4242 4242 4242`, una data di scadenza futura qualsiasi e un CVC qualsiasi.
5. Controlla il pagamento nel Dashboard Stripe, in modalità test.

> **La chiave segreta non va MAI scritta nei file del sito né pubblicata su GitHub.** Va solo nelle variabili d'ambiente di Netlify.

### 5.3 Metodi di pagamento

In **Impostazioni → Metodi di pagamento** del Dashboard Stripe attiva carte, **Apple Pay** e **Google Pay**. Con Stripe Checkout non serve altro: compaiono da soli sui dispositivi che li supportano. Da qui puoi attivare anche altri metodi (per esempio PayPal o Klarna, se disponibili per il tuo account) senza modificare il sito.

### 5.4 Ricevere avvisi e mandare ricevute

- **Avvisi a te per ogni ordine pagato:** Dashboard Stripe → icona del profilo → **Profilo → Notifiche email → Pagamenti riusciti**.
- **Ricevuta automatica al cliente:** **Impostazioni → Email dei clienti → Pagamenti riusciti**.
- **Indirizzo di spedizione e telefono** del cliente: nel dettaglio di ogni pagamento, nel Dashboard.

### 5.5 Passare ai pagamenti veri

Quando tutto funziona, sostituisci in Netlify il valore di `STRIPE_SECRET_KEY` con la chiave **live** (`sk_live_...`) e ripubblica il sito.

### 5.6 Costi di spedizione

Si cambiano in **Pannello → Impostazioni → Spedizione e ritiro**: costo, soglia per la spedizione gratuita, paesi in cui spedisci (codici a due lettere: `IT`, `SM`, `CH`, …). La funzione di pagamento legge questi valori direttamente dal file, quindi sito e Stripe restano sempre allineati.

---

## 6. Ricevere prenotazioni di ritiro e iscrizioni alla newsletter

1. In Netlify vai in **Site configuration → Forms** e attiva il **rilevamento dei moduli** (*Form detection*), poi ripubblica il sito.
2. Compariranno due moduli: `prenotazione-ritiro` e `newsletter`.
3. In **Forms → Form notifications → Add notification → Email notification** imposta la tua email per ciascun modulo.

Ogni prenotazione contiene nome, telefono, email, note e **il riepilogo dell'ordine con il totale da pagare in negozio**.
Gli iscritti alla newsletter si scaricano in formato CSV dalla sezione Forms, per importarli in un servizio come Brevo o Mailchimp.

> Il piano gratuito di Netlify include un numero limitato di invii di moduli al mese: controlla il limite attuale sul sito di Netlify.

---

## 7. Attivare il pannello di gestione /admin

Il pannello usa il tuo account **GitHub** per l'accesso: può entrare solo chi ha i permessi di scrittura sul repository.

### 7.1 Configurazione una tantum

1. **Su GitHub:** **Settings → Developer settings → OAuth Apps → New OAuth App** e compila così:
   - Application name: `Pannello Merceria Gioia`
   - Homepage URL: l'indirizzo del sito (es. `https://tuonegozio.netlify.app`)
   - Authorization callback URL: `https://api.netlify.com/auth/done`

   Salva, poi copia il **Client ID** e genera un **Client secret**.
2. **Su Netlify:** cerca la sezione **OAuth** (in **Site configuration → Access & security**, o voce simile), poi **Install provider → GitHub** e incolla Client ID e Client secret.
3. Nel file `admin/config.yml` controlla queste due righe:
   ```yaml
   repo: "assylom/merceria_gioia"                # utente/repository di GitHub
   site_url: "https://[tuo-sito].netlify.app"    # indirizzo del sito
   ```
4. Apri `https://tuo-sito/admin/` e clicca **Login with GitHub**.

### 7.2 Usare il pannello sul tuo computer (facoltativo)

Dalla cartella del sito:

```bash
npx decap-server
```

Poi apri il sito con un server locale (es. `npx serve .`) e vai su `/admin/`. Le modifiche finiscono direttamente nei file sul tuo computer.

---

## 8. Aggiungere, modificare e togliere prodotti

### 8.1 Dal pannello (consigliato)

**Pannello → Prodotti → Catalogo prodotti.**

- **Aggiungere:** clicca **Add prodotto** e compila nome, codice per l'indirizzo, categoria, prezzo, foto, descrizioni, colori, scheda tecnica. Poi **Pubblica → Pubblica ora**.
- **Modificare:** apri il prodotto con la freccia, cambia quello che serve, **Pubblica**.
- **Togliere:** clicca la **×** sulla riga del prodotto, poi **Pubblica**.
- **Riordinare:** trascina i prodotti con la maniglia `═`. L'ordine "In evidenza" del negozio segue questo ordine.
- **Esaurito senza cancellarlo:** togli la spunta **Disponibile**. Il prodotto resta visibile con l'etichetta "Esaurito" e non si può comprare.
- **In home page:** spunta **Mostra in home page**. Finché i prodotti in evidenza sono meno di 4, la home riempie i posti vuoti con riquadri "in arrivo", che spariscono da soli.
- **Saldi:** in **Prezzo prima dello sconto** metti il prezzo vecchio: compare barrato, con l'etichetta "−xx%".
- **Ultimi pezzi:** se **Pezzi in magazzino** è 5 o meno, la scheda mostra "Ultimi N pezzi". Il numero **non scala da solo** dopo una vendita: aggiornalo tu, oppure lascialo vuoto.

**Colori e varianti.** Per ogni colore metti un nome (es. "Blu notte"), il colore del pallino e, se vuoi, una foto dedicata: cliccando il pallino nella scheda prodotto la foto cambia. Il cliente sceglie il colore e lo trovi scritto nell'ordine.

**Foto: consigli.**
- Formato **quadrato** (es. 1200×1200 px), JPG o WebP, sotto i 300 KB.
- Fondo bianco o chiaro: nelle schede il bianco si fonde con il riquadro pastello del colore del prodotto, così le foto risultano uniformi.
- Il **codice per l'indirizzo** (es. `gomitolo-merino-blu`) diventa l'indirizzo della scheda: `prodotto.html#gomitolo-merino-blu`. Deve essere unico, in minuscolo e con i trattini al posto degli spazi.

### 8.2 Modificando il file a mano (alternativa)

Apri `data/prodotti.json`, anche direttamente su GitHub con la matita "Edit". Ogni prodotto è un blocco tra `{ }`. Per aggiungerne uno, copia questo blocco dopo l'ultimo prodotto, mettendo una **virgola** tra i due blocchi:

```json
{
  "id": "bottoni-legno-naturale",
  "nome": "Bottoni in legno naturale (set da 6)",
  "categoria": "bottoni",
  "prezzo": 3.5,
  "prezzo_barrato": null,
  "immagine": "images/uploads/bottoni-legno.jpg",
  "descrizione_breve": "Bottoni in legno di faggio, 4 fori, diametro 20 mm.",
  "descrizione": "Perfetti per **cardigan** e borse fatte a mano.",
  "fibra": "Legno",
  "colori": [],
  "dettagli": [
    { "etichetta": "Diametro", "valore": "20 mm" },
    { "etichetta": "Pezzi", "valore": "6" }
  ],
  "disponibile": true,
  "scorte": null,
  "in_evidenza": false,
  "novita": true
}
```

Regole d'oro per i file JSON:
- i testi vanno **tra virgolette doppie**;
- i prezzi si scrivono **con il punto** (`3.5`, non `3,5`);
- **virgola** tra un elemento e l'altro, ma **mai dopo l'ultimo**.

Se il sito mostra "Non riesco a caricare i dati del negozio", quasi sempre manca o avanza una virgola. Puoi controllare il file su [jsonlint.com](https://jsonlint.com).

Il campo `categoria` deve corrispondere al **codice** di una categoria nelle impostazioni: `filati`, `bottoni`, `nastri`, `aghi`, `fili`, `accessori`.

---

## 9. Blog, Chi siamo e pagine informative

- **Articoli:** **Pannello → Blog → Articoli**, con titolo, data, copertina, riassunto, etichette e testo con grassetto, elenchi, titoletti e immagini. Togli la spunta **Pubblicato** per tenere un articolo in bozza. Se non c'è nessun articolo, la sezione blog sparisce dalla home.
- **Chi siamo:** **Pannello → Impostazioni → Testi del sito → Pagina Chi siamo**. Orari e contatti stanno in **Dati del negozio**.
- **Spedizioni e resi, Condizioni di vendita, Privacy, Cookie:** **Pannello → Pagine informative**. Compaiono nel piè di pagina sotto "Informazioni".

> ⚠️ I testi di condizioni di vendita e privacy sono **modelli da completare**: falli controllare da un commercialista o da un consulente prima di vendere. Per legge devono riportare i dati del venditore, il diritto di recesso di 14 giorni, la garanzia legale di 24 mesi e l'informativa sul trattamento dei dati (GDPR).

---

## 10. Personalizzare grafica e testi

### 10.1 Dal pannello (Impostazioni del negozio)

- **Nome, sottotitolo e logo:** senza logo viene mostrato un gomitolo disegnato.
- **Barra in alto:** il testo nella striscia scura in cima a ogni pagina. Lasciala vuota per nasconderla.
- **Home:** titolo grande, testo sotto il titolo, testo del pulsante.
- **Newsletter:** titolo e testo.
- **Colori del sito:** sette colori che si applicano a tutto il sito, illustrazioni comprese.

  | Campo | Dove si vede |
  |---|---|
  | Principale | sfondo della copertina, pulsante del carrello |
  | Secondario | intestazioni delle pagine, newsletter, gomitolo grande |
  | Terzo | striscia che scorre, box informativi |
  | Quarto | fascia delle garanzie, cerchio della copertina |
  | Accento | pulsanti, prezzi, dettagli in evidenza |
  | Testo | testi e piè di pagina (scuro) |
  | Sfondo | sfondo generale (chiaro) |

  Consiglio: tieni *Testo* scuro e *Sfondo* chiaro, così tutto resta leggibile.
- **Categorie:** nome, codice, icona (gomitolo, bottone, nastro, ago, rocchetto, forbici) e colore del cerchio. Puoi aggiungerne, toglierne e riordinarle: home, filtri e piè di pagina si aggiornano da soli.
  Se cambi il **codice** di una categoria, aggiorna anche i prodotti che la usavano.

### 10.2 Modifiche avanzate (nei file)

| Cosa | Dove |
|---|---|
| Voci del menu in alto | `js/app.js`, funzione `struttura`, elenco `voci` |
| Testi fissi delle pagine (es. "Cosa cerchi oggi?", le tre garanzie) | direttamente nei file `.html` |
| Disegno della copertina | `js/disegni.js`, funzione `hero` |
| Forma e dimensioni di pulsanti, schede, spaziature | `css/style.css` (ogni sezione ha un titolo commentato) |
| Arrotondamento degli angoli | `css/style.css`, variabile `--raggio` |
| Caratteri | metti i nuovi file `.woff2` in `fonts/` e aggiorna `css/fonts.css` e le variabili `--titoli` e `--testo` in `css/style.css` |
| Nuova pagina | copia `chi-siamo.html`, cambia `data-pagina` e i testi, aggiungi il link nel menu |

---

## 11. Sicurezza dei pagamenti e privacy

- **Dati della carta:** vengono inseriti solo sulla pagina di Stripe (certificata PCI DSS livello 1, con autenticazione 3D Secure). Il sito non li vede né li conserva mai.
- **Prezzi a prova di manomissione:** anche se qualcuno modifica il carrello nel browser, il server ricalcola prezzi, colori, quantità (1–99) e spedizione dal catalogo pubblicato. Prodotti esauriti o inesistenti vengono rifiutati.
- **Chiave segreta Stripe:** solo nelle variabili d'ambiente di Netlify, mai nel codice.
- **Connessione cifrata:** HTTPS attivo per tutto il sito, più intestazioni di sicurezza in `netlify.toml` (HSTS, blocco dell'inserimento del sito in altri siti, ecc.).
- **Moduli:** campo nascosto anti-spam (*honeypot*) su newsletter e prenotazioni.
- **Testi inseriti dal pannello:** vengono "ripuliti" prima di essere mostrati, quindi non si può inserire codice nelle pagine.
- **Privacy:** niente cookie di profilazione né statistiche di terze parti, caratteri ospitati sul sito. Per questo non serve il banner dei cookie. Il carrello è salvato solo nel browser del cliente. L'iscrizione alla newsletter richiede la spunta di consenso.
- **Pannello:** l'accesso richiede un account GitHub con permessi di scrittura sul repository. Attiva la **verifica in due passaggi** su GitHub, Netlify e Stripe.

---

## 12. Lista di controllo prima dell'apertura

- [ ] Sostituiti tutti i segnaposto `[...]` (capitolo 3)
- [ ] Foto vere al posto delle illustrazioni di prova
- [ ] Costi di spedizione e paesi corretti
- [ ] Condizioni di vendita e privacy completate e verificate da un professionista
- [ ] Stripe: account attivato, ordine di prova riuscito, avvisi email attivi, chiave **live** inserita
- [ ] Netlify Forms: rilevamento attivo e notifiche email impostate, prenotazione di prova ricevuta
- [ ] Pannello `/admin` raggiungibile e funzionante
- [ ] Verifica in due passaggi attiva su GitHub, Netlify e Stripe
- [ ] Sito provato da telefono: navigazione, carrello, cassa

---

## 13. Problemi comuni

| Problema | Soluzione |
|---|---|
| "Non riesco a caricare i dati del negozio" | Un file in `data/` ha un errore di scrittura (di solito una virgola). Controllalo su jsonlint.com o annulla l'ultima modifica su GitHub. |
| "Pagamento online non ancora configurato" | Manca `STRIPE_SECRET_KEY` in Netlify, oppure non hai ripubblicato dopo averla aggiunta. |
| Il pagamento dice che un prodotto non è più disponibile | Il cliente ha nel carrello un prodotto tolto o esaurito: deve rimuoverlo dal carrello. |
| Le prenotazioni non arrivano | Attiva *Form detection* in Netlify, ripubblica e imposta le notifiche email. |
| Ho salvato dal pannello ma il sito non cambia | Aspetta 1–2 minuti (Netlify sta ripubblicando), poi ricarica la pagina. |
| Il pannello non fa entrare | Controlla `repo` in `admin/config.yml`, l'OAuth GitHub su Netlify e che il tuo account GitHub abbia accesso al repository. |
| Un prodotto non compare nella categoria giusta | Il campo `categoria` del prodotto deve coincidere con il **codice** della categoria. |

---

## 14. Mappa dei file

```
merceria_gioia/
├── index.html, negozio.html, prodotto.html, checkout.html, grazie.html
├── blog.html, articolo.html, chi-siamo.html, info.html
├── GUIDA.md                 ← questa guida
├── netlify.toml             ← impostazioni di Netlify e di sicurezza
├── package.json             ← libreria Stripe usata dalla funzione di pagamento
├── admin/
│   ├── index.html           ← pannello di gestione
│   └── config.yml           ← campi e sezioni del pannello
├── css/
│   ├── style.css            ← tutta la grafica
│   └── fonts.css            ← caratteri
├── data/                    ← TUTTI I CONTENUTI (modificati dal pannello)
│   ├── prodotti.json
│   ├── blog.json
│   ├── pagine.json
│   └── impostazioni.json
├── fonts/                   ← file dei caratteri Fraunces e Nunito
├── images/
│   ├── favicon.svg          ← icona nella scheda del browser
│   └── uploads/             ← foto caricate dal pannello
├── js/
│   ├── app.js               ← logica del sito (carrello, filtri, pagine)
│   └── disegni.js           ← illustrazioni disegnate in codice
└── netlify/functions/
    └── crea-pagamento.js    ← creazione sicura del pagamento Stripe
```
