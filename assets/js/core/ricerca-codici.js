/* =====================================================================
   ricerca-codici.js — trovare un codice sul foglio della scheda. Pura.

   Si cerca come si cerca col foglio in mano: per parola o per cifre.
   Le parole senza accenti né maiuscole («gesu» trova «Gesù»), e se sono
   più d'una devono esserci tutte, in qualsiasi ordine. Le cifre senza i
   punti, perché sul foglio i codici delle prestazioni stanno a gruppi
   («93593» e «93.59» trovano 93.59.3).
   ===================================================================== */

import { fold } from './dom.js';

const soloSegni = (t) => fold(t).replace(/[.\s]/g, '');

/**
 * @param {Array<{sezione, codice, nome, dettaglio?}>} voci  da vociCodici()
 * @param {{ testo?: string, sezione?: string }} filtro     sezione '' = tutte
 */
export function cercaCodici(voci, { testo = '', sezione = '' } = {}) {
  const parole = fold(testo).trim().split(/\s+/).filter(Boolean);
  const cifre = soloSegni(testo);
  const trovate = voci.filter((v) => {
    if (sezione && v.sezione !== sezione) return false;
    if (!parole.length) return true;
    const scritto = fold(`${v.nome} ${v.dettaglio || ''}`);
    const codice = soloSegni(v.codice);
    /* Ogni parola può stare nel nome o nel codice: così «C04 ictus» e
       «tivoli 120053» funzionano, e già la prima cifra batte qualcosa. */
    return parole.every((p) => {
      const segni = soloSegni(p);
      return scritto.includes(p) || (segni && codice.includes(segni));
    }) || (cifre.length > 1 && codice.includes(cifre));
  });
  if (!cifre) return trovate;
  /* Chi scrive «06» vuole il 06: il codice identico va in cima, il resto
     resta nell'ordine del foglio (sort è stabile). Copia, non si tocca
     l'elenco che arriva. */
  const esatto = (v) => soloSegni(v.codice) === cifre;
  return [...trovate.filter(esatto), ...trovate.filter((v) => !esatto(v))];
}

/** «Nessuna voce», «1 voce», «12 voci»: quante ne sono rimaste. */
export function contaVoci(n) {
  if (!n) return 'Nessuna voce';
  return n === 1 ? '1 voce' : `${n} voci`;
}
