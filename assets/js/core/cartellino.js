/* =====================================================================
   cartellino.js — il cartellino della Centrale, come appare sul tablet
   di bordo: il CARTELLINO DI CO118 del Toughbook.

   Dall'alto: l'ente, il DETTAGLIO INTERVENTO col giudizio di sintesi in
   tre caselle (luogo, patologia, criticità), le note, l'indirizzo; poi
   lo SCENARIO, dove le stesse tre cose stanno attaccate in un codice
   solo — SC01G — e la Centrale lascia le sue note in stampatello.
   Ricalcato sulle foto del tablet vero, con dati inventati.

   Con `{ cornice: true }` sta dentro il Toughpad. Sotto gli 820 punti,
   dentro la cornice, il cartellino non si mostra: c'è il bottone che lo
   apre a schermo pieno, col giudizio di sintesi sopra. Un foglio
   tagliato in un buco di trecento punti sembra rotto, non piccolo.
   Nell'intervento, sotto i 600 punti, la cornice non c'è proprio: c'è
   `bottoneCartellino` in testa alla pagina.
   ===================================================================== */

import { el } from './dom.js';
import { cartellinoDi, CRITICITA_ESTESA } from '../data/cartellini.js';

const riga = (etichetta, valore) => el('div.crt-riga', {}, [
  el('span.crt-lab', { text: etichetta }),
  el('span.crt-val', { text: valore || '-' }),
]);

const sezione = (titolo) => el('div.crt-sezione', { text: titolo });

const pieno = (c, testo, classe = '') => el(`span.crt-val.crt-pieno.crt-${c.criticita}${classe}`, {
  text: testo, title: `Codice ${CRITICITA_ESTESA[c.criticita].toLowerCase()}`,
});

/** Le tre caselle del giudizio di sintesi, come sul tablet. */
function sintesiInTre(c) {
  const casella = (etichetta, valore) => el('div.crt-casella', {}, [
    el('span.crt-lab', { text: etichetta }),
    valore,
  ]);
  return el('div.crt-riga.larga.crt-sintesi', {}, [
    el('span.crt-lab', { text: 'Giudizio di sintesi:' }),
    el('div.crt-tre', {}, [
      casella('Luogo', el('span.crt-val', { text: c.luogo })),
      casella('Patologia', el('span.crt-val', { text: c.classe })),
      casella('Criticità:', pieno(c, c.criticita)),
    ]),
  ]);
}

/**
 * @param {object} caso      scenario, in uno dei due formati
 * @param {object} opzioni   { cornice: true } per metterlo dentro il tablet
 */
export function cartellino(caso, opzioni = {}) {
  const c = cartellinoDi(caso);
  const foglio = el('div.cartellino', {}, [
    el('div.crt-top', {}, [
      el('span.crt-marchio', { text: 'CARTELLINO DI CO118' }),
      el('span.crt-pagina', { text: 'Pagina 1 di 1' }),
    ]),
    el('div.crt-ente', {}, [
      el('span.crt-croce', { 'aria-hidden': 'true' }),
      el('span.crt-ares', { text: 'ARES 118' }),
      el('span.crt-co', { text: 'CENTRALE OPERATIVA - CO118' }),
    ]),
    sezione('DETTAGLIO INTERVENTO'),
    el('div.crt-corpo', {}, [
      riga('Operatore creazione:', c.operatore),
      riga('Data creazione:', c.data),
      riga('Poco collaborativo:', c.collaborativo),
      sintesiInTre(c),
      riga('Note:', c.note),
      riga('Indirizzo intervento:', c.indirizzo),
      riga('Coordinate inserite:', c.coordinate),
      riga('Categoria:', c.categoria),
    ]),
    sezione('SCENARIO'),
    el('div.crt-corpo', {}, [
      riga('Vede accaduto:', c.vede),
      riga('Numero persone coinvolte:', c.persone),
      el('div.crt-riga.larga', {}, [
        el('span.crt-lab', { text: 'Giudizio di sintesi:' }),
        pieno(c, c.sintesi, '.crt-codice'),
      ]),
      riga('Note:', c.motivo),
    ]),
  ]);

  return opzioni.cornice ? dentroIlTablet(caso, c, foglio) : foglio;
}

/* Il tablet di bordo. La cornice è un WebP col buco trasparente: il
   cartellino ci sta dietro. Le percentuali del buco stanno nel CSS,
   misurate sul file. */
function dentroIlTablet(caso, c, foglio) {
  const apri = el('button.tablet-apri', {
    type: 'button',
    onclick: () => apriCartellino(caso),
  }, [
    el(`span.crt-pieno.crt-codice.crt-${c.criticita}`, { text: c.sintesi }),
    el('span', { text: 'Apri il cartellino' }),
  ]);

  return el('div.tablet-box', {}, [
    el('div.tablet', {}, [
      el('div.tablet-schermo', {}, [foglio, apri]),
      el('img.tablet-scocca', {
        src: new URL('../../img/toughpad.webp', import.meta.url).href,
        alt: '', 'aria-hidden': 'true', loading: 'lazy',
      }),
    ]),
  ]);
}

/* Il cartellino a schermo pieno: un <dialog> vero, aperto con
   showModal() (guida dialog). Il fuoco dentro, la pagina sotto inerte,
   Esc lo dà il browser. «Chiudi» sta PRIMA del cartellino: è l'unico
   elemento focalizzabile e showModal() ci porta il fuoco, scorrendo il
   foglio fino a lui — in fondo, sul telefono si atterrava sulle note
   dello SCENARIO invece che sul giudizio di sintesi. Un tocco fuori dal
   foglio chiude, come si appoggia il tablet. */
export function apriCartellino(caso) {
  const dialogo = el('dialog.foglio.tablet-foglio', { 'aria-label': 'Cartellino della Centrale' }, [
    el('div.foglio-azioni', {}, [
      el('button.btn', { type: 'button', onclick: () => dialogo.close() }, ['Chiudi']),
    ]),
    cartellino(caso),
  ]);
  /* Su iOS Safari il gesto dal bordo è un «indietro» della cronologia,
     non chiude il dialog (su Android sì): il router cambia pagina e il
     modale resterebbe sopra, col caso vecchio. Se l'indirizzo cambia, si chiude. */
  const alCambioDiPagina = () => dialogo.close();
  window.addEventListener('hashchange', alCambioDiPagina);
  dialogo.addEventListener('close', () => {
    window.removeEventListener('hashchange', alCambioDiPagina);
    dialogo.remove();
  });
  dialogo.addEventListener('click', (e) => {
    const r = dialogo.getBoundingClientRect();
    const fuori = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    if (fuori) dialogo.close();
  });
  document.body.append(dialogo);
  dialogo.showModal();
}

/** Il cartellino come bottone, per dove la cornice non ci sta: sotto i
    600 punti, in testa all'intervento. Porta il giudizio di sintesi
    colorato, che è la prima cosa che si legge. */
export function bottoneCartellino(caso) {
  const c = cartellinoDi(caso);
  return el('button.btn.sm.crt-bottone', { type: 'button', onclick: () => apriCartellino(caso) }, [
    el(`span.crt-pieno.crt-${c.criticita}`, { text: c.sintesi }),
    'Cartellino',
  ]);
}

/** Solo la fascia colorata del codice, per intestazioni e riepiloghi. */
export function badgeCriticita(caso) {
  const c = cartellinoDi(caso);
  return el(`span.badge.crt-badge.crt-${c.criticita}`, {
    text: `Codice ${CRITICITA_ESTESA[c.criticita].toLowerCase()} dalla Centrale`,
  });
}
