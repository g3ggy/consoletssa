/* =====================================================================
   Collaudo dei codici della scheda: il foglio trascritto deve restare
   coerente con sé stesso e con le classi di patologia. Le stranezze del
   foglio stampato sono note e contate qui, così una nuova non passa
   inosservata.
   ===================================================================== */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  STRUTTURE, REPARTI, PRESTAZIONI, DINAMICHE, CONDIZIONI, SEZIONI_CODICI, vociCodici,
} from '../assets/js/data/codici-soccorso.js';
import { CLASSI } from '../assets/js/data/classi-patologia.js';

const doppi = (lista) => {
  const visti = new Set();
  return lista.filter(({ codice }) => (visti.has(codice) ? true : (visti.add(codice), false)))
    .map((v) => v.codice);
};

test('le strutture hanno codici a sei cifre, e l\'unico doppio è quello del foglio', () => {
  STRUTTURE.forEach((s) => assert.match(s.codice, /^120\d{3}$/, s.nome));
  assert.deepEqual(doppi(STRUTTURE), ['120048']);
  STRUTTURE.filter((s) => s.codice === '120048').forEach((s) => assert.ok(s.nota, s.nome));
});

test('reparti, prestazioni e dinamiche non hanno codici ripetuti', () => {
  assert.deepEqual(doppi(REPARTI), []);
  assert.deepEqual(doppi(PRESTAZIONI), []);
  assert.deepEqual(doppi(DINAMICHE), []);
  assert.equal(DINAMICHE.length, 20);
  assert.equal(REPARTI.length, 11);
});

test('ogni condizione clinica appartiene alla classe della scheda che porta nel codice', () => {
  CONDIZIONI.forEach((g) => {
    assert.ok(CLASSI[g.classe], `classe ${g.classe} assente in classi-patologia.js`);
    g.voci.forEach(([codice]) => assert.equal(codice.slice(0, 3), g.classe, codice));
  });
  assert.equal(CONDIZIONI.length, Object.keys(CLASSI).length);
});

test('le voci per la ricerca coprono tutte le sezioni e sono oggetti nuovi', () => {
  const voci = vociCodici();
  const sezioni = new Set(voci.map((v) => v.sezione));
  assert.deepEqual([...sezioni].sort(), SEZIONI_CODICI.map((s) => s.key).sort());
  const condizioni = CONDIZIONI.reduce((n, g) => n + g.voci.length, 0);
  assert.equal(voci.length,
    STRUTTURE.length + REPARTI.length + PRESTAZIONI.length + DINAMICHE.length + condizioni);
  assert.notEqual(vociCodici()[0], voci[0]);
});
