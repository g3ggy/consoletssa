/* =====================================================================
   Collaudo dei cartellini di CO118.

   Il test che ripaga è il primo: se domani qualcuno aggiunge un caso e
   si dimentica la scheda della centrale, il cartellino esce pieno di
   trattini e se ne accorge un volontario. Meglio accorgersene qui.
   ===================================================================== */

import test from 'node:test';
import assert from 'node:assert/strict';

import { CASI } from '../assets/js/data/casi.js';
import { cartellinoDi, CRITICITA_ESTESA } from '../assets/js/data/cartellini.js';
import { SCENARI } from '../assets/js/data/scenari.js';
import { leggiSintesi } from '../assets/js/core/sintesi.js';
import { ESEMPIO } from '../assets/js/data/guida-cartellino.js';

test('ogni caso del motore a tempo ha la sua scheda, senza campi a trattino', () => {
  for (const caso of CASI) {
    const c = cartellinoDi(caso);
    /* `vede` è l'unico che può restare a trattino: sul tablet vero la
       Centrale lo compila di rado, e un trattino lì è il dato giusto. */
    const vuoti = Object.entries(c)
      .filter(([k, v]) => k !== 'vede' && (v === '-' || v === ''))
      .map(([k]) => k);
    assert.deepEqual(vuoti, [], `${caso.id}: campi vuoti — ${vuoti.join(', ')}`);
  }
});

test('la criticità del cartellino è il codice del dispatch', () => {
  const atteso = { ROSSO: 'R', GIALLO: 'G', VERDE: 'V', BIANCO: 'B' };
  for (const caso of CASI) {
    const c = cartellinoDi(caso);
    assert.equal(c.criticita, atteso[caso.dispatch.codice.toUpperCase()],
      `${caso.id}: criticità e codice non combaciano`);
    assert.ok(CRITICITA_ESTESA[c.criticita], `${caso.id}: criticità sconosciuta`);
  }
});

test('l\'indirizzo dell\'intervento non è vuoto', () => {
  for (const caso of CASI) {
    assert.ok(cartellinoDi(caso).indirizzo.length > 3, `${caso.id}: indirizzo troppo corto`);
  }
});

test('il giudizio di sintesi di ogni caso si legge con la scheda', () => {
  /* Anche gli scenari a domande: mostrano lo stesso cartellino. */
  for (const caso of [...CASI, ...SCENARI]) {
    const c = cartellinoDi(caso);
    const letto = leggiSintesi(c.sintesi);
    assert.ok(letto && !letto.errore, `${caso.id}: «${c.sintesi}» — ${letto?.errore}`);
    assert.equal(letto.criticita.codice, c.criticita, `${caso.id}: la criticità del giudizio non è quella del cartellino`);
  }
});

test('il motivo della chiamata finisce nelle note dello scenario, non si perde', () => {
  for (const caso of CASI) {
    assert.ok(cartellinoDi(caso).motivo.length > 5, `${caso.id}: motivo vuoto`);
  }
});

test('il cartellino d\'esempio del tablet non è una missione', () => {
  /* Se lo fosse, chi legge la guida conoscerebbe la chiamata prima di
     partire: è esattamente quello che la lobby evita. */
  assert.ok(!CASI.some((c) => c.id === ESEMPIO.id || c.dispatch.testo === ESEMPIO.dispatch.testo));
  const c = cartellinoDi(ESEMPIO);
  assert.equal(c.sintesi, 'SC01G');
  const vuoti = Object.entries(c).filter(([, v]) => v === '-' || v === '').map(([k]) => k);
  assert.deepEqual(vuoti, []);
});
