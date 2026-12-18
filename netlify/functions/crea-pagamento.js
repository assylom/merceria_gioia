/* =========================================================
   PAGAMENTO SICURO CON STRIPE CHECKOUT
   - Gira sul server di Netlify, mai nel browser del cliente.
   - I PREZZI vengono riletti da data/prodotti.json: il cliente non può modificarli.
   - La chiave segreta Stripe sta nelle variabili d'ambiente di Netlify (STRIPE_SECRET_KEY),
     MAI nel codice o su GitHub.
   - La carta viene inserita sulla pagina di Stripe: il sito non vede mai i dati della carta.
   ========================================================= */
const Stripe = require('stripe');
const catalogo = require('../../data/prodotti.json');
const impostazioni = require('../../data/impostazioni.json');

const risposta = (statusCode, corpo) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  body: JSON.stringify(corpo)
});

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return risposta(405, { errore: 'Metodo non consentito' });
  const chiave = process.env.STRIPE_SECRET_KEY;
  if (!chiave) return risposta(500, { errore: 'Pagamento online non ancora configurato.' });

  let articoli;
  try { articoli = JSON.parse(event.body || '{}').articoli; } catch { return risposta(400, { errore: 'Richiesta non valida' }); }
  if (!Array.isArray(articoli) || !articoli.length || articoli.length > 50) return risposta(400, { errore: 'Il carrello è vuoto.' });

  const righe = [];
  let subtotale = 0;
  for (const a of articoli) {
    const p = (catalogo.prodotti || []).find(x => x.id === a?.id);
    const qta = Number.parseInt(a?.qta, 10);
    if (!p || p.disponibile === false) return risposta(400, { errore: 'Un prodotto nel carrello non è più disponibile. Aggiorna il carrello.' });
    if (!(qta >= 1 && qta <= 99)) return risposta(400, { errore: 'Quantità non valida.' });
    const colori = p.colori || [];
    if (colori.length && !colori.some(c => c.nome === a.colore)) return risposta(400, { errore: `Colore non disponibile per ${p.nome}.` });
    const centesimi = Math.round(Number(p.prezzo) * 100);
    if (!(centesimi > 0)) return risposta(400, { errore: 'Prezzo non valido.' });
    subtotale += centesimi * qta;
    righe.push({
      quantity: qta,
      price_data: {
        currency: 'eur',
        unit_amount: centesimi,
        product_data: { name: a.colore ? `${p.nome} – ${a.colore}` : p.nome, metadata: { id: p.id } }
      }
    });
  }

  const sped = impostazioni.spedizione || {};
  const gratis = sped.gratis_sopra != null && subtotale >= Math.round(sped.gratis_sopra * 100);
  const costo = gratis ? 0 : Math.round((sped.costo || 0) * 100);
  const sito = process.env.URL; // indirizzo ufficiale del sito, impostato da Netlify

  try {
    const stripe = Stripe(chiave);
    const sessione = await stripe.checkout.sessions.create({
      mode: 'payment',
      locale: 'it',
      line_items: righe,
      shipping_address_collection: { allowed_countries: sped.paesi?.length ? sped.paesi : ['IT'] },
      shipping_options: [{
        shipping_rate_data: {
          type: 'fixed_amount',
          display_name: costo ? 'Spedizione standard' : 'Spedizione gratuita',
          fixed_amount: { amount: costo, currency: 'eur' },
          delivery_estimate: { minimum: { unit: 'business_day', value: 2 }, maximum: { unit: 'business_day', value: 5 } }
        }
      }],
      phone_number_collection: { enabled: true },
      success_url: `${sito}/grazie.html#pagato`,
      cancel_url: `${sito}/checkout.html`
    });
    return risposta(200, { url: sessione.url });
  } catch (e) {
    console.error('Errore Stripe:', e.message);
    return risposta(502, { errore: 'Il servizio di pagamento non risponde. Riprova tra poco.' });
  }
};
