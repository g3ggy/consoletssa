/* =====================================================================
   Collaudo delle preferenze: l'unica cosa che la console salva.

   I progressi sono spariti (specifica del rinnovo, decisione 1b): Safari
   cancella i dati di un sito dopo sette giorni senza visite, e un
   avanzamento che si azzera senza avvisare è peggio di nessuno. Restano
   le preferenze — tema, suoni, assetto — che a perderle non costa niente.
   ===================================================================== */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  CHIAVE, CHIAVE_VECCHIA, TEMI, PREFERENZE_INIZIALI,
  normalizza, migraDaVecchie, schemaColore,
} from '../assets/js/core/preferenze.js';

test('due chiavi diverse: la nuova non si confonde con i progressi vecchi', () => {
  assert.notEqual(CHIAVE, CHIAVE_VECCHIA);
  assert.equal(CHIAVE_VECCHIA, 'consoletssa.v1');
});

test('senza niente di salvato si segue il telefono', () => {
  assert.equal(normalizza(null).tema, 'auto');
  assert.equal(schemaColore('auto'), 'light dark');
  assert.deepEqual(normalizza(undefined), PREFERENZE_INIZIALI);
});

test('giorno e notte fissano lo schema dei colori', () => {
  assert.deepEqual([...TEMI], ['auto', 'giorno', 'notte']);
  assert.equal(schemaColore('giorno'), 'light');
  assert.equal(schemaColore('notte'), 'dark');
});

test('un tema sconosciuto non rompe niente: si torna al telefono', () => {
  assert.equal(normalizza({ tema: 'monitor' }).tema, 'auto');
  assert.equal(schemaColore('carta'), 'light dark');
});

test('dai progressi vecchi si salvano i suoni e l\'assetto, il resto si butta', () => {
  const vecchie = {
    theme: 'carta', read: { 'cap-3': 1 }, srs: { c1: { box: 3 } }, runs: [{ id: 'x' }],
    rhythmQuiz: { seen: 4, ok: 3 }, streak: { days: 9 }, lastChapter: 'cap-3',
    audio: { muto: true }, assetto: { equipaggio: 'msb', esame: true },
  };
  const p = migraDaVecchie(vecchie);
  assert.deepEqual(Object.keys(p).sort(), ['assetto', 'audio', 'tema']);
  assert.equal(p.audio.muto, true);
  assert.deepEqual(p.assetto, { equipaggio: 'msb', esame: true });
  /* «monitor» era il tema di partenza di tutti, non una scelta: non si eredita */
  assert.equal(p.tema, 'auto');
});

test('senza progressi vecchi la migrazione dà le preferenze iniziali', () => {
  assert.deepEqual(migraDaVecchie(null), PREFERENZE_INIZIALI);
  assert.deepEqual(migraDaVecchie('stringa'), PREFERENZE_INIZIALI);
});

test('un assetto che non è un oggetto si scarta', () => {
  assert.equal(normalizza({ assetto: 'msb' }).assetto, null);
  assert.equal(normalizza({ audio: 'muto' }).audio.muto, false);
});

test('le preferenze normalizzate non si possono mutare', () => {
  const p = normalizza({ tema: 'notte', audio: { muto: true } });
  assert.ok(Object.isFrozen(p));
  assert.ok(Object.isFrozen(p.audio));
  assert.throws(() => { p.tema = 'giorno'; }, TypeError);
});
