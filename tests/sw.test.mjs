/* =====================================================================
   Collaudo del service worker: la copia per quando manca la rete.

   Il guaio che si vuole evitare ha già un nome in CLAUDE.md: «versioni
   mescolate». Un modulo che non sta nella cache arriva solo dalla rete;
   senza rete manca, e la pagina si rompe con un errore di import. Una
   cache che non cambia nome col numero di versione tiene i file vecchi
   accanto ai nuovi. E un foglio che non è collegato alla pagina non lo
   carica nessuno, senza che niente lo dica.
   ===================================================================== */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { VERSIONE } from '../assets/js/versione.js';

const SW = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const PRECACHE = new Set([...SW.matchAll(/'\.\/([^']*)'/g)].map((m) => m[1]));

function fileDi(cartella, estensione) {
  return readdirSync(new URL(`../${cartella}/`, import.meta.url), { recursive: true })
    .filter((f) => f.endsWith(estensione))
    .map((f) => `${cartella}/${f}`);
}

const CODICE = () => [...fileDi('assets/js', '.js'), ...fileDi('assets/css', '.css')];

test('ogni modulo e ogni foglio stanno nella cache', () => {
  const mancanti = CODICE().filter((f) => !PRECACHE.has(f));
  assert.deepEqual(mancanti, [], `fuori dalla cache: ${mancanti.join(', ')}`);
});

test('la cache non elenca file che non esistono più', () => {
  const tutti = new Set(CODICE());
  const fantasmi = [...PRECACHE].filter((f) => /^assets\/(js|css)\//.test(f) && !tutti.has(f));
  assert.deepEqual(fantasmi, [], `in cache ma spariti: ${fantasmi.join(', ')}`);
});

test('la cache porta il numero di versione', () => {
  assert.match(SW, new RegExp(`const CACHE = 'consoletssa-${VERSIONE.replace(/\./g, '\\.')}'`));
});

test('ogni foglio della cartella è collegato alla pagina', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  fileDi('assets/css', '.css').forEach((f) => assert.ok(html.includes(`href="./${f}"`), `${f} non è in index.html`));
});
