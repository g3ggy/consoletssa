/* =====================================================================
   Collaudo del giudizio di sintesi: tre pezzi attaccati — la lettera
   del luogo, la classe di patologia, la lettera della criticità — come
   sul cartellino di CO118. Se uno è sbagliato, si dice quale.
   ===================================================================== */

import test from 'node:test';
import assert from 'node:assert/strict';

import { leggiSintesi, CRITICITA } from '../assets/js/core/sintesi.js';
import { LUOGHI } from '../assets/js/data/luoghi-evento.js';

test('SC01G è strada, traumatica, giallo', () => {
  const s = leggiSintesi('SC01G');
  assert.equal(s.codice, 'SC01G');
  assert.deepEqual(s.luogo, { codice: 'S', nome: 'Strada' });
  assert.deepEqual(s.classe, { codice: 'C01', nome: 'Traumatica' });
  assert.deepEqual(s.criticita, { codice: 'G', nome: 'Giallo' });
});

test('si legge anche scritto col pollice: minuscole e spazi', () => {
  const s = leggiSintesi(' kc02 r ');
  assert.equal(s.codice, 'KC02R');
  assert.equal(s.luogo.nome, 'Casa');
  assert.equal(s.classe.nome, 'Cardiocircolatoria');
  assert.equal(s.criticita.nome, 'Rosso');
});

test('niente da leggere, niente risposta', () => {
  assert.equal(leggiSintesi(''), null);
  assert.equal(leggiSintesi(undefined), null);
  assert.equal(leggiSintesi('   '), null);
});

test('un pezzo sbagliato si dice quale', () => {
  assert.match(leggiSintesi('XC01G').errore, /«X» non è un luogo/);
  assert.match(leggiSintesi('SC16G').errore, /«C16» non è una classe/);
  assert.match(leggiSintesi('SC01X').errore, /«X» non è una criticità/);
  assert.match(leggiSintesi('SC1G').errore, /tre pezzi/);
});

test('le lettere del luogo sono le sette della scheda ARES', () => {
  assert.deepEqual(Object.keys(LUOGHI), ['K', 'S', 'L', 'Q', 'P', 'Y', 'Z']);
  assert.ok(Object.isFrozen(LUOGHI));
});

test('le criticità sono le quattro del cartellino', () => {
  assert.deepEqual(Object.keys(CRITICITA), ['B', 'V', 'G', 'R']);
});
