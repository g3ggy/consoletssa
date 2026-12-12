/* =====================================================================
   mazzo.js — un giro di carte, dall'inizio alla fine. Puro.

   Non ricorda niente fra una visita e l'altra: le scatole di Leitner e
   le scadenze sono sparite insieme ai progressi (specifica del rinnovo,
   decisione 1b). Dentro il giro però la regola resta quella buona: la
   carta che non sai torna in fondo al mazzo, e la rivedi prima di finire.

   Ogni risposta restituisce un mazzo nuovo: quello di prima non cambia.
   ===================================================================== */

/**
 * @param {string[]} ids                       le carte del giro
 * @param {(ids: string[]) => string[]} mescola riceve una copia
 */
export function nuovoMazzo(ids, mescola = (x) => x) {
  return Object.freeze({
    coda: Object.freeze(mescola([...ids])),
    i: 0,
    carte: ids.length,  // quante carte diverse: la coda si allunga, queste no
    fatte: 0,           // quante risposte date
    sbagliate: 0,       // quante volte «non la sapevo»
  });
}

export const cartaCorrente = (m) => (m.i < m.coda.length ? m.coda[m.i] : null);

export const finito = (m) => m.i >= m.coda.length;

/** esito: 'si' (la sapevo) oppure 'no' (non la sapevo: torna in fondo). */
export function rispondi(m, esito) {
  if (finito(m)) return m;
  const sbagliata = esito === 'no';
  return Object.freeze({
    ...m,
    coda: Object.freeze(sbagliata ? [...m.coda, cartaCorrente(m)] : m.coda),
    i: m.i + 1,
    fatte: m.fatte + 1,
    sbagliate: m.sbagliate + (sbagliata ? 1 : 0),
  });
}
