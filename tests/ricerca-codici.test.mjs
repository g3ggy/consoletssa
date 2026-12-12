/* =====================================================================
   Collaudo della ricerca sul foglio dei codici. Si cerca come col foglio
   in mano: una parola del nome, un pezzo del codice. Le cifre senza i
   punti, perché sul foglio i codici delle prestazioni stanno a gruppi
   e col pollice nessuno scrive i punti.
   ===================================================================== */

import test from 'node:test';
import assert from 'node:assert/strict';

import { vociCodici } from '../assets/js/data/codici-soccorso.js';
import { cercaCodici, contaVoci } from '../assets/js/core/ricerca-codici.js';

const VOCI = vociCodici();
const codici = (r) => r.map((v) => v.codice);

test('senza testo e senza sezione c\'è tutto il foglio', () => {
  assert.equal(cercaCodici(VOCI).length, VOCI.length);
  assert.equal(cercaCodici(VOCI, { testo: '   ' }).length, VOCI.length);
});

test('una parola del nome o del luogo', () => {
  assert.deepEqual(codici(cercaCodici(VOCI, { testo: 'tivoli' })), ['120053']);
  assert.ok(codici(cercaCodici(VOCI, { testo: 'Ictus' })).includes('C0404'));
});

test('gli accenti e le maiuscole non contano', () => {
  assert.ok(cercaCodici(VOCI, { testo: 'GESU' }).some((v) => v.nome.includes('Bambino Gesù')));
});

test('più parole, in qualsiasi ordine', () => {
  assert.deepEqual(codici(cercaCodici(VOCI, { testo: 'spinale tavola' })), ['93.59.3']);
});

test('le cifre senza punti trovano il codice coi punti', () => {
  assert.deepEqual(codici(cercaCodici(VOCI, { testo: '93593' })), ['93.59.3']);
  assert.deepEqual(codici(cercaCodici(VOCI, { testo: '93.59' })), ['93.59.1', '93.59.2', '93.59.3']);
  assert.deepEqual(codici(cercaCodici(VOCI, { testo: 'c0404' })), ['C0404']);
});

test('ogni parola può essere nel nome o nel codice', () => {
  assert.ok(codici(cercaCodici(VOCI, { testo: 'C04 ictus' })).includes('C0404'));
  assert.ok(codici(cercaCodici(VOCI, { testo: 'ictus C0404' })).includes('C0404'));
  assert.deepEqual(codici(cercaCodici(VOCI, { testo: 'tivoli 120053' })), ['120053']);
});

test('la prima cifra già dà qualcosa, non «nessun codice»', () => {
  assert.ok(cercaCodici(VOCI, { testo: '1' }).length > 0);
});

test('il codice uguale alle cifre scritte viene per primo', () => {
  assert.equal(cercaCodici(VOCI, { testo: '06' })[0].codice, '06');
});

test('la sezione restringe', () => {
  assert.equal(cercaCodici(VOCI, { sezione: 'reparti' }).length, 11);
  assert.ok(cercaCodici(VOCI, { testo: 'tivoli', sezione: 'reparti' }).length === 0);
});

test('la ricerca non tocca l\'elenco che riceve', () => {
  const prima = VOCI.length;
  const r = cercaCodici(VOCI, { testo: 'osp' });
  assert.notEqual(r, VOCI);
  assert.equal(VOCI.length, prima);
});

test('quante voci, detto in italiano', () => {
  assert.equal(contaVoci(0), 'Nessuna voce');
  assert.equal(contaVoci(1), '1 voce');
  assert.equal(contaVoci(12), '12 voci');
});
