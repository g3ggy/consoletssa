/* =====================================================================
   codici.js — il foglio dei codici della scheda, da cercare.

   È il foglio che si tiene accanto al tablet per compilare la scheda:
   dove porti il paziente, in che reparto, cosa gli hai fatto, come è
   successo e cosa pensi che abbia. Qui si cerca per parola o per cifre
   (core/ricerca-codici.js), e si restringe a una sezione del foglio.

   Le sezioni sono un filtro, non pagine: radio in un fieldset, che la
   tastiera e il lettore di schermo capiscono senza aiuto. La fila scorre
   di lato sul telefono (guide tabs e scrollability-affordance-hints).
   Da `#/codici/<testo>[/<sezione>]` si arriva col campo già scritto: è il ponte
   dalla ricerca globale.
   ===================================================================== */

import { el, mount } from '../core/dom.js';
import { campoCerca } from '../core/ui.js';
import { vociCodici, SEZIONI_CODICI } from '../data/codici-soccorso.js';
import { cercaCodici, contaVoci } from '../core/ricerca-codici.js';

const VOCI = vociCodici();
const NOME_SEZIONE = Object.fromEntries(SEZIONI_CODICI.map((s) => [s.key, s.titolo]));
const FILTRI = [
  { key: '', etichetta: 'Tutto' },
  { key: 'dinamica', etichetta: 'Dinamica' },
  { key: 'condizione', etichetta: 'Condizione' },
  { key: 'prestazioni', etichetta: 'Prestazioni' },
  { key: 'strutture', etichetta: 'Strutture' },
  { key: 'reparti', etichetta: 'Reparti' },
];

let stato = { testo: '', sezione: '' };
let n = null;

function riga(v) {
  const dove = NOME_SEZIONE[v.sezione];
  return el('li.cod-riga', {}, [
    el('span.cod-codice', { text: v.codice }),
    el('span.cod-testo', {}, [
      el('span.cod-nome', { text: v.nome }),
      el('span.cod-sotto', { text: v.dettaglio ? `${dove} · ${v.dettaglio}` : dove }),
      v.nota ? el('span.cod-nota', { text: v.nota }) : null,
    ]),
  ]);
}

function aggiorna() {
  const trovate = cercaCodici(VOCI, stato);
  n.conto.textContent = contaVoci(trovate.length);
  mount(n.elenco, trovate.length
    ? trovate.map(riga)
    : el('li.cod-vuoto', { text: 'Nessun codice con queste parole. Prova con un pezzo del nome, o con le cifre senza punti.' }));
}

function filtri() {
  return el('fieldset.cod-filtri', {}, [
    el('legend.sr-only', { text: 'Sezione del foglio' }),
    el('div.cod-scorri', {}, FILTRI.map((f) => el('label.cod-filtro', {}, [
      el('input', {
        type: 'radio', name: 'cod-sezione', value: f.key,
        checked: f.key === stato.sezione || undefined,
        onchange: () => { stato = { ...stato, sezione: f.key }; aggiorna(); },
      }),
      f.etichetta,
    ]))),
  ]);
}

/* Un indirizzo scritto a mano può essere sbagliato («#/codici/100%»):
   meglio il testo grezzo che una pagina d'errore. */
function leggiTesto(param) {
  if (!param) return '';
  try { return decodeURIComponent(param); } catch { return param; }
}

export function render(params) {
  /* La sezione arriva dal ponte della ricerca globale: «06» è sia una
     dinamica sia un reparto, e il tocco deve cadere su quello scelto. */
  const sezione = FILTRI.some((f) => f.key === params?.[1]) ? params[1] : '';
  stato = { testo: leggiTesto(params?.[0]), sezione };
  n = {
    conto: el('p.cod-conto', { 'aria-live': 'polite' }),
    elenco: el('ul.cod-elenco'),
  };

  const vista = el('div.view.cod', {}, [
    el('div.view-head', {}, [
      el('h1', { text: 'Codici della scheda' }),
      el('p', { text: 'Il foglio che sta accanto al tablet: strutture, reparti, prestazioni, dinamica e condizione clinica. Scrivi una parola o le cifre del codice, anche senza i punti.' }),
    ]),
    el('div.cod-barra', {}, [
      campoCerca({
        id: 'cod-cerca',
        etichetta: 'Cerca un codice o una parola',
        segnaposto: 'tavola spinale, Tivoli, C0404…',
        valore: stato.testo,
        oninput: (t) => { stato = { ...stato, testo: t }; aggiorna(); },
      }),
      filtri(),
    ]),
    n.conto,
    n.elenco,
  ]);
  aggiorna();
  return vista;
}

export function destroy() {
  n = null;
}
