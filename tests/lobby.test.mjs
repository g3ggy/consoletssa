/* =====================================================================
   Collaudo della lobby: chi entra nell'estrazione, cosa esce, e come
   l'assetto viaggia nell'indirizzo. Logica pura, gira senza browser.
   ===================================================================== */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  ASSETTO_INIZIALE, normalizzaAssetto, casiAmmessi, estrai,
  assettoInIndirizzo, assettoDaIndirizzo,
} from '../assets/js/core/lobby.js';

const CASI_PROVA = [
  { id: 'a', tipo: 'medico', difficolta: 1 },
  { id: 'b', tipo: 'medico', difficolta: 2 },
  { id: 'c', tipo: 'trauma', difficolta: 2 },
  { id: 'd', tipo: 'medico', difficolta: 3 },
];

const con = (extra) => normalizzaAssetto({ ...ASSETTO_INIZIALE, ...extra });

/* ========================= chi entra nel sorteggio =================== */

test('senza filtri entrano tutti', () => {
  assert.equal(casiAmmessi(CASI_PROVA, ASSETTO_INIZIALE).length, 4);
});

test('il tipo restringe', () => {
  assert.deepEqual(casiAmmessi(CASI_PROVA, con({ tipo: 'trauma' })).map((c) => c.id), ['c']);
});

test('il livello restringe', () => {
  assert.deepEqual(casiAmmessi(CASI_PROVA, con({ livello: 2 })).map((c) => c.id), ['b', 'c']);
});

test('tipo e livello si sommano', () => {
  assert.deepEqual(casiAmmessi(CASI_PROVA, con({ tipo: 'medico', livello: 2 })).map((c) => c.id), ['b']);
});

/* ============================ l'estrazione ========================== */

test('l\'estrazione pesca dentro il filtro, non fuori', () => {
  /* Il sorteggio si inietta: un test che dipende da Math.random non è un
     test, è una scommessa. */
  const scelto = estrai(CASI_PROVA, con({ tipo: 'trauma' }), () => 0);
  assert.equal(scelto.id, 'c');
});

test('l\'ultimo del mazzo si può estrarre', () => {
  /* `() => 0.999…` deve dare l'ultimo, non sforare l'indice. */
  const scelto = estrai(CASI_PROVA, ASSETTO_INIZIALE, () => 0.9999999);
  assert.equal(scelto.id, 'd');
});

test('se il filtro non lascia niente non si ripiega su un caso qualunque', () => {
  /* Chi ha chiesto trauma difficile deve vederselo dire, non ricevere un
     medico base perché «qualcosa bisogna pur dare». */
  assert.equal(estrai(CASI_PROVA, con({ tipo: 'trauma', livello: 3 })), null);
});

/* ======================= l'assetto nell'indirizzo =================== */

test('l\'assetto normale non sporca l\'indirizzo', () => {
  assert.equal(assettoInIndirizzo(ASSETTO_INIZIALE), '');
});

test('andata e ritorno', () => {
  const a = con({ equipaggio: 'msb', esame: true });
  const pezzo = assettoInIndirizzo(a);
  assert.equal(pezzo, 'msb-esame');
  const b = assettoDaIndirizzo(pezzo);
  assert.equal(b.equipaggio, 'msb');
  assert.equal(b.esame, true);
});

test('«msb» da solo continua a valere', () => {
  /* È l'indirizzo nato con la 1.15.0: chi ce l'ha nei preferiti non deve
     ritrovarsi un infermiere a bordo. */
  const a = assettoDaIndirizzo('msb');
  assert.equal(a.equipaggio, 'msb');
  assert.equal(a.esame, false);
});

test('un\'etichetta che non conosciamo si ignora', () => {
  const a = assettoDaIndirizzo('msb-pinco-esame');
  assert.equal(a.equipaggio, 'msb');
  assert.equal(a.esame, true);
});

test('indirizzo vuoto vuol dire assetto normale', () => {
  assert.deepEqual(assettoDaIndirizzo(''), { equipaggio: 'msa', esame: false });
  assert.deepEqual(assettoDaIndirizzo(undefined), { equipaggio: 'msa', esame: false });
});

/* ========================= l'assetto salvato ======================== */

test('quello che rileggi da localStorage si ripulisce', () => {
  /* Uno stato salvato da una versione vecchia può non avere le chiavi
     nuove, o averne di sconosciute: si riparte sempre dai valori buoni. */
  const a = normalizzaAssetto({ equipaggio: 'msb', pinco: 1 });
  assert.deepEqual(a, { equipaggio: 'msb', tipo: 'tutti', livello: 0, esame: false });
  assert.deepEqual(normalizzaAssetto(null), ASSETTO_INIZIALE);
  assert.deepEqual(normalizzaAssetto({ tipo: 'pinco' }), ASSETTO_INIZIALE);
});
