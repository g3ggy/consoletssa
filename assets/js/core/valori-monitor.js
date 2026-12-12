/* =====================================================================
   valori-monitor.js — cosa scrive lo schermo del monitor.

   Il LIFEPAK e la striscia in testa all'intervento devono dire la
   stessa cosa nello stesso momento: se la striscia segna 112 e il
   monitor aperto 114, chi guarda pensa che uno dei due sia rotto. Per
   questo i numeri, i trattini, i limiti d'allarme e la pressione
   spezzata in massima e minima si decidono qui, una volta sola, e i due
   schermi li copiano.

   Puro: niente DOM, niente suoni. Collaudato in
   tests/valori-monitor.test.mjs.
   ===================================================================== */

/* I limiti d'allarme di serie, per i tre parametri che il monitor
   misura davvero. Il LIFEPAK vero ha anche CO2 e temperatura, ma qui
   nessuno le misura col monitor: la capnografia non c'è, e la
   temperatura si prende col timpanico e finisce fra le rilevazioni. */
export const LIMITI_MONITOR = Object.freeze({
  hr: Object.freeze([50, 150]),
  spo2: Object.freeze([90, 100]),
  nibp: Object.freeze([90, 160]),
});

/* Quello che il dispositivo scrive finché il cavo non è collegato. */
export const TRATTINI = '- - -';

const noto = (v) => v !== undefined && v !== null && v !== '';

/** Quanto è lungo un valore. «Assente», «non rilevabile», «gasping» non
    stanno nello spazio di un numero a tre cifre: chi li scrive cambia
    corpo invece di sbordare. '0' un numero, '1' una parola, '2' due. */
export function lunghezzaValore(testo) {
  const n = String(testo).length;
  if (n > 12) return '2';
  if (n > 6) return '1';
  return '0';
}

/** Vero se il valore esce dai limiti. Una parola non allarma:
    «non rilevabile» si legge, non si confronta. */
export function fuoriLimiti(chiave, valore) {
  const limiti = LIMITI_MONITOR[chiave];
  const numero = parseFloat(String(valore));
  if (!limiti || Number.isNaN(numero)) return false;
  return numero < limiti[0] || numero > limiti[1];
}

function riquadro(chiave, valore, attivo) {
  const c = noto(valore);
  const testo = c ? String(valore) : TRATTINI;
  return {
    testo,
    lungo: lunghezzaValore(testo),
    spento: !attivo || !c,
    allarmato: c && attivo && fuoriLimiti(chiave, valore),
  };
}

/**
 * I tre riquadri, come li scrive lo schermo.
 * @param {object} valori  { hr, spo2, pa: '128/78', paOra: '2m fa' }
 * @param {object} cavi    { collegato: gli elettrodi, saturimetro: al dito }
 */
export function leggiMonitor(valori = {}, cavi = {}) {
  const { hr, spo2, pa, paOra } = valori;
  const { collegato = false, saturimetro = false } = cavi;
  /* Sul dispositivo la massima è grande e la minima sta sotto, con la
     media fra parentesi: «92/56» su una riga sola non ci sta. */
  const [massima, minima] = noto(pa) ? String(pa).split('/') : [];
  const media = massima && minima
    ? Math.round((Number(massima) + 2 * Number(minima)) / 3)
    : null;
  return Object.freeze({
    hr: Object.freeze(riquadro('hr', hr, collegato)),
    spo2: Object.freeze(riquadro('spo2', spo2, saturimetro)),
    nibp: Object.freeze({
      ...riquadro('nibp', massima, noto(pa)),
      minima: minima || '',
      media,
      extra: minima ? `${minima}${media ? `   (${media})` : ''}` : '',
      ora: paOra || '',
    }),
  });
}

/** Lo stato del paziente come lo dice il piede del monitor. */
export function statoPaziente({ esito, tag = [], coscienza } = {}) {
  if (esito === 'morto') return { testo: 'deceduto', critico: true };
  if (tag.includes('arresto')) return { testo: 'in arresto', critico: true };
  return { testo: `coscienza ${coscienza}`, critico: false };
}
