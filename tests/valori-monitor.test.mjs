/* =====================================================================
   Collaudo di valori-monitor.js: cosa scrive lo schermo del monitor.

   Lo stesso numero finisce in due posti — il LIFEPAK e la striscia in
   testa all'intervento sul telefono — e i due non devono mai dire cose
   diverse. Qui si controlla l'unico posto dove quel numero si decide.
   ===================================================================== */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  leggiMonitor, statoPaziente, fuoriLimiti, lunghezzaValore, TRATTINI,
} from '../assets/js/core/valori-monitor.js';

test('senza niente da leggere lo schermo mostra i trattini, spenti', () => {
  const m = leggiMonitor();
  ['hr', 'spo2', 'nibp'].forEach((k) => {
    assert.equal(m[k].testo, TRATTINI, k);
    assert.equal(m[k].spento, true, k);
    assert.equal(m[k].allarmato, false, k);
  });
  assert.equal(m.nibp.extra, '');
  assert.equal(m.nibp.media, null);
});

test('col cavo collegato un valore nei limiti è acceso e quieto', () => {
  const m = leggiMonitor({ hr: 88, spo2: 97 }, { collegato: true, saturimetro: true });
  assert.deepEqual([m.hr.testo, m.hr.spento, m.hr.allarmato], ['88', false, false]);
  assert.deepEqual([m.spo2.testo, m.spo2.spento, m.spo2.allarmato], ['97', false, false]);
});

test('un valore senza il suo cavo resta spento e non allarma', () => {
  /* La saturazione col saturimetro tolto: il numero vecchio si vede, in
     grigio, ma non fa suonare niente. */
  const m = leggiMonitor({ spo2: 82 }, { collegato: true, saturimetro: false });
  assert.equal(m.spo2.testo, '82');
  assert.equal(m.spo2.spento, true);
  assert.equal(m.spo2.allarmato, false);
});

test('fuori dai limiti di serie allarma, sul limite no', () => {
  const cavi = { collegato: true, saturimetro: true };
  assert.equal(leggiMonitor({ hr: 151 }, cavi).hr.allarmato, true);
  assert.equal(leggiMonitor({ hr: 150 }, cavi).hr.allarmato, false);
  assert.equal(leggiMonitor({ hr: 49 }, cavi).hr.allarmato, true);
  assert.equal(leggiMonitor({ spo2: 89 }, cavi).spo2.allarmato, true);
  assert.equal(leggiMonitor({ spo2: 90 }, cavi).spo2.allarmato, false);
});

test('una parola non allarma e cambia corpo', () => {
  const cavi = { collegato: true };
  assert.equal(fuoriLimiti('hr', 'assente'), false);
  assert.equal(leggiMonitor({ hr: 'gasping' }, cavi).hr.lungo, '1');
  assert.equal(leggiMonitor({ hr: 'non rilevabile' }, cavi).hr.lungo, '2');
  assert.equal(lunghezzaValore('128/78'), '0');
});

test('la pressione si spezza in massima, minima e media', () => {
  const m = leggiMonitor({ pa: '92/56', paOra: '2m fa' });
  assert.equal(m.nibp.testo, '92');
  assert.equal(m.nibp.minima, '56');
  assert.equal(m.nibp.media, 68);
  assert.equal(m.nibp.extra, '56   (68)');
  assert.equal(m.nibp.ora, '2m fa');
  assert.equal(m.nibp.spento, false);
  assert.equal(m.nibp.allarmato, false);
  assert.equal(leggiMonitor({ pa: '85/50' }).nibp.allarmato, true);
});

test('la pressione non misurata è spenta anche a monitor collegato', () => {
  const m = leggiMonitor({ hr: 80 }, { collegato: true });
  assert.equal(m.nibp.testo, TRATTINI);
  assert.equal(m.nibp.spento, true);
  assert.equal(m.nibp.minima, '');
});

test('quello che lo schermo ha scritto non si cambia da fuori', () => {
  const m = leggiMonitor({ hr: 80 }, { collegato: true });
  assert.ok(Object.isFrozen(m));
  assert.ok(Object.isFrozen(m.hr) && Object.isFrozen(m.spo2) && Object.isFrozen(m.nibp));
});

test('lo stato del paziente come lo dice il piede del monitor', () => {
  assert.deepEqual(statoPaziente({ esito: 'morto', tag: ['arresto'], coscienza: 'U' }),
    { testo: 'deceduto', critico: true });
  assert.deepEqual(statoPaziente({ esito: 'in-corso', tag: ['monitor', 'arresto'], coscienza: 'U' }),
    { testo: 'in arresto', critico: true });
  assert.deepEqual(statoPaziente({ esito: 'in-corso', tag: [], coscienza: 'V' }),
    { testo: 'coscienza V', critico: false });
});
