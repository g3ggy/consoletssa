/* =====================================================================
   Collaudo del giro dei ritmi: il ritmo dopo non è mai quello appena
   visto, e il conto si dice in italiano. Il casuale si passa da fuori,
   così il test non dipende dalla fortuna.
   ===================================================================== */

import test from 'node:test';
import assert from 'node:assert/strict';

import { prossimoRitmo, segna, bilancio, CONTO_INIZIALE } from '../assets/js/core/quiz-ritmi.js';

const CHIAVI = ['sinusale', 'fv', 'asistolia'];

test('il ritmo dopo non è mai quello appena visto', () => {
  for (let i = 0; i < 20; i += 1) {
    const r = prossimoRitmo(CHIAVI, 'fv', () => i / 20);
    assert.notEqual(r, 'fv');
    assert.ok(CHIAVI.includes(r));
  }
});

test('anche col casuale al limite resta dentro l\'elenco', () => {
  assert.equal(prossimoRitmo(CHIAVI, null, () => 0.999999), 'asistolia');
  assert.equal(prossimoRitmo(CHIAVI, null, () => 0), 'sinusale');
});

test('con un ritmo solo, è quello', () => {
  assert.equal(prossimoRitmo(['fv'], 'fv', () => 0.5), 'fv');
});

test('il conto è un oggetto nuovo a ogni risposta', () => {
  const uno = segna(CONTO_INIZIALE, true);
  const due = segna(uno, false);
  assert.deepEqual(CONTO_INIZIALE, { viste: 0, giuste: 0 });
  assert.deepEqual(uno, { viste: 1, giuste: 1 });
  assert.deepEqual(due, { viste: 2, giuste: 1 });
});

test('il bilancio si dice in italiano', () => {
  assert.equal(bilancio(CONTO_INIZIALE), 'Ancora nessuna risposta');
  assert.equal(bilancio({ viste: 1, giuste: 1 }), '1 giusta su 1');
  assert.equal(bilancio({ viste: 4, giuste: 3 }), '3 giuste su 4');
  assert.equal(bilancio({ viste: 2, giuste: 0 }), '0 giuste su 2');
});
