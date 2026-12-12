/* =====================================================================
   simulazioni.js — la lobby.

   Si sceglie come si esce, non quale chiamata arriva. Il casuale è
   cieco: sotto il dado non c'è anteprima, perché chi vede la chiamata
   prima sceglie il caso che si sente di fare, e il banco serve
   all'opposto. Chi vuole ripetere un caso preciso ha «Scelgo io».

   Qui non c'è nessun motore: la logica sta in `core/lobby.js`, che è
   pura e collaudata. Questo file disegna e basta.
   ===================================================================== */

import { el, mount } from '../core/dom.js';
import { navigate } from '../core/router.js';
import { getState, update } from '../core/store.js';
import { CASI } from '../data/casi.js';
import { SCENARI, DIFFICOLTA } from '../data/scenari.js';
import {
  ASSETTO_INIZIALE, normalizzaAssetto, casiAmmessi, estrai, assettoInIndirizzo,
} from '../core/lobby.js';

let assetto = ASSETTO_INIZIALE;
let modo = 'casuale';        // 'casuale' | 'scelta'
/* Con l'elenco aperto l'assetto si ripiega, se no le schede finiscono
   sotto la piega. «modifica» lo riapre senza far tornare al dado: sono
   due cose diverse e vanno tenute separate. */
let assettoAperto = true;
let n = null;                // i nodi che si ridisegnano

/* Le manopole, in un posto solo: l'elenco genera le chip e il riassunto,
   così le etichette non si scrivono due volte. */
const MANOPOLE = [
  {
    chiave: 'equipaggio', titolo: 'Equipaggio',
    voci: [
      { v: 'msa', l: 'Con infermiere', d: 'Come in Lazio: a bordo c\'è chi mette una vena.' },
      { v: 'msb', l: 'Senza infermiere', d: 'Soli soccorritori: per una vena o un farmaco serve l\'automedica.' },
    ],
  },
  {
    chiave: 'tipo', titolo: 'Tipo',
    voci: [
      { v: 'tutti', l: 'Tutti', d: 'Nessun filtro sul sorteggio.' },
      { v: 'medico', l: 'Medico', d: 'Solo casi medici.' },
      { v: 'trauma', l: 'Trauma', d: 'Solo traumi.' },
    ],
  },
  {
    chiave: 'livello', titolo: 'Livello',
    voci: [
      { v: 0, l: 'Ogni livello', d: 'Nessun filtro sulla difficoltà.' },
      { v: 1, l: 'Base', d: DIFFICOLTA[1].desc },
      { v: 2, l: 'Intermedio', d: DIFFICOLTA[2].desc },
      { v: 3, l: 'Difficile', d: DIFFICOLTA[3].desc },
    ],
  },
];

const etichettaDi = (chiave) => MANOPOLE.find((m) => m.chiave === chiave)
  .voci.find((x) => x.v === assetto[chiave]).l;

function cambia(patch) {
  assetto = normalizzaAssetto({ ...assetto, ...patch });
  update({ assetto });
  aggiorna();
}

/* ============================== l'assetto =========================== */
function bloccoAssetto() {
  const gruppi = MANOPOLE.map((m) => el('div.lob-manopola', {}, [
    el('span.lob-lab', { text: m.titolo }),
    el('div.lob-chips', {}, m.voci.map((x) => el('button.chip', {
      type: 'button', title: x.d,
      'aria-pressed': String(assetto[m.chiave] === x.v),
      onclick: () => cambia({ [m.chiave]: x.v }),
    }, [x.l]))),
  ]));

  const esame = el('button.chip', {
    type: 'button',
    title: 'Nessuno ti corregge mentre lavori: il giudizio lo leggi alla fine, nel debriefing.',
    'aria-pressed': String(assetto.esame),
    onclick: () => cambia({ esame: !assetto.esame }),
  }, ['Modalità esame']);

  return el('section.card.lob-sez', {}, [
    el('p.lbl', { style: { margin: '0 0 10px' }, text: '1 · Assetto' }),
    ...gruppi,
    el('div.lob-manopola', {}, [el('span.lob-lab', { text: 'Come' }), el('div.lob-chips', {}, [esame])]),
  ]);
}

/* Quando l'elenco è aperto l'assetto si ripiega in una riga: se no le
   sette schede finiscono sotto la piega e non si vedono. */
