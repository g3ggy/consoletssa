/* =====================================================================
   Collaudo del manuale: è un manuale, non un quaderno di appunti.
   Trentasei capitoli con i numeri che il resto del sito usa come
   indirizzi (`cap-13` nelle carte, nel corpo, nel debriefing), e
   nessuna traccia di da dove viene il testo: niente lezioni, niente
   pagine, niente nomi.
   ===================================================================== */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { parseManual } from '../assets/js/core/markdown.js';

const TESTO = readFileSync(new URL('../content/manuale.md', import.meta.url), 'utf8');
const { chapters } = parseManual(TESTO);

test('trentasei capitoli, numerati di fila, divisi in due parti', () => {
  assert.deepEqual(chapters.map((c) => c.n), Array.from({ length: 36 }, (_, i) => i + 1));
  assert.ok(chapters.slice(0, 17).every((c) => c.part === 'Parte 1'));
  assert.ok(chapters.slice(17).every((c) => c.part === 'Parte 2'));
});

test('ogni capitolo ha la sua ancora e una voce nell\'indice', () => {
  chapters.forEach(({ n }) => {
    assert.ok(TESTO.includes(`<a name="${n}"></a>`), `ancora ${n}`);
    assert.match(TESTO, new RegExp(`\\]\\(#${n}\\)`), `indice ${n}`);
  });
});

test('il testo non racconta da dove viene', () => {
  const vietate = [
    /\blezion/i, /\bappunti\b/i, /bolognin/i, /\bpag\.\s*\d/i, /manuale tssa/i,
    /citat[oa] a /i, /aneddot/i, /te la chiedono/i, /registrazion/i,
  ];
  vietate.forEach((re) => assert.doesNotMatch(TESTO, re, String(re)));
});

test('nessuna emoji nel testo: i riquadri parlano a parole', () => {
  assert.doesNotMatch(TESTO, /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u);
});
