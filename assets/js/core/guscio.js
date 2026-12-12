/* =====================================================================
   guscio.js — quello che sta intorno a ogni pagina: le quattro sezioni,
   la testata, le sottovoci della sezione aperta.

   Una sola barra di navigazione per tutte le larghezze (guida navbar):
   sul computer è il binario a sinistra con le sottovoci aperte, sul
   telefono le stesse quattro voci stanno in basso e le sottovoci salgono
   in testa alla pagina come selettore. Cosa sta dove lo decide
   `core/sezioni.js`, che è puro e collaudato; qui si disegna e basta.
   ===================================================================== */

import { el, $$ } from './dom.js';
import { icon } from './ui.js';
import { SEZIONI, sezioneDi } from './sezioni.js';
import { VERSIONE, DATA_VERSIONE } from '../versione.js';

/* L'ultima pagina aperta in ogni sezione, solo per questa visita: se
   stavi guardando il corpo, toccare «Manuale» ti riporta lì. Non si
   salva — è una comodità, non un progresso (decisione 1b). */
const ultimaVoce = new Map();

const hrefDi = (rotta) => `#/${rotta}`;

function marchio(classe) {
  return el(`a.${classe}`, { href: hrefDi(SEZIONI[0].voci[0].rotta) }, [
    el('span.cross', { 'aria-hidden': 'true' }),
    el('span', { text: 'Console TSSA' }),
  ]);
}

function vociDi(sezione) {
  if (sezione.voci.length < 2) return null;
  return el('ul.sez-voci', {}, sezione.voci.map((v) => el('li', {}, [
    el('a', { href: hrefDi(v.rotta), 'data-rotta': v.rotta, text: v.etichetta }),
  ])));
}

/** Il binario sul computer, la barra in basso sul telefono. */
export function creaBinario({ apriImpostazioni }) {
  const nav = el('nav.rail-nav', { 'aria-label': 'Sezioni' }, [
    el('ul', {}, SEZIONI.map((s) => el('li', {}, [
      el('a.sez-link', { href: hrefDi(s.voci[0].rotta), 'data-sez': s.chiave }, [
        icon(s.icona), el('span', { text: s.etichetta }),
      ]),
      vociDi(s),
    ]))),
  ]);
  const versione = el('button.versione', {
    type: 'button', onclick: apriImpostazioni,
    'aria-label': `Versione ${VERSIONE}: impostazioni e novità`,
  }, [el('b', { text: `v${VERSIONE}` }), el('span', { text: DATA_VERSIONE })]);

  return el('aside.rail', {}, [marchio('brand'), nav, el('div.rail-foot', {}, [versione])]);
}

/** La testata: il marchio sul telefono, la ricerca e le impostazioni. */
export function creaTestata({ apriRicerca, apriImpostazioni }) {
  return el('header.topbar', {}, [
    marchio('topbar-marchio'),
    el('div.topbar-actions', {}, [
      el('button.iconbtn', {
        type: 'button', 'aria-label': 'Cerca', title: 'Cerca (/)', onclick: apriRicerca,
      }, [icon('search')]),
      el('button.iconbtn', {
        type: 'button', 'aria-label': 'Impostazioni', title: 'Impostazioni', onclick: apriImpostazioni,
      }, [icon('impostazioni')]),
    ]),
  ]);
}

/** Le sottovoci sul telefono: vuote finché una sezione non ne ha due. */
export const creaSottonav = () => el('nav.sottonav', { hidden: true });

function disegnaSottonav(nav, sezione, rotta) {
  if (sezione.voci.length < 2) {
    nav.hidden = true;
    nav.replaceChildren();
    return;
  }
  nav.hidden = false;
  nav.setAttribute('aria-label', sezione.etichetta);
  nav.replaceChildren(...sezione.voci.map((v) => el('a', {
    href: hrefDi(v.rotta), 'aria-current': v.rotta === rotta ? 'page' : null, text: v.etichetta,
  })));
}

/** Dopo ogni cambio di pagina: la sezione accesa, la voce corrente, le sottovoci. */
export function segnaRotta(rotta, sottonav) {
  const sezione = sezioneDi(rotta);
  if (sezione.voci.some((v) => v.rotta === rotta)) ultimaVoce.set(sezione.chiave, rotta);

  $$('.sez-link').forEach((a) => {
    const s = SEZIONI.find((x) => x.chiave === a.dataset.sez);
    const destinazione = ultimaVoce.get(s.chiave) || s.voci[0].rotta;
    a.setAttribute('href', hrefDi(destinazione));
    if (s.chiave !== sezione.chiave) a.removeAttribute('aria-current');
    else a.setAttribute('aria-current', destinazione === rotta ? 'page' : 'true');
  });
  $$('.sez-voci [data-rotta]').forEach((a) => {
    if (a.dataset.rotta === rotta) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  disegnaSottonav(sottonav, sezione, rotta);
}
