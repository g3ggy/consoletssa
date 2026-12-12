/* =====================================================================
   sezioni.js — le quattro sezioni della console e le pagine dentro
   ognuna. Puro.

   Il turno sta al centro (specifica del rinnovo, decisione 1): si apre
   lì. Intorno, Bordo con gli strumenti veri, il Manuale, gli Esercizi.
   Da qui escono la barra in basso, il binario a sinistra con le
   sottovoci, il selettore delle sottovoci sul telefono e il titolo della
   scheda: una tabella sola, così le quattro cose non si contraddicono.

   `voci` sono le pagine che si raggiungono dalla barra; `figlie` quelle
   che stanno nella sezione ma ci si arriva da dentro (l'intervento parte
   dal turno, non dalla barra).
   ===================================================================== */

const congela = (sezione) => Object.freeze({
  ...sezione,
  voci: Object.freeze(sezione.voci.map((v) => Object.freeze(v))),
  figlie: Object.freeze((sezione.figlie || []).map((f) => Object.freeze(f))),
});

export const SEZIONI = Object.freeze([
  {
    chiave: 'turno', etichetta: 'Turno', icona: 'turno',
    voci: [{ rotta: 'turno', etichetta: 'Turno' }],
    figlie: [{ rotta: 'intervento', etichetta: 'Intervento' }],
  },
  {
    /* Gli strumenti veri, nell'ordine in cui servono quando suona il
       tablet: il cartellino, il monitor, i codici per la scheda. */
    chiave: 'bordo', etichetta: 'Bordo', icona: 'monitor',
    voci: [
      { rotta: 'tablet', etichetta: 'Tablet' },
      { rotta: 'monitor', etichetta: 'LIFEPAK' },
      { rotta: 'codici', etichetta: 'Codici' },
    ],
  },
  {
    chiave: 'manuale', etichetta: 'Manuale', icona: 'manuale',
    voci: [{ rotta: 'studio', etichetta: 'Capitoli' }, { rotta: 'corpo', etichetta: 'Corpo' }],
  },
  {
    chiave: 'esercizi', etichetta: 'Esercizi', icona: 'esercizi',
    voci: [
      { rotta: 'ripasso', etichetta: 'Carte' },
      { rotta: 'ritmi', etichetta: 'Ritmi' },
      /* «Scenari» e non «Scenari a domande»: tre voci in un selettore
         largo 366 punti, e la pagina dice già cosa sono. */
      { rotta: 'scenari', etichetta: 'Scenari' },
    ],
  },
].map(congela));

/* Gli indirizzi che non sono pagine: quelli vecchi, che i colleghi
   possono avere nei preferiti, e i nomi delle sezioni. Il router li
   riscrive al posto, senza lasciare un passo in più nella cronologia. */
export const ALIAS = Object.freeze({
  simulazioni: 'turno',
  progressi: 'turno',
  bordo: 'tablet',
  manuale: 'studio',
  esercizi: 'ripasso',
});

export const ROTTA_INIZIALE = 'turno';

export const risolviAlias = (rotta) => ALIAS[rotta] || rotta;

const pagineDi = (s) => [...s.voci, ...s.figlie];

/** Tutte le pagine che stanno in una sezione, voci e figlie. */
export const rotteDelleSezioni = () => SEZIONI.flatMap((s) => pagineDi(s).map((p) => p.rotta));

/** La sezione di una pagina. Quella che non c'è finisce nel turno. */
export function sezioneDi(rotta) {
  const r = risolviAlias(rotta);
  return SEZIONI.find((s) => pagineDi(s).some((p) => p.rotta === r)) || SEZIONI[0];
}

/** «Corpo · Manuale»: la pagina e la sezione, o la sezione sola quando coincidono. */
export function titoloDi(rotta) {
  const r = risolviAlias(rotta);
  const sezione = SEZIONI.find((s) => pagineDi(s).some((p) => p.rotta === r));
  if (!sezione) return 'Console TSSA';
  const pagina = pagineDi(sezione).find((p) => p.rotta === r);
  return pagina.etichetta === sezione.etichetta
    ? sezione.etichetta
    : `${pagina.etichetta} · ${sezione.etichetta}`;
}
