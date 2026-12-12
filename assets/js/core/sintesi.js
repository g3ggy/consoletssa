/* =====================================================================
   sintesi.js — il giudizio di sintesi del cartellino, da leggere. Puro.

   Sul cartellino di CO118 sta due volte: in tre caselle (Luogo,
   Patologia, Criticità) e tutto attaccato nello SCENARIO — «SC01G» è
   strada, traumatica, giallo. È la prima cosa da leggere quando il
   tablet suona, e si legge così.
   ===================================================================== */

import { LUOGHI } from '../data/luoghi-evento.js';
import { CLASSI } from '../data/classi-patologia.js';

/* Come sul cartellino: la lettera piena, e il nome per dirlo a voce. */
export const CRITICITA = Object.freeze({ B: 'Bianco', V: 'Verde', G: 'Giallo', R: 'Rosso' });

const LETTERE_LUOGO = Object.keys(LUOGHI).join(', ');

/**
 * Da «SC01G» alle tre caselle. Accetta minuscole, spazi e punti, come lo
 * scriverebbe chiunque col pollice.
 * @returns {null | { errore: string } | { codice, luogo, classe, criticita }}
 *   null se non c'è niente da leggere
 */
export function leggiSintesi(testo) {
  const t = String(testo ?? '').toUpperCase().replace(/[\s.-]/g, '');
  if (!t) return null;

  const m = /^([A-Z])(C\d{2})([A-Z])$/.exec(t);
  if (!m) {
    return { errore: 'Il giudizio di sintesi è fatto di tre pezzi attaccati: la lettera del luogo, la classe da C01 a C20, la lettera della criticità. Per esempio SC01G.' };
  }
  const [, luogo, classe, criticita] = m;
  if (!LUOGHI[luogo]) return { errore: `«${luogo}» non è un luogo della scheda: le lettere sono ${LETTERE_LUOGO}.` };
  if (!CLASSI[classe]) return { errore: `«${classe}» non è una classe della scheda: vanno da C01 a C15, poi C19 e C20.` };
  if (!CRITICITA[criticita]) return { errore: `«${criticita}» non è una criticità: B bianco, V verde, G giallo, R rosso.` };

  return {
    codice: t,
    luogo: { codice: luogo, nome: LUOGHI[luogo] },
    classe: { codice: classe, nome: CLASSI[classe].label },
    criticita: { codice: criticita, nome: CRITICITA[criticita] },
  };
}
