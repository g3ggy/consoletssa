/* =====================================================================
   guida-cartellino.js — il cartellino d'esempio del tablet di bordo, e
   cosa vuol dire ogni riga.

   L'esempio è inventato da cima a fondo. Non è una delle missioni: la
   chiamata non si sbircia prima di partire (è la regola della lobby). E
   non viene dalle foto del tablet vero, che hanno indirizzi, coordinate
   e numeri di operatori veri: nel repository non entrano.
   ===================================================================== */

export const ESEMPIO = Object.freeze({
  id: 'esempio-tablet',
  dispatch: Object.freeze({
    codice: 'GIALLO',
    luogo: 'Via delle Robinie 12, Roma',
    testo: 'Ciclista caduto, cosciente, dolore al polso',
  }),
  cartellino: Object.freeze({
    luogo: 'S', classe: 'C01', collaborativo: 'NO',
    motivo: 'CICLISTA CADUTO — 113 SUL POSTO',
    note: 'INCROCIO CON LA CICLABILE',
    coordinate: '[41.8800 12.5100]', categoria: 'ORDINARIO',
    operatore: '2741', data: '12/12/2026 17:46:16', persone: '1', vede: 'SI',
  }),
});

/* Cosa vuol dire ogni riga, nell'ordine in cui serve leggerla. */
export const LETTURA = Object.freeze([
  {
    campo: 'Il giudizio di sintesi',
    testo: 'Tre caselle da leggere insieme: dove (la lettera del luogo), cosa (la classe di patologia, da C01 a C20) e quanto è grave (la criticità). Nello SCENARIO le stesse tre cose stanno attaccate: SC01G vuol dire strada, traumatica, giallo.',
  },
  {
    campo: 'La criticità',
    testo: 'Bianco, verde, giallo o rosso: è quello che la Centrale ha capito al telefono, non un verdetto. Sul posto può essere più grave, o meno.',
  },
  {
    campo: 'Le note',
    testo: 'Le scrive la Centrale mentre parla con chi chiama: stampatello e parole abbreviate. Si leggono come un telegramma, e spesso dicono la cosa da sapere prima di entrare.',
  },
  {
    campo: 'Indirizzo e coordinate',
    testo: 'Dove andare. Le coordinate servono quando l\'indirizzo non basta: una strada di campagna, un incrocio, un parco.',
  },
  {
    campo: 'Vede accaduto e persone coinvolte',
    testo: '«SI» se chi ha chiamato ha visto succedere la cosa, un trattino se la Centrale non l\'ha compilato. Poi quante persone ci sono da soccorrere.',
  },
]);
