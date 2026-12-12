/* =====================================================================
   impostazioni.js — il foglio delle impostazioni: l'aspetto, e quale
   versione hai in mano.

   Il tema non sta più in testata come un bottone sempre in vista: fissare
   giorno o notte contro il telefono è una scelta rara, e le scelte rare
   stanno in un foglio a parte, con tutte e tre le voci spiegate (guida
   dark-mode-toggle). Il foglio è un <dialog> vero: il fuoco, la pagina
   inerte, Esc e il gesto indietro li dà il browser (guida dialog).
   ===================================================================== */

import { el } from './dom.js';
import { getState, update } from './store.js';
import { applicaTema } from './tema.js';
import { VERSIONE, DATA_VERSIONE, NOVITA } from '../versione.js';

const VOCI_TEMA = [
  { v: 'auto', l: 'Automatico' },
  { v: 'giorno', l: 'Giorno' },
  { v: 'notte', l: 'Notte' },
];

const scuro = window.matchMedia('(prefers-color-scheme: dark)');
let foglio = null;

const notaAutomatico = () =>
  `Automatico segue il telefono: adesso è ${scuro.matches ? 'notte' : 'giorno'}.`;

function scegli(tema) {
  update({ tema });
  applicaTema(tema);
}

function gruppoAspetto() {
  const nota = el('p.imp-nota', { text: notaAutomatico() });
  /* il telefono può cambiare da solo al tramonto: la nota gli va dietro */
  scuro.addEventListener('change', () => { nota.textContent = notaAutomatico(); });
  return el('fieldset.imp-gruppo', {}, [
    el('legend', { text: 'Aspetto' }),
    el('div.segmentato', {}, VOCI_TEMA.map((t) => el('label', {}, [
      el('input', { type: 'radio', name: 'tema', value: t.v, onchange: () => scegli(t.v) }),
      el('span', { text: t.l }),
    ]))),
    nota,
  ]);
}

function gruppoVersione() {
  return el('section.imp-gruppo', { 'aria-labelledby': 'imp-versione' }, [
    el('h2', { id: 'imp-versione', text: `Versione ${VERSIONE}` }),
    el('p.imp-nota', { text: `Pubblicata il ${DATA_VERSIONE}. Se non è il numero che ti aspetti, ricarica: la console si aggiorna al caricamento successivo.` }),
    el('div.novita', {}, NOVITA.slice(0, 3).map((n) => el('div.novita-riga', {}, [
      el('b', { text: n.v }),
      el('span', { text: n.t }),
    ]))),
  ]);
}

function crea() {
  return el('dialog.foglio', { 'aria-labelledby': 'imp-titolo', closedby: 'any' }, [
    el('h1', { id: 'imp-titolo', text: 'Impostazioni' }),
    gruppoAspetto(),
    gruppoVersione(),
    el('form.foglio-azioni', { method: 'dialog' }, [
      el('button.btn', { type: 'button', onclick: () => window.location.reload() }, ['Ricarica adesso']),
      el('button.btn.pri', { value: 'chiudi' }, ['Chiudi']),
    ]),
  ]);
}

export function apriImpostazioni() {
  if (!foglio) {
    foglio = crea();
    document.body.append(foglio);
  }
  const { tema } = getState();
  foglio.querySelectorAll('input[name="tema"]').forEach((i) => { i.checked = i.value === tema; });
  foglio.showModal();
  /* Il fuoco sulla scelta di adesso, non sul «Chiudi» in fondo: quello
     faceva scorrere il foglio fino alle novità, e il titolo e l'aspetto
     restavano sopra, fuori vista. */
  foglio.querySelector('input[name="tema"]:checked')?.focus({ preventScroll: true });
  foglio.scrollTop = 0;
}
