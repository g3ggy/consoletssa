/* =====================================================================
   Collaudo del giro di carte. Senza scatole né scadenze — le carte non
   si ricordano più di te fra una visita e l'altra — ma dentro il giro la
   regola buona resta: quella che non sai torna in fondo, e la rivedi
   prima di finire.
   ===================================================================== */

import test from 'node:test';
import assert from 'node:assert/strict';

import { nuovoMazzo, rispondi, cartaCorrente, finito } from '../assets/js/core/mazzo.js';

const IDS = ['a', 'b', 'c'];

test('un mazzo nuovo parte dalla prima carta, nell\'ordine della mescolata', () => {
  const m = nuovoMazzo(IDS, (x) => [...x].reverse());
  assert.equal(cartaCorrente(m), 'c');
  assert.equal(m.carte, 3);
  assert.equal(finito(m), false);
});

test('la carta che sai va via', () => {
  const m = rispondi(nuovoMazzo(IDS), 'si');
  assert.equal(cartaCorrente(m), 'b');
  assert.equal(m.fatte, 1);
  assert.equal(m.sbagliate, 0);
});

test('quella che non sai torna in fondo e la rivedi prima della fine', () => {
  let m = nuovoMazzo(IDS);
  m = rispondi(m, 'no');
  m = rispondi(m, 'si');
  m = rispondi(m, 'si');
  assert.equal(cartaCorrente(m), 'a');
  m = rispondi(m, 'si');
  assert.equal(finito(m), true);
  assert.equal(m.fatte, 4);
  assert.equal(m.sbagliate, 1);
  assert.equal(m.carte, 3);
});

test('un mazzo finito non va oltre', () => {
  const m = rispondi(nuovoMazzo(['a']), 'si');
  assert.equal(cartaCorrente(m), null);
  assert.equal(rispondi(m, 'si'), m);
});

test('rispondere non tocca il mazzo di prima', () => {
  const m = nuovoMazzo(IDS);
  const dopo = rispondi(m, 'no');
  assert.equal(m.i, 0);
  assert.deepEqual([...m.coda], IDS);
  assert.notEqual(dopo, m);
  assert.ok(Object.isFrozen(dopo));
  assert.ok(Object.isFrozen(dopo.coda));
});

test('la mescolata riceve una copia, non l\'elenco originale', () => {
  const ids = [...IDS];
  nuovoMazzo(ids, (x) => x.reverse());
  assert.deepEqual(ids, IDS);
});

test('un mazzo vuoto è già finito', () => {
  const m = nuovoMazzo([]);
  assert.equal(finito(m), true);
  assert.equal(cartaCorrente(m), null);
});