function rigaAssetto() {
  const riassunto = [
    etichettaDi('equipaggio'),
    assetto.tipo === 'tutti' ? 'tutti i tipi' : etichettaDi('tipo').toLowerCase(),
    assetto.livello ? etichettaDi('livello').toLowerCase() : 'ogni livello',
    assetto.esame ? 'modalità esame' : null,
  ].filter(Boolean).join(' · ');

  return el('section.card.tight.lob-riga', {}, [
    el('span', { text: riassunto }),
    el('button.btn.sm', { type: 'button', onclick: () => { assettoAperto = true; aggiorna(); } }, ['modifica']),
  ]);
}

/* ============================== lo scenario ========================= */
function bloccoScenario() {
  const ammessi = casiAmmessi(CASI, assetto);

  const chip = (v, testo) => el('button.chip', {
    type: 'button', 'aria-pressed': String(modo === v),
    onclick: () => { modo = v; assettoAperto = (v === 'casuale'); aggiorna(); },
  }, [testo]);

  const corpo = modo === 'casuale'
    ? el('div.lob-dado', {}, [
      el('span.lob-dado-icona', { text: '🎲', 'aria-hidden': 'true' }),
      ammessi.length
        ? el('p', {}, [
          'Non sai cosa ti aspetta.',
          el('small', {}, [`Estratto fra i ${ammessi.length} che rispettano l'assetto.`]),
        ])
        : el('p.lob-vuoto', {}, [
          'Nessun caso rispetta questo assetto.',
          el('small', { text: 'Allarga il tipo o il livello.' }),
        ]),
    ])
    : el('div.lob-elenco', {}, ammessi.length
      ? ammessi.map((c) => el('button.pickcard', {
        type: 'button', onclick: () => parti(c),
      }, [
        el('b', { text: c.titolo }),
        el('span', { text: c.dispatch.testo }),
        el('div.row', { style: { marginTop: '8px' } }, [
          el('span.badge.b-no', { text: c.tipo }),
          el('span.badge.b-no', { text: DIFFICOLTA[c.difficolta].label }),
        ]),
      ]))
      : [el('p.lob-vuoto', { text: 'Nessun caso rispetta questo assetto. Allarga il tipo o il livello.' })]);

  return el('section.card.lob-sez', {}, [
    el('p.lbl', { style: { margin: '0 0 10px' }, text: '2 · Scenario' }),
    el('div.lob-chips', {}, [chip('casuale', '🎲 Casuale'), chip('scelta', 'Scelgo io')]),
    corpo,
  ]);
}

/* ============================== la partenza ======================== */
function parti(caso) {
  if (!caso) return;
  const coda = assettoInIndirizzo(assetto);
  navigate('intervento', caso.id, coda || null);
}

function bottonePartenza() {
  const ammessi = casiAmmessi(CASI, assetto);
  const spento = modo === 'scelta' || !ammessi.length;
  return el('button.btn.pri.lob-parti', {
    type: 'button',
    disabled: spento || undefined,
    onclick: () => parti(estrai(CASI, assetto)),
  }, [modo === 'scelta' ? 'Scegli uno scenario qui sopra' : 'IN PARTENZA']);
}

/* ============================== il residuo ========================= */
/* Il numero viene da `SCENARI.length`: cala da solo man mano che si
   convertono, e quando arriva a zero la riga sparisce senza che nessuno
   debba ricordarsi di toglierla. */
function rigaScenari() {
  if (!SCENARI.length) return null;
  return el('button.card.tight.lob-vecchi', {
    type: 'button', onclick: () => navigate('scenari'),
  }, [
    el('b', { text: 'Scenari a domande' }),
    el('span', { text: `${SCENARI.length} rimasti — il banco vecchio a otto passi` }),
    el('span.lob-freccia', { text: '›', 'aria-hidden': 'true' }),
  ]);
}

/* =============================== vista ============================= */
function aggiorna() {
  mount(n.corpo, ...[
    assettoAperto ? bloccoAssetto() : rigaAssetto(),
    bloccoScenario(),
    bottonePartenza(),
    rigaScenari(),
  ].filter(Boolean));
}

export function render() {
  assetto = normalizzaAssetto(getState().assetto);
  modo = 'casuale';
  assettoAperto = true;

  const corpo = el('div.lob');
  n = { corpo };

  const vista = el('div.view', {}, [
    el('div.view-head', {}, [
      el('h2', { text: 'Turno' }),
      el('p', { text: 'Scegli con che equipaggio esci e aspetta la chiamata: quale arriva non lo decidi tu. Un intervento per volta, dalla chiamata al ragguaglio, e alla fine il debriefing dice dove hai sbagliato e perché.' }),
    ]),
    corpo,
  ]);

  aggiorna();
  return vista;
}

export function destroy() {
  n = null;
}
