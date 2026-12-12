/* =====================================================================
   preferenze.js — cosa la console si ricorda di te. Puro.

   Solo preferenze: il tema, se i suoni del monitor sono spenti, e con
   che equipaggio esci. Fino alla 1.16 qui c'erano anche i progressi —
   capitoli letti, scatole del ripasso, storico dei punteggi — e sono
   spariti con la specifica del rinnovo (decisione 1b): Safari cancella i
   dati di un sito dopo sette giorni senza visite, e un avanzamento che si
   azzera senza avvisare è peggio di nessun avanzamento.

   Niente DOM e niente localStorage qui: chi legge e scrive è store.js.
   Così le regole si collaudano in node.
   ===================================================================== */

export const CHIAVE = 'consoletssa.preferenze';
/* La chiave della 1.x, con dentro i progressi. Al primo avvio della 2.0
   se ne salva quello che è una preferenza e poi si cancella. */
export const CHIAVE_VECCHIA = 'consoletssa.v1';

export const TEMI = Object.freeze(['auto', 'giorno', 'notte']);

/* Il valore del <meta name="color-scheme"> per ogni tema: «light dark»
   vuol dire «come il telefono» (guida dark-mode-toggle). */
const SCHEMI = Object.freeze({ auto: 'light dark', giorno: 'light', notte: 'dark' });

export const PREFERENZE_INIZIALI = Object.freeze({
  tema: 'auto',
  audio: Object.freeze({ muto: false }),
  assetto: null,
});

const oggetto = (x) => Boolean(x) && typeof x === 'object' && !Array.isArray(x);

/** Preferenze sempre valide e congelate, qualunque cosa ci fosse salvata. */
export function normalizza(grezze) {
  const g = oggetto(grezze) ? grezze : {};
  return Object.freeze({
    tema: TEMI.includes(g.tema) ? g.tema : PREFERENZE_INIZIALI.tema,
    audio: Object.freeze({ muto: oggetto(g.audio) ? Boolean(g.audio.muto) : false }),
    /* l'assetto lo convalida core/lobby.js, che sa com'è fatto */
    assetto: oggetto(g.assetto) ? g.assetto : null,
  });
}

/** Dalla chiave vecchia si tengono i suoni e l'assetto. Il tema no:
    «monitor» era quello di partenza di tutti, non una scelta. */
export function migraDaVecchie(vecchie) {
  if (!oggetto(vecchie)) return PREFERENZE_INIZIALI;
  return normalizza({ audio: vecchie.audio, assetto: vecchie.assetto });
}

export const schemaColore = (tema) => SCHEMI[tema] || SCHEMI.auto;
