/* =====================================================================
   luoghi-evento.js — il «Luogo evento» della scheda ARES 118, con la
   lettera stampata accanto a ogni casella. È la prima lettera del
   giudizio di sintesi del cartellino: SC01G comincia da S, strada.

   Sulla scheda c'è anche «Casa di cura», ma senza lettera: nel giudizio
   di sintesi non può entrare, e qui non c'è.
   ===================================================================== */

export const LUOGHI = Object.freeze({
  K: 'Casa',
  S: 'Strada',
  L: 'Impianti lavorativi',
  Q: 'Scuole',
  P: 'Uffici',
  Y: 'Impianti sportivi',
  Z: 'Altri luoghi',
});
