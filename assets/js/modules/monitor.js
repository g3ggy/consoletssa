/* =====================================================================
   monitor.js — il LIFEPAK 15 di bordo, da toccare fuori dal turno.

   Lo stesso schermo dell'intervento (core/lifepak.js), ma qui i cavi li
   colleghi tu e il ritmo lo scegli tu: si impara dove guardare prima
   che serva. Ogni numero compare quando il suo cavo è collegato, come
   sul dispositivo. Accanto, il ritmo spiegato; sotto, i toni e l'ECG a
   dodici derivazioni (monitor-schede.js). Riconoscere i ritmi a colpo
   d'occhio è un esercizio, e sta negli Esercizi (ritmi.js).
   ===================================================================== */

import { el, mount } from '../core/dom.js';
import { creaLifepak } from '../core/lifepak.js';
import { RHYTHMS, RHYTHM_KEYS } from '../core/waveform.js';
import { schedaToni, schedaEcg12, sincronizzaToni, chiudiSchede } from './monitor-schede.js';

/* Con il polso, valori tranquilli: qui la cosa da guardare è il ritmo,
   non i numeri. Senza polso il saturimetro non trova niente da leggere
   e il bracciale niente da misurare: resta il trattino, ed è un segno
   anche quello. */
const PA_CON_POLSO = '128/78';
const SPO2_CON_POLSO = 98;
const SECONDI_NIBP = 4;

let lp = null;
let ansaOra = null;
let attesaNibp = null;
let stato = null;
let n = null;

const oraDelGiorno = () => new Date().toLocaleTimeString('it-IT', { hour12: false });

/* La frequenza che il monitor sa contare: i QRS ci sono nei ritmi
   organizzati, anche senza polso — è la trappola della PEA. Nella
   fibrillazione e nell'asistolia non c'è niente da contare. */
const frequenzaLetta = (r) => (r.rate && !r.chaotic ? r.rate : undefined);

const messaggioDiFondo = () => (stato.elettrodi ? '' : 'COLLEGARE GLI ELETTRODI');

function ridisegna() {
  const r = RHYTHMS[stato.ritmo];
  lp.aggiorna({
    orologio: oraDelGiorno(),
    hr: stato.elettrodi ? frequenzaLetta(r) : undefined,
    spo2: stato.saturimetro && r.perfusing ? SPO2_CON_POLSO : undefined,
    pa: stato.pa?.valore,
    paOra: stato.pa?.ora,
  });
  sincronizzaToni();
}

function sincronizzaSaturimetro() {
  const r = RHYTHMS[stato.ritmo];
  if (stato.saturimetro && r.perfusing) {
    lp.collegaSpo2(r.rate);
    lp.setFrequenzaPleth(r.rate);
  } else {
    lp.scollegaSpo2();
  }
}

/* ------------------------------ i cavi ------------------------------ */
function comandi() {
  const elettrodi = el('button.btn', { type: 'button' }, ['Collega gli elettrodi']);
  elettrodi.addEventListener('click', () => {
    stato = { ...stato, elettrodi: true };
    lp.collega(stato.ritmo);
    elettrodi.disabled = true;
    elettrodi.textContent = 'Elettrodi collegati';
    ridisegna();
  });

  const saturimetro = el('button.btn', { type: 'button', 'aria-pressed': 'false' }, ['Saturimetro al dito']);
  saturimetro.addEventListener('click', () => {
    stato = { ...stato, saturimetro: !stato.saturimetro };
    saturimetro.setAttribute('aria-pressed', String(stato.saturimetro));
    sincronizzaSaturimetro();
    ridisegna();
  });

  /* Il bracciale ci mette qualche secondo: su setTimeout, non su un
     fotogramma, perché finisca anche con la scheda in secondo piano
     (trappola di Chrome in CLAUDE.md). La pressione resta con la sua
     ora: una misura vecchia si riconosce da lì. */
  const pressione = el('button.btn', { type: 'button' }, ['Misura la pressione']);
  pressione.addEventListener('click', () => {
    pressione.disabled = true;
    pressione.textContent = 'Il bracciale si gonfia…';
    lp.setMessaggio('NIBP IN CORSO');
    attesaNibp = setTimeout(() => {
      attesaNibp = null;
      pressione.disabled = false;
      pressione.textContent = 'Misura la pressione';
      const conPolso = RHYTHMS[stato.ritmo].perfusing;
      if (conPolso) {
        stato = { ...stato, pa: { valore: PA_CON_POLSO, ora: oraDelGiorno().slice(0, 5) } };
        lp.setMessaggio(messaggioDiFondo());
        lp.segnalaNibp();
        lp.evidenzia('nibp');
      } else {
        lp.setMessaggio('NIBP: MISURA NON RIUSCITA');
      }
      ridisegna();
    }, SECONDI_NIBP * 1000);
  });

  return el('div.lp-comandi', {}, [elettrodi, saturimetro, pressione]);
}

