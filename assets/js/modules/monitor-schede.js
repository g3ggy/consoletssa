/* =====================================================================
   monitor-schede.js — le due schede sotto il LIFEPAK.

   I toni: generati dal browser con le frequenze del monitor di bordo,
   qui si ascoltano isolati finché non si riconoscono a orecchio.
   L'ECG a dodici derivazioni: non è un ritmo da riconoscere sul monitor,
   è un foglio che si acquisisce, si legge e si porta in ospedale — qui
   si genera e si stampa per ogni quadro tipico.
   ===================================================================== */

import { el, mount } from '../core/dom.js';
import { foglioEcg12, PATTERN_ECG } from '../core/ecg12.js';
import {
  battito, frequenzaBattito, allarme, fermaAllarme, allarmeAttivo,
  caricaDefibrillatore, caricaPronta, fermaCarica,
  avviaMetronomo, fermaMetronomo, metronomoAttivo, BPM_RCP,
  nibpConclusa,
} from '../core/suoni.js';

let chiusure = [];
/* Quello che la scheda dei toni deve rileggere: allarme e metronomo sono
   condivisi con lo schermo del LIFEPAK, che può fermarli (o il tasto
   dell'audio) senza che i bottoni qui lo sappiano. */
let rilettura = null;

/** Riallinea i bottoni dei toni a quello che suona davvero. */
export function sincronizzaToni() {
  rilettura?.();
}

/** Spegne tutto quello che le schede hanno acceso: si chiama uscendo. */
export function chiudiSchede() {
  chiusure.forEach((fn) => fn());
  chiusure = [];
  rilettura = null;
  fermaAllarme();
  fermaMetronomo();
  fermaCarica();
}

/* ============================== i toni ============================== */
export function schedaToni() {
  const spo2 = el('input.sch-cursore', { id: 'toni-spo2', type: 'range', min: '70', max: '100', value: '98', step: '1' });
  const spo2Txt = el('output.sch-valore', { for: 'toni-spo2' });
  const timer = [];
  let ansaBattito = null;

  const scriviSpo2 = () => {
    const v = Number(spo2.value);
    spo2Txt.textContent = `${v}% · ${frequenzaBattito(v)} Hz`;
  };
  spo2.addEventListener('input', scriviSpo2);
  scriviSpo2();

  const btnBattito = el('button.btn.sm', { type: 'button', 'aria-pressed': 'false' }, ['Battito continuo']);
  btnBattito.addEventListener('click', () => {
    if (ansaBattito) {
      clearInterval(ansaBattito);
      ansaBattito = null;
      btnBattito.setAttribute('aria-pressed', 'false');
      return;
    }
    battito(Number(spo2.value));
    ansaBattito = setInterval(() => battito(Number(spo2.value)), 60000 / 75);
    btnBattito.setAttribute('aria-pressed', 'true');
  });

  const btnAlta = el('button.btn.sm', { type: 'button', 'aria-pressed': 'false' }, ['Allarme alta priorità']);
  const btnMedia = el('button.btn.sm', { type: 'button', 'aria-pressed': 'false' }, ['Allarme media priorità']);
  const sincronizzaAllarmi = () => {
    btnAlta.setAttribute('aria-pressed', String(allarmeAttivo() === 'alta'));
    btnMedia.setAttribute('aria-pressed', String(allarmeAttivo() === 'media'));
  };
  const commuta = (livello) => {
    if (allarmeAttivo() === livello) fermaAllarme(); else allarme(livello);
    sincronizzaAllarmi();
  };
  btnAlta.addEventListener('click', () => commuta('alta'));
  btnMedia.addEventListener('click', () => commuta('media'));

  const btnCarica = el('button.btn.sm', { type: 'button' }, ['Carica e pronto alla scarica']);
  btnCarica.addEventListener('click', () => {
    caricaDefibrillatore({ secondi: 3 });
    timer.push(setTimeout(() => caricaPronta({ durataMassima: 8 }), 3000));
    timer.push(setTimeout(fermaCarica, 9000));
  });

  const btnMetronomo = el('button.btn.sm', { type: 'button', 'aria-pressed': 'false' }, [`Metronomo ${BPM_RCP}/min`]);
  btnMetronomo.addEventListener('click', () => {
    if (metronomoAttivo()) fermaMetronomo(); else avviaMetronomo();
    btnMetronomo.setAttribute('aria-pressed', String(metronomoAttivo()));
  });

  const btnNibp = el('button.btn.sm', { type: 'button', onclick: () => nibpConclusa() }, ['Fine misurazione pressione']);

  rilettura = () => {
    sincronizzaAllarmi();
    btnMetronomo.setAttribute('aria-pressed', String(metronomoAttivo()));
  };

  chiusure.push(() => {
    if (ansaBattito) clearInterval(ansaBattito);
    timer.forEach(clearTimeout);
  });

  return el('section.card', {}, [
    el('div.scheda-testa', {}, [el('h2.card-titolo', { text: 'I toni del monitor' })]),
    el('p.sch-nota', { text: 'Generati dal browser, non registrati: stesse frequenze e stessi ritmi del monitor di bordo. Ascoltali isolati finché non li riconosci a orecchio. Per spegnere il suono usa l\'altoparlante sullo schermo del LIFEPAK, in alto a sinistra.' }),
    el('div.sch-riga', {}, [el('label', { for: 'toni-spo2', text: 'Saturazione' }), spo2, spo2Txt]),
    el('div.sch-riga', {}, [btnBattito, btnAlta, btnMedia, btnCarica, btnMetronomo, btnNibp]),
    el('p.sch-nota', { text: 'Il tono del battito scende a scatti con la saturazione: 800 Hz sopra il 98%, 200 Hz sotto l\'85%. In fibrillazione e in asistolia il monitor tace, ed è quel silenzio il segnale.' }),
  ]);
}

/* ======================= ECG a 12 derivazioni ======================== */
export function schedaEcg12() {
  const host = el('div');
  const fc = el('input.sch-cursore', { id: 'ecg12-fc', type: 'range', min: '40', max: '160', value: '78', step: '1' });
  const fcTxt = el('output.sch-valore', { for: 'ecg12-fc', text: '78/min' });
  let quadro = 'stemi-inferiore';

  const disegna = () => mount(host, foglioEcg12({
    pattern: quadro,
    fc: Number(fc.value),
    paziente: PATTERN_ECG[quadro].label,
    ora: 'tracciato di esercitazione',
  }));
  fc.addEventListener('input', () => {
    fcTxt.textContent = `${fc.value}/min`;
    disegna();
  });
  queueMicrotask(disegna);

  return el('section.card', {}, [
    el('h2.card-titolo', { text: 'ECG a 12 derivazioni' }),
    el('p.sch-nota', { text: 'Scegli il quadro e guarda dove compaiono le alterazioni: sapere quale derivazione guarda quale parete è metà del lavoro. Il tasto di stampa manda in pagina solo il tracciato.' }),
    el('fieldset', {}, [
      el('legend.sr-only', { text: 'Il quadro da disegnare' }),
      el('div.scelte', {}, Object.entries(PATTERN_ECG).map(([k, p]) => el('label', {}, [
        el('input', {
          type: 'radio', name: 'ecg12-quadro', value: k, checked: k === quadro || undefined,
          onchange: () => { quadro = k; disegna(); },
        }),
        p.label,
      ]))),
    ]),
    el('div.sch-riga', {}, [el('label', { for: 'ecg12-fc', text: 'Frequenza' }), fc, fcTxt]),
    host,
  ]);
}
