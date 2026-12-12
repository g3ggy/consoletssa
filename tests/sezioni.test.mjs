/* =====================================================================
   Collaudo delle sezioni: Turno, Bordo, Manuale, Esercizi.

   Chi decide quale pagina sta in quale sezione è `core/sezioni.js`, e
   da lì escono la barra, le sottovoci, i titoli della scheda e i
   rimandi dagli indirizzi vecchi. Se una pagina finisce in due sezioni,
   o un rimando punta a una pagina che non c'è, la barra mente — e da un
   telefono non lo si vede finché un collega non resta in una pagina
   bianca.
   ===================================================================== */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';

import {
  SEZIONI, ALIAS, ROTTA_INIZIALE, sezioneDi, risolviAlias, titoloDi, rotteDelleSezioni,
} from '../assets/js/core/sezioni.js';

test('la barra ha quattro voci, in quest\'ordine', () => {
  assert.deepEqual(SEZIONI.map((s) => s.etichetta), ['Turno', 'Bordo', 'Manuale', 'Esercizi']);
});

test('si apre sul turno', () => {
  assert.equal(ROTTA_INIZIALE, 'turno');
  assert.equal(sezioneDi(ROTTA_INIZIALE).chiave, 'turno');
});

test('ogni sezione ha almeno una pagina', () => {
  SEZIONI.forEach((s) => assert.ok(s.voci.length > 0, s.chiave));
});

test('ogni pagina sta in una sezione sola', () => {
  const tutte = rotteDelleSezioni();
  assert.equal(new Set(tutte).size, tutte.length, `doppioni in ${tutte.join(', ')}`);
});

test('gli indirizzi vecchi portano da qualche parte', () => {
  assert.equal(risolviAlias('simulazioni'), 'turno');
  assert.equal(risolviAlias('progressi'), 'turno');
  assert.equal(risolviAlias('studio'), 'studio');
  assert.equal(risolviAlias('bordo'), 'tablet');
  const rotte = rotteDelleSezioni();
  Object.entries(ALIAS).forEach(([da, a]) => {
    assert.ok(rotte.includes(a), `#/${da} rimanda a #/${a}, che non esiste`);
    assert.ok(!rotte.includes(da), `#/${da} è sia una pagina sia un rimando`);
  });
});

test('l\'intervento sta nel turno, gli scenari a domande negli esercizi', () => {
  assert.equal(sezioneDi('intervento').chiave, 'turno');
  assert.equal(sezioneDi('scenari').chiave, 'esercizi');
  assert.equal(sezioneDi('ripasso').chiave, 'esercizi');
  assert.equal(sezioneDi('ritmi').chiave, 'esercizi');
  assert.equal(sezioneDi('corpo').chiave, 'manuale');
  assert.equal(sezioneDi('studio').chiave, 'manuale');
  assert.equal(sezioneDi('monitor').chiave, 'bordo');
  assert.equal(sezioneDi('codici').chiave, 'bordo');
  assert.equal(sezioneDi('tablet').chiave, 'bordo');
  assert.equal(sezioneDi('simulazioni').chiave, 'turno');
});

test('una pagina sconosciuta finisce nel turno, non nel vuoto', () => {
  assert.equal(sezioneDi('non-esiste').chiave, 'turno');
  assert.equal(titoloDi('non-esiste'), 'Console TSSA');
});

test('il titolo della scheda dice dove sei', () => {
  assert.equal(titoloDi('turno'), 'Turno');
  assert.equal(titoloDi('corpo'), 'Corpo · Manuale');
  assert.equal(titoloDi('intervento'), 'Intervento · Turno');
  assert.equal(titoloDi('simulazioni'), 'Turno');
  assert.equal(titoloDi('codici'), 'Codici · Bordo');
});

test('le sezioni non si possono modificare per sbaglio', () => {
  assert.ok(Object.isFrozen(SEZIONI));
  assert.ok(SEZIONI.every((s) => Object.isFrozen(s) && Object.isFrozen(s.voci)));
});

const testo = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const esiste = (p) => existsSync(new URL(`../${p}`, import.meta.url));
const elencoFile = (dir, est) => readdirSync(new URL(`../${dir}`, import.meta.url), { recursive: true })
  .filter((f) => f.endsWith(est)).map((f) => `${dir}/${f}`);

test('ogni pagina delle sezioni ha la sua rotta in main.js', () => {
  const main = testo('assets/js/main.js');
  rotteDelleSezioni().forEach((r) => assert.match(main, new RegExp(`defineRoute\\('${r}'`), `manca la rotta ${r}`));
  assert.match(main, /defineAlias/, 'i rimandi non sono registrati');
});

test('i progressi e la striscia ECG sono spariti davvero', () => {
  assert.ok(!esiste('assets/js/modules/progressi.js'));
  assert.ok(!esiste('assets/js/core/ribbon.js'));
  const codice = elencoFile('assets/js', '.js')
    .filter((f) => !f.endsWith('versione.js'))
    .map(testo).join('\n');
  assert.doesNotMatch(codice,
    /ribbon\.js|progressi\.js|saveRun|gradeCard|dueCards|markRead|touchStreak|recordRhythmAnswer|setTheme/);
});

test('il service worker mette in cache file che esistono, e tutto il codice', () => {
  /* Senza rete la console vive di quello che il service worker ha messo
     da parte. Un file che manca dall'elenco si scopre solo in un
     garage senza campo; uno che non esiste più fa fallire l'installazione
     a metà. */
  const lista = /const PRECACHE = \[([\s\S]*?)\];/.exec(testo('sw.js'))[1];
  const voci = [...lista.matchAll(/'\.\/([^']*)'/g)].map((m) => m[1]).filter(Boolean);
  voci.forEach((v) => assert.ok(esiste(v), `in cache ma non esiste: ${v}`));
  [...elencoFile('assets/js', '.js'), ...elencoFile('assets/css', '.css')]
    .forEach((f) => assert.ok(voci.includes(f), `non va in cache: ${f}`));
});
