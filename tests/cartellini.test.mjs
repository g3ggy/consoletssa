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

test('ogni caso del motore a tempo ha la sua scheda, senza campi a trattino', () => {
  for (const caso of CASI) {
    const c = cartellinoDi(caso);
    const vuoti = Object.entries(c)
      .filter(([, v]) => v === '-' || v === '')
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
