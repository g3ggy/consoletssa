/* =====================================================================
   ritmi.js — riconoscere un ritmo dal tracciato, e un respiro dal
   torace.

   Il ritmo si sceglie a caso (core/quiz-ritmi.js) e la traccia ha lo
   stesso colore per tutti: sul monitor vero la fibrillazione non è
   rossa, e un colore per ritmo suggerirebbe la risposta. Il conto vale
   per questa visita e basta (decisione 1b del rinnovo).
   ===================================================================== */

import { el, mount } from '../core/dom.js';
import { icon } from '../core/ui.js';
import { createScope, createBreathScope, RHYTHMS, RHYTHM_KEYS, BREATHS } from '../core/waveform.js';
import { prossimoRitmo, segna, bilancio, CONTO_INIZIALE } from '../core/quiz-ritmi.js';

/* Il verde della traccia ECG del LIFEPAK, uguale per ogni ritmo. */
const TRACCIA = '#3BD44A';
const NOMI_RESPIRO = { normale: 'Normale', bradipnea: 'Bradipnea', dispnea: 'Dispnea', gasping: 'Gasping' };

let scope = null;
let respiro = null;
let n = null;
let domanda = null;
let conto = CONTO_INIZIALE;

/* ------------------------------- ritmo ------------------------------ */
/* Lo scope si ricrea a ogni domanda invece di cambiargli il ritmo: con
   setRhythm i campioni vecchi restano sullo schermo per qualche secondo e
   si vedono due ritmi insieme, che è proprio quello che qui si deve
   evitare. Lo stesso canvas, le stesse opzioni, buffer vuoto. */
function ricreaScope(chiave) {
  scope?.destroy();
  scope = createScope(n.canvas, { kind: chiave, speed: 150, amp: 1.15, color: TRACCIA });
}

function nuovaDomanda() {
  const primaVolta = scope === null;
  domanda = prossimoRitmo(RHYTHM_KEYS, domanda);
  ricreaScope(domanda);
  n.scelte.forEach((b) => {
    b.disabled = false;
    delete b.dataset.esito;
  });
  mount(n.esito, el('p.rit-invito', { text: 'Guarda il tracciato e scegli.' }));
  n.ancora.hidden = true;
  if (!primaVolta) {
    /* «Un altro» si nasconde mentre ha il fuoco, che altrimenti cadrebbe
       sul body: lo si porta sulla prima scelta, senza scorrere, e si
       riporta in vista il tracciato (su telefono può essere uscito). */
    n.scelte[0].focus({ preventScroll: true });
    n.canvas.scrollIntoView({ block: 'nearest' });
  }
}

function rispondi(chiave) {
  const giusta = chiave === domanda;
  conto = segna(conto, giusta);
  const r = RHYTHMS[domanda];
  n.scelte.forEach((b) => {
    b.disabled = true;
    if (b.dataset.r === domanda) b.dataset.esito = 'giusta';
    else if (b.dataset.r === chiave) b.dataset.esito = 'sbagliata';
  });
  mount(n.esito,
    el(`span.badge.${giusta ? 'b-ok' : 'b-shock'}`, { text: giusta ? 'Giusto' : 'Sbagliato' }),
    el('h3', { text: r.label }),
    el('p', { text: r.desc }),
    el('p.rit-insegna', { text: r.teach }));
  n.conto.textContent = bilancio(conto);
  n.ancora.hidden = false;
  n.ancora.focus({ preventScroll: true });
}

function schedaRitmo() {
  const canvas = el('canvas.scope', { 'aria-label': 'Tracciato ECG da riconoscere' });
  const scelte = RHYTHM_KEYS.map((k) => el('button.btn.rit-scelta', {
    type: 'button', 'data-r': k, onclick: () => rispondi(k),
  }, [RHYTHMS[k].short]));
  const ancora = el('button.btn.pri', { type: 'button', hidden: true, onclick: nuovaDomanda }, [icon('refresh'), 'Un altro']);
  n = {
    ...n,
    canvas,
    scelte,
    ancora,
    esito: el('div.rit-esito', { 'aria-live': 'polite' }),
    conto: el('span.rit-conto', { text: bilancio(conto) }),
  };

  queueMicrotask(() => {
    nuovaDomanda();
  });

  return el('section.card.rit', {}, [
    el('h2.card-titolo', { text: 'Che ritmo è?' }),
    canvas,
    el('div.rit-scelte', {}, scelte),
    n.esito,
    el('div.rit-piede', {}, [n.conto, el('span.spacer'), ancora]),
  ]);
}

/* ------------------------------ respiro ----------------------------- */
function schedaRespiro() {
  const canvas = el('canvas.scope.sm', { 'aria-label': 'Tracciato del respiro' });
  const info = el('div.rit-respiro-info');

  function mostra(k) {
    respiro.setMode(k);
    const b = BREATHS[k];
    const tono = b.verdict === 'ok' ? 'b-ok' : (b.verdict === 'alarm' ? 'b-shock' : 'b-warn');
    mount(info,
      el('div.row', {}, [
        el(`span.badge.${tono}`, { text: b.label }),
        el('span.badge.b-no', { text: `Circa ${b.rate} atti al minuto` }),
      ]),
      el('p', { text: b.desc }),
      el('h3', { text: 'Come lo riconosci' }),
      el('ul', {}, b.signs.map((s) => el('li', { html: s }))),
      el(`div.rit-cosafai${b.verdict === 'alarm' ? '.allarme' : ''}`, {}, [
        el('b', { text: 'Cosa fai' }),
        el('p', { text: b.action }),
      ]));
  }

  const voci = Object.keys(BREATHS).map((k) => el('label', {}, [
    el('input', {
      type: 'radio', name: 'rit-respiro', value: k, checked: k === 'normale' || undefined,
      onchange: () => mostra(k),
    }),
    NOMI_RESPIRO[k] || k,
  ]));

  queueMicrotask(() => {
    respiro = createBreathScope(canvas, { mode: 'normale' });
    mostra('normale');
  });

  return el('section.card.rit', {}, [
    el('h2.card-titolo', { text: 'Il respiro: normale, alterato o agonico?' }),
    el('fieldset', {}, [el('legend.sr-only', { text: 'Il respiro da guardare' }), el('div.scelte', {}, voci)]),
    canvas,
    info,
  ]);
}

/* ------------------------------- vista ------------------------------ */
export function render() {
  conto = CONTO_INIZIALE;
  domanda = null;
  n = {};
  return el('div.view.rit-pagina', {}, [
    el('div.view-head', {}, [
      el('h1', { text: 'Ritmi e respiro' }),
      el('p', { text: 'Il tracciato scorre, tu dici che ritmo è. Poi il respiro: si riconosce guardando il torace, prima ancora di contare.' }),
    ]),
    el('div.grid.g-2even', {}, [schedaRitmo(), schedaRespiro()]),
  ]);
}

export function destroy() {
  scope?.destroy();
  respiro?.destroy();
  scope = null;
  respiro = null;
  n = null;
}
