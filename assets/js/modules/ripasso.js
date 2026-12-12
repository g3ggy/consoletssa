/* =====================================================================
   ripasso.js — le carte: un giro mescolato ogni volta.

   Fino alla 1.16 le carte si ricordavano di te: scatole di Leitner,
   scadenze, «da ripassare oggi». Safari però cancella i dati di un sito
   dopo sette giorni senza visite, e un mazzo che si azzera senza dirlo
   promette quello che non mantiene (specifica del rinnovo, decisione
   1b). Adesso ogni visita è un giro nuovo, e dentro il giro la regola
   resta quella buona: la carta che non sai torna in fondo.
   La logica del giro sta in `core/mazzo.js`, che è pura e collaudata.
   ===================================================================== */

import { el, mount, shuffle } from '../core/dom.js';
import { icon } from '../core/ui.js';
import { navigate } from '../core/router.js';
import { CARTE, GRUPPI } from '../data/carte.js';
import { nuovoMazzo, rispondi, cartaCorrente, finito } from '../core/mazzo.js';

let mazzo = null;
let nodi = null;
let gruppo = 'tutte';

function carteDelGruppo() {
  const g = GRUPPI.find((x) => x.id === gruppo) || GRUPPI[0];
  return CARTE.filter(g.filtro);
}

function renderCarta() {
  const carta = CARTE.find((c) => c.id === cartaCorrente(mazzo));
  if (!carta) return;
  mount(nodi.meta,
    el('span', { text: carta.tema }),
    el('span', { text: `Carta ${mazzo.i + 1} di ${mazzo.coda.length}` }));
  nodi.q.textContent = carta.q;
  nodi.a.textContent = carta.a;
  nodi.a.hidden = true;
  nodi.showBtn.hidden = false;
  nodi.grade.hidden = true;
  nodi.capBtn.onclick = () => navigate('studio', carta.cap);
}

const etichettaRisposte = (k) => `${k} ${k === 1 ? 'risposta' : 'risposte'}`;

function valuta(esito) {
  mazzo = rispondi(mazzo, esito);
  nodi.count.textContent = etichettaRisposte(mazzo.fatte);
  if (finito(mazzo)) fineGiro();
  else {
    renderCarta();
    /* il tasto della valutazione si nasconde con il fuoco sopra: si torna
       a «Mostra la risposta», senza scorrere via dalla carta */
    nodi.showBtn.focus({ preventScroll: true });
  }
}

function fineGiro() {
  const n = mazzo.sbagliate;
  const bilancio = n
    ? `Hai detto «non la sapevo» ${n} ${n === 1 ? 'volta' : 'volte'}: quelle carte le hai riviste prima di finire.`
    : 'Le sapevi tutte al primo colpo.';
  mount(nodi.cardHost, el('div.fcard', {}, [
    el('p.meta', {}, [el('span', { text: 'Giro finito' })]),
    el('p.q', { text: `${mazzo.carte} carte ripassate.` }),
    el('p.a', { text: bilancio }),
  ]));
  mount(nodi.actions,
    el('button.btn.pri', { type: 'button', onclick: avvia }, [icon('refresh'), 'Un altro giro']),
    el('button.btn', { type: 'button', onclick: () => navigate('turno') }, ['Vai al turno']));
  nodi.actions.querySelector('button').focus({ preventScroll: true });
}

function avvia() {
  const carte = carteDelGruppo();
  mazzo = nuovoMazzo(carte.map((c) => c.id), shuffle);
  nodi.totale.textContent = `${carte.length} carte, mescolate a ogni giro`;
  nodi.count.textContent = etichettaRisposte(0);
  mount(nodi.cardHost, nodi.card);
  mount(nodi.actions, nodi.showBtn, nodi.grade, nodi.capBtn);
  renderCarta();
}

function sceltaGruppo() {
  return el('fieldset', {}, [
    el('legend.sr-only', { text: 'Quali carte' }),
    el('div.segmentato', {}, GRUPPI.map((g) => el('label', {}, [
      el('input', {
        type: 'radio', name: 'car-gruppo', value: g.id, checked: gruppo === g.id || undefined,
        onchange: () => { gruppo = g.id; avvia(); },
      }),
      g.label,
    ]))),
  ]);
}

export function render() {
  const meta = el('p.meta');
  const q = el('p.q', { text: '—' });
  const a = el('p.a', { hidden: true });
  const card = el('div.fcard', {}, [meta, q, a]);
  const showBtn = el('button.btn.pri', { type: 'button' }, [icon('info'), 'Mostra la risposta']);
  const grade = el('div.grade', { hidden: true }, [
    el('button.btn', { type: 'button', onclick: () => valuta('no') }, ['Non la sapevo']),
    el('button.btn', { type: 'button', onclick: () => valuta('si') }, ['La sapevo']),
  ]);
  showBtn.addEventListener('click', () => {
    a.hidden = false;
    showBtn.hidden = true;
    grade.hidden = false;
    grade.querySelector('button').focus({ preventScroll: true });
  });

  nodi = {
    meta, q, a, card, showBtn, grade,
    cardHost: el('div'),
    capBtn: el('button.btn.sm', { type: 'button' }, ['Apri il capitolo']),
    actions: el('div.grid'),
    totale: el('span'),
    count: el('span'),
  };

  const view = el('div.view.car', {}, [
    el('div.view-head', {}, [
      el('h1', { text: 'Carte' }),
      el('p', { text: 'Domande secche sui punti che vengono chiesti. Rispondi a mente, poi guarda la risposta: quella che non sapevi torna in fondo al mazzo, e la rivedi prima di finire.' }),
    ]),
    el('div.car-barra', {}, [
      sceltaGruppo(),
      el('div.car-conta', {}, [
        nodi.totale,
        el('span.spacer'),
        nodi.count,
        el('button.btn.sm', { type: 'button', onclick: avvia }, [icon('refresh'), 'Rimescola']),
      ]),
    ]),
    el('div.drill', {}, [nodi.cardHost, nodi.actions]),
  ]);

  queueMicrotask(avvia);
  return view;
}

export function destroy() {
  mazzo = null;
  nodi = null;
}