/* ---------------------------- il ritmo ------------------------------ */
function scarica() {
  const valore = el('b.lp-scarica-val');
  const barra = el('i');
  const nota = el('p.lp-scarica-nota');
  const cursore = el('input', {
    id: 'lp-minuti', type: 'range', min: '0', max: '15', step: '1', value: '0',
  });
  const aggiorna = () => {
    const min = Number(cursore.value);
    const pct = Math.max(2, Math.round(100 * (0.91 ** min)));
    barra.style.width = `${pct}%`;
    barra.dataset.livello = pct > 60 ? 'alto' : (pct > 30 ? 'medio' : 'basso');
    valore.textContent = `circa ${pct}%`;
    nota.textContent = `A ${min} ${min === 1 ? 'minuto' : 'minuti'} dall'arresto resta circa il ${pct}% delle probabilità di una scarica immediata: si perde il 7-10% per ogni minuto. La RCP non converte una FV, ma la mantiene defibrillabile più a lungo.`;
  };
  cursore.addEventListener('input', aggiorna);
  aggiorna();
  return el('div.lp-scarica', {}, [
    el('div.row', {}, [
      el('label', { for: 'lp-minuti', text: 'Quanto vale la scarica, minuto per minuto' }),
      el('span.spacer'),
      valore,
    ]),
    el('div.meter', {}, [barra]),
    cursore,
    nota,
  ]);
}

function spiegazione(chiave) {
  const r = RHYTHMS[chiave];
  const [tono, tipo] = r.shock ? ['b-shock', 'Defibrillabile']
    : (r.perfusing ? ['b-ok', 'Ritmo perfusivo'] : ['b-no', 'Non defibrillabile']);
  return el('div.lp-spiega', {}, [
    el('div.row', {}, [
      el(`span.badge.${tono}`, { text: tipo }),
      el('span.badge.b-no', { text: r.rate ? `${r.rate} al minuto` : 'Nessuna attività' }),
    ]),
    el('h3', { text: r.label }),
    el('p', { text: r.desc }),
    el('p.lp-insegna', { text: r.teach }),
    r.shock ? scarica() : null,
  ]);
}

function scegliRitmo(chiave) {
  stato = { ...stato, ritmo: chiave };
  if (stato.elettrodi) lp.setRitmo(chiave, RHYTHMS[chiave].rate || undefined);
  sincronizzaSaturimetro();
  ridisegna();
  mount(n.spiega, spiegazione(chiave));
}

function sceltaRitmo() {
  return el('fieldset', {}, [
    el('legend.card-titolo', { text: 'Il ritmo del paziente' }),
    el('div.scelte', {}, RHYTHM_KEYS.map((k) => el('label', {}, [
      el('input', {
        type: 'radio', name: 'lp-ritmo', value: k, checked: k === stato.ritmo || undefined,
        onchange: () => scegliRitmo(k),
      }),
      RHYTHMS[k].short,
    ]))),
  ]);
}

/* ------------------------------ vista ------------------------------- */
export function render() {
  stato = { ritmo: 'sinusale', elettrodi: false, saturimetro: false, pa: null };
  lp = creaLifepak({ energia: 200 });
  n = { spiega: el('div') };

  const vista = el('div.view.lp-pagina', {}, [
    el('div.view-head', {}, [
      el('h1', { text: 'LIFEPAK 15' }),
      el('p', { text: 'Il monitor di bordo. Collega gli elettrodi, metti il saturimetro, misura la pressione: ogni numero compare quando il suo cavo è collegato, come sul dispositivo.' }),
    ]),
    el('div.lp-banco', {}, [
      el('div.lp-strumento', {}, [lp.schermo, comandi()]),
      el('section.card.lp-lato', {}, [sceltaRitmo(), n.spiega]),
    ]),
    el('div.grid.g-2even', {}, [schedaToni(), schedaEcg12()]),
  ]);

  mount(n.spiega, spiegazione(stato.ritmo));
  ridisegna();
  ansaOra = setInterval(ridisegna, 1000);
  return vista;
}

export function destroy() {
  clearInterval(ansaOra);
  clearTimeout(attesaNibp);
  ansaOra = null;
  attesaNibp = null;
  lp?.distruggi();
  lp = null;
  chiudiSchede();
  stato = null;
  n = null;
}
