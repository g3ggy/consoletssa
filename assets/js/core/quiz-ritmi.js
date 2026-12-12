/* =====================================================================
   quiz-ritmi.js — il giro del riconoscimento dei ritmi. Puro.

   Il ritmo dopo non è mai quello appena visto: due FV di fila sembrano
   un difetto, non una domanda. Il conto vale per la visita e basta
   (specifica del rinnovo, decisione 1b).
   ===================================================================== */

export const CONTO_INIZIALE = Object.freeze({ viste: 0, giuste: 0 });

/** Un ritmo a caso fra le chiavi, diverso dal precedente se si può. */
export function prossimoRitmo(chiavi, precedente = null, casuale = Math.random) {
  const scelte = chiavi.length > 1 ? chiavi.filter((k) => k !== precedente) : chiavi;
  return scelte[Math.min(scelte.length - 1, Math.floor(casuale() * scelte.length))];
}

/** Il conto dopo una risposta: un oggetto nuovo. */
export function segna(conto, giusta) {
  return { viste: conto.viste + 1, giuste: conto.giuste + (giusta ? 1 : 0) };
}

/** «3 giuste su 4». */
export function bilancio(conto) {
  if (!conto.viste) return 'Ancora nessuna risposta';
  return `${conto.giuste} ${conto.giuste === 1 ? 'giusta' : 'giuste'} su ${conto.viste}`;
}
