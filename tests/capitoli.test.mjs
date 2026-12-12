/* =====================================================================
   Collaudo dell'indice del manuale: le parti col loro nome, il filtro,
   il capitolo prima e dopo, e il rimando dalle missioni.

   L'ultimo test è quello che ripaga: il debriefing manda a rileggere i
   capitoli che il caso dichiara, e il manuale rimanda indietro alla
   missione. Se un caso cita un capitolo che non c'è, il rimando è un
   link morto in tutte e due le direzioni.
   ===================================================================== */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { parseManual } from '../assets/js/core/markdown.js';
import { filtraCapitoli, perParte, dintorni, missioniDelCapitolo } from '../assets/js/core/capitoli.js';
import { CASI } from '../assets/js/data/casi.js';

const { chapters } = parseManual(readFileSync(new URL('../content/manuale.md', import.meta.url), 'utf8'));

test('le parti hanno il loro nome, e il nome non finisce dentro un capitolo', () => {
  assert.equal(chapters[0].parteTitolo, 'Approccio al paziente');
  assert.equal(chapters[17].parteTitolo, 'Valutazione, segni d\'allarme e scenari operativi');
  assert.doesNotMatch(chapters[16].markdown, /Valutazione, segni d'allarme/);
});

test('un capitolo non finisce col separatore o con l\'ancora del successivo', () => {
  chapters.forEach((c) => {
    assert.doesNotMatch(c.markdown, /(---|<a name="\d+"><\/a>)\s*$/, `capitolo ${c.n}`);
  });
});

test('l\'indice si divide in due parti, nell\'ordine del manuale', () => {
  const parti = perParte(chapters);
  assert.deepEqual(parti.map((p) => p.parte), ['Parte 1', 'Parte 2']);
  assert.equal(parti[0].capitoli.length, 17);
  assert.equal(parti[1].capitoli[0].n, 18);
  assert.equal(parti[1].titolo, 'Valutazione, segni d\'allarme e scenari operativi');
});

test('il filtro cerca nel titolo e nel testo, senza badare a maiuscole e accenti', () => {
  assert.equal(filtraCapitoli(chapters, '').length, 36);
  assert.equal(filtraCapitoli(chapters, '   ').length, 36);
  assert.ok(filtraCapitoli(chapters, 'RAGGUAGLIO').some((c) => c.n === 30));
  assert.ok(filtraCapitoli(chapters, 'perche').length > 0);
  assert.deepEqual(filtraCapitoli(chapters, 'zzzzqx'), []);
});

test('dal capitolo si va a quello prima e a quello dopo', () => {
  const d = dintorni(chapters, 'cap-8');
  assert.equal(d.prima.n, 7);
  assert.equal(d.dopo.n, 9);
  assert.equal(d.posizione, 8);
  assert.equal(d.totale, 36);
  assert.equal(dintorni(chapters, 'cap-1').prima, null);
  assert.equal(dintorni(chapters, 'cap-36').dopo, null);
  assert.equal(dintorni(chapters, 'cap-99'), null);
});

test('ogni capitolo che una missione cita esiste, e lo rimanda alla missione', () => {
  const slugs = new Set(chapters.map((c) => c.slug));
  CASI.forEach((caso) => (caso.capitoli || []).forEach((s) => {
    assert.ok(slugs.has(s), `${caso.id} cita ${s}, che nel manuale non c'è`);
    assert.ok(missioniDelCapitolo(s, CASI).includes(caso), `${s} non rimanda a ${caso.id}`);
  }));
  assert.ok(missioniDelCapitolo('cap-27', CASI).some((c) => c.id === 'shock-v3'));
  assert.deepEqual(missioniDelCapitolo('cap-1', CASI), []);
});

test('i rimandi fra capitoli portano a una pagina che esiste', async () => {
  const { renderMarkdown } = await import('../assets/js/core/markdown.js');
  const slug = new Set(chapters.map((c) => c.slug));
  chapters.forEach((c) => {
    const html = renderMarkdown(c.markdown);
    // `#10` nudo sarebbe un nome di pagina per il router a hash, non un capitolo
    assert.doesNotMatch(html, /href="#\d+"/, `capitolo ${c.n}`);
    for (const [, s] of html.matchAll(/href="#\/studio\/([^"]+)"/g)) {
      assert.ok(slug.has(s), `capitolo ${c.n} rimanda a ${s}, che non esiste`);
    }
  });
});

test('con alza i titoli salgono di rango, senza uscire da h2-h6', async () => {
  const { renderMarkdown } = await import('../assets/js/core/markdown.js');
  const html = renderMarkdown('### a\n\n#### b\n\n# c', { alza: 1 });
  assert.match(html, /<h2 id="a">/);
  assert.match(html, /<h3 id="b">/);
  assert.match(html, /<h2 id="c">/);
});
