# Fase 2 del rinnovo: i moduli con la faccia nuova — piano di implementazione

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Portare ogni modulo sulla faccia approvata nella fase 1 e riscriverne le parole per il volontario; riempire Bordo con gli strumenti veri (tablet e cartellino con la guida alla lettura, LIFEPAK da toccare, foglio dei codici con la ricerca) ed Esercizi col riconoscimento dei ritmi; uscire come **2.0.0** insieme alla fase 1.

**Architecture:** La logica nuova sta in moduli puri e collaudati: `core/capitoli.js` (indice del manuale e rimandi alle missioni), `core/ricerca-codici.js` (cercare sul foglio dei codici), `core/sintesi.js` (leggere il giudizio di sintesi), `core/quiz-ritmi.js` (il giro del riconoscimento). Le pagine nuove sono `modules/codici.js`, `modules/tablet.js`, `modules/ritmi.js`; `modules/monitor.js` diventa il LIFEPAK da toccare e cede toni ed ECG a `modules/monitor-schede.js`. `modules.css` si smonta in un foglio per sezione — `manuale.css`, `bordo.css`, `esercizi.css`, `debriefing.css`, `turno.css` — e sparisce; gli scostamenti per il telefono stanno nel foglio del modulo, `mobile.css` tiene solo le regole del tocco. Alla fine `--mono` e `--disp` escono dai token e il test della faccia vale per tutti i fogli.

**Tech Stack:** ES modules nativi, nessun bundler, nessuna dipendenza. Test con `node --test` (logica pura e controlli testuali su CSS e HTML). Verifica nel browser con Chrome senza interfaccia pilotato via DevTools Protocol (script nello scratchpad, fuori dal repository).

**Specifica:** `docs/superpowers/specs/2026-12-12-rinnovo-design.md` — decisioni 1 (Bordo, Manuale, Esercizi), 2, 3, 4, 5 (solo il giudizio di sintesi: ALLERTAMENTI, MISSIONI e MOVIMENTAZIONI arrivano col turno, fase 4); «In che ordine», punto 2. Guide di Modern Web Guidance consultate: `forms` (la ricerca dentro `<search>`, etichetta visibile, niente correzione automatica, `enterkeyhint`), `tabs` e `scrollability-affordance-hints` (la fila dei filtri che scorre di lato con la dissolvenza ai bordi), `defer-rendering-heavy-content` (scartata: duecentotrenta righe non la giustificano), `dialog` (il cartellino a schermo pieno).

---

## Come si lavora qui

```bash
python3 servi.py                     # http://127.0.0.1:8925/ — NON python3 -m http.server
node --test tests/*.test.mjs         # tutta la suite — atteso all'inizio: 431 pass
node --test tests/sintesi.test.mjs   # un file solo
```

- **Niente commit.** Regola globale: si committa solo su richiesta dell'autore. Ogni task finisce con la suite verde, non con un commit.
- **Il numero sale a 2.0.0 nel Task 17**, ma pubblicare (commit e push) lo decide l'autore alla fine.
- **Ogni pagina nuova porta con sé la sua rotta, la sua voce in `core/sezioni.js`, il suo foglio in `index.html` e i suoi file in `sw.js`.** Il Task 1 mette un collaudo che fallisce se un file JS o CSS non sta nella cache del service worker o un foglio non è collegato alla pagina: se si dimentica un passo, la suite lo dice.
- **`modules.css` si smonta un blocco alla volta.** I blocchi si riconoscono dai commenti di testata (`/* === 1. STUDIO === */` e così via). «Togli il blocco X» vuol dire: dalla riga del commento X fino alla riga prima del commento successivo indicato.
- Ogni commento nel codice spiega **perché**, in italiano. Nomi in italiano. Le scritte sullo schermo sono frasi normali, con la maiuscola all'inizio: niente maiuscoletto, niente gergo da sviluppatore («banco», «motore», «didattico»).
- **Le regole del porting dei fogli** (valgono in ogni task che sposta CSS): si copia la regola com'è, tranne quattro cose — via `font-family: var(--mono)` e `var(--disp)`; via `text-transform: uppercase` e la `letter-spacing` che lo accompagnava; le etichette da 9-10 px diventano `var(--fs-xs)` o `var(--fs-sm)`; i riquadri col filetto colorato a sinistra diventano riquadri pieni (fondo `*-soft`, niente `border-left`). Nei task il CSS finale è scritto per intero: in caso di dubbio vale quello.

## Mappa dei file

| File | Cosa | Stato |
|---|---|---|
| `tests/sw.test.mjs` | la cache del service worker e i fogli collegati | nuovo |
| `assets/js/core/capitoli.js` | filtrare l'indice, le parti, il capitolo prima e dopo, le missioni che lo mettono alla prova. Puro | nuovo |
| `assets/js/core/ricerca-codici.js` | cercare sul foglio dei codici per parola o per cifre. Puro | nuovo |
| `assets/js/core/sintesi.js` | leggere il giudizio di sintesi (SC01G). Puro | nuovo |
| `assets/js/core/quiz-ritmi.js` | il ritmo dopo, il conto della visita. Puro | nuovo |
| `assets/js/data/luoghi-evento.js` | le sette lettere del luogo della scheda ARES | nuovo |
| `assets/js/data/guida-cartellino.js` | il cartellino d'esempio e cosa vuol dire ogni riga | nuovo |
| `assets/js/modules/codici.js` | Bordo › Codici | nuovo |
| `assets/js/modules/tablet.js` | Bordo › Tablet | nuovo |
| `assets/js/modules/ritmi.js` | Esercizi › Ritmi | nuovo |
| `assets/js/modules/monitor-schede.js` | i toni e l'ECG a 12, sotto il LIFEPAK | nuovo |
| `assets/js/modules/studio.js`, `monitor.js` | il manuale a due pagine; il LIFEPAK da toccare | riscritti |
| `assets/js/core/cartellino.js` | il cartellino col giudizio di sintesi in tre caselle; il `<dialog>` | riscritto |
| `assets/js/core/markdown.js` | `parseManual` legge il nome delle parti | modificato |
| `assets/js/core/ui.js`, `core/lifepak.js`, `core/sezioni.js`, `main.js` | `campoCerca`, due icone; `scollegaSpo2`; le voci nuove; rotte e ricerca nei codici | modificati |
| `assets/js/data/cartellini.js`, `data/carte.js` | luogo e classe in codice; etichette dei gruppi | modificati |
| `assets/js/modules/corpo.js`, `ripasso.js`, `scenari.js`, `debriefing.js`, `simulazioni.js`, `intervento-palette.js` | la faccia e le parole | modificati |
| `assets/css/manuale.css`, `bordo.css`, `esercizi.css`, `debriefing.css`, `turno.css` | un foglio per sezione | nuovi |
| `assets/css/modules.css` | — | **cancellato** |
| `assets/css/app.css`, `base.css`, `tokens.css`, `lifepak.css`, `intervento.css`, `mobile.css` | mattoncini nuovi; via i nomi vecchi dei caratteri; faccia nell'intervento; il tocco | modificati |
| `index.html`, `sw.js`, `assets/js/versione.js` | fogli nuovi, cache, 2.0.0 | modificati |
| `tests/capitoli.test.mjs`, `ricerca-codici.test.mjs`, `sintesi.test.mjs`, `quiz-ritmi.test.mjs` | — | nuovi |
| `tests/faccia.test.mjs`, `stili.test.mjs`, `sezioni.test.mjs`, `cartellini.test.mjs` | tutti i fogli; bordo.css; le voci nuove; il giudizio di sintesi | modificati |
| `CLAUDE.md` | struttura, trappole, stato | modificato |

---

### Task 1: I collaudi guardano tutti i fogli e tutta la cache

Da qui in avanti i fogli nascono e spariscono: i test che li leggono da un elenco scritto a mano si romperebbero a ogni task. E un modulo nuovo che manca dalla cache del service worker, senza rete, rompe la pagina.

**Files:**
- Create: `tests/sw.test.mjs`
- Modify: `tests/faccia.test.mjs`, `tests/stili.test.mjs`, `sw.js` (solo se il test nuovo trova buchi)

- [ ] **Step 1: Scrivere `tests/sw.test.mjs`**

```js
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
```

- [ ] **Step 2: Farlo girare**

Run: `node --test tests/sw.test.mjs`
Expected: PASS su tutti e quattro. Se «ogni modulo e ogni foglio stanno nella cache» fallisce, aggiungere a `PRECACHE` in `sw.js` i percorsi che elenca (stessa forma: `'./assets/js/…',`, in ordine alfabetico dentro il loro gruppo) e rifarlo girare finché passa.

- [ ] **Step 3: `tests/faccia.test.mjs` legge la cartella**

Sostituire la riga di import e la riga di `FOGLI`:

```js
import { readFileSync } from 'node:fs';
```
diventa
```js
import { readFileSync, readdirSync } from 'node:fs';
```
e
```js
const FOGLI = ['tokens.css', 'base.css', 'app.css', 'modules.css', 'lifepak.css', 'intervento.css', 'mobile.css'];
```
diventa
```js
/* Tutti i fogli della cartella, non un elenco scritto a mano: uno
   nuovo entra nei controlli da solo, uno cancellato ne esce. */
const FOGLI = readdirSync(new URL('../assets/css/', import.meta.url))
  .filter((f) => f.endsWith('.css')).sort();
```

- [ ] **Step 4: `tests/stili.test.mjs` fa lo stesso per i canvas**

Sostituire l'import:
```js
import { readFileSync } from 'node:fs';
```
con
```js
import { readFileSync, readdirSync } from 'node:fs';
```
aggiungere sotto la riga `const css = (nome) => …`:
```js
const FOGLI = readdirSync(new URL('../assets/css/', import.meta.url))
  .filter((f) => f.endsWith('.css')).sort();
```
e nel test «nessun canvas prende l'altezza in percentuale» sostituire
```js
  ['lifepak.css', 'app.css', 'intervento.css', 'modules.css', 'mobile.css'].forEach((nome) => {
```
con
```js
  FOGLI.forEach((nome) => {
```

- [ ] **Step 5: Suite**

Run: `node --test tests/*.test.mjs`
Expected: PASS — 435 test, 0 fail.

---

### Task 2: I mattoncini nuovi

Le pagine di questa fase usano cinque pezzi comuni: il titolo della pagina in `h1`, il titolo di una scheda, la casella di ricerca, le scelte a più voci (radio a griglia) e la riga dei rimandi. Stanno in `app.css` e `ui.js`, così ogni modulo li prende invece di rifarli.

**Files:**
- Modify: `assets/css/app.css`, `assets/css/base.css`, `assets/css/mobile.css`, `assets/js/core/ui.js`

- [ ] **Step 1: `app.css` — il titolo della pagina può essere un `h1`**

Sostituire
```css
.view-head h2 { font-size: var(--fs-2xl); letter-spacing: -.01em; margin-bottom: var(--sp-2); }
```
con
```css
/* Le pagine riscritte nella fase 2 hanno il titolo in h1, quelle che
   aspettano la fase 3 (l'intervento) ancora in h2: valgono tutti e due. */
.view-head :is(h1, h2) { font-size: var(--fs-2xl); letter-spacing: -.01em; margin-bottom: var(--sp-2); }
```

- [ ] **Step 2: `app.css` — i mattoncini**

Subito prima del blocco `/* ------------------------------ toast ------------------------------ */` aggiungere:

```css
/* ---------------------------- le schede ---------------------------- */
/* Il titolo di una scheda è una frase, non un'etichetta: prima era un
   `.lbl` in maiuscoletto, adesso è un h2 della taglia del testo forte. */
.card-titolo { font-size: var(--fs-md); font-weight: 650; line-height: 1.3; margin: 0 0 var(--sp-3); }
.scheda-testa { display: flex; align-items: center; gap: var(--sp-3); margin-bottom: var(--sp-3); }
.scheda-testa .card-titolo { flex: 1; margin: 0; }

/* i rimandi in fondo a una scheda: capitoli, missioni */
.links-out { display: flex; gap: var(--sp-2); flex-wrap: wrap; margin-top: var(--sp-4); }

/* ------------------------- campo di ricerca ------------------------ */
/* Dentro <search>, con l'etichetta in vista (guida forms): la lente è
   un disegno, il nome del campo lo dice l'etichetta. */
.cerca { display: grid; gap: 6px; }
.cerca label { font-size: var(--fs-sm); font-weight: 600; color: var(--ink-2); }
.cerca-campo {
  display: flex; align-items: center; gap: 10px;
  min-height: 48px; padding: 0 14px;
  background: var(--surface); border: 1px solid var(--line-forte); border-radius: 12px;
}
.cerca-campo:focus-within { outline: 2px solid var(--blue); outline-offset: 1px; }
.cerca-campo svg { width: 20px; height: 20px; flex: none; color: var(--ink-3); stroke-width: 2; }
.cerca-campo input {
  flex: 1; min-width: 0; border: 0; outline: none; background: transparent;
  color: var(--ink); font: inherit; font-size: var(--fs-md);
}
.cerca-campo input::placeholder { color: var(--ink-3); }

/* ------------------------- scelte a più voci ----------------------- */
/* Quando le voci sono troppe per un selettore a segmenti — gli otto
   ritmi, i quadri dell'ECG, i respiri — una griglia di radio: la
   tastiera e il lettore di schermo vengono gratis. La voce scelta ha
   fondo e bordo, non solo un colore. */
.scelte { display: grid; grid-template-columns: repeat(auto-fill, minmax(7.5em, 1fr)); gap: 6px; }
.scelte label {
  position: relative; display: flex; align-items: center; justify-content: center;
  min-height: 40px; padding: 6px 10px; text-align: center;
  background: var(--surface); border: 1px solid var(--line-forte); border-radius: var(--r-md);
  color: var(--ink-2); font-size: var(--fs-sm); font-weight: 600; cursor: pointer;
}
.scelte label:has(:checked) { background: var(--ink); border-color: var(--ink); color: var(--bg); }
.scelte input { position: absolute; opacity: 0; width: 1px; height: 1px; margin: 0; }
.scelte label:has(:focus-visible) { outline: 2px solid var(--blue); outline-offset: 2px; }
```

- [ ] **Step 3: `base.css` — i `fieldset` senza cornice**

Dopo la riga `img { max-width: 100%; height: auto; }` aggiungere:

```css
/* I gruppi di radio stanno in un fieldset per il lettore di schermo,
   non per il disegno: niente cornice né rientro. */
fieldset { border: 0; margin: 0; padding: 0; min-width: 0; }
legend { padding: 0; }
```

- [ ] **Step 4: `mobile.css` — le scelte nuove a 44 punti**

Dentro `@media (pointer: coarse)` sostituire
```css
  .segmentato label, .sottonav a { min-height: 44px; }
```
con
```css
  .segmentato label, .sottonav a, .scelte label, .cod-filtro { min-height: 44px; }
```

- [ ] **Step 5: `ui.js` — due icone e la casella di ricerca**

In `PATHS`, dopo la riga `prev: …`, aggiungere:
```js
  indietro: '<path d="M15 6l-6 6 6 6"/>',
  avanti: '<path d="M9 6l6 6-6 6"/>',
```

Subito prima del blocco `/* ---------------------------- notifiche ----------------------------- */` aggiungere:

```js
/* --------------------------- campo di ricerca ----------------------- */
/**
 * Una casella di ricerca con l'etichetta in vista, dentro <search>
 * (guida forms di Modern Web Guidance). Niente correzione automatica:
 * si cercano nomi e codici, non frasi. Invio chiude la tastiera, e
 * aspetta che chi scrive con un metodo di composizione abbia finito.
 *
 * @param {{ id: string, etichetta: string, segnaposto?: string,
 *           valore?: string, oninput: (testo: string) => void }} opzioni
 */
export function campoCerca({ id, etichetta, segnaposto = '', valore = '', oninput }) {
  const input = el('input', {
    id, type: 'search', value: valore, placeholder: segnaposto,
    autocomplete: 'off', autocorrect: 'off', autocapitalize: 'none', spellcheck: 'false',
    enterkeyhint: 'search',
    oninput: (e) => oninput(e.target.value),
    onkeydown: (e) => { if (e.key === 'Enter' && !e.isComposing) e.target.blur(); },
  });
  return el('search.cerca', {}, [
    el('label', { for: id, text: etichetta }),
    el('div.cerca-campo', {}, [icon('search'), input]),
  ]);
}
```

- [ ] **Step 6: Suite**

Run: `node --test tests/*.test.mjs`
Expected: PASS — 435 test, 0 fail.

---

### Task 3: Il manuale sa le sue parti

`parseManual` mette il nome descrittivo della seconda parte («Valutazione, segni d'allarme e scenari operativi») in coda al capitolo 17, dove si vede come un titolo enorme fuori posto; e ogni capitolo finisce col separatore e l'ancora del capitolo dopo. L'indice nuovo ha bisogno del nome delle parti, e di quattro funzioni pure.

**Files:**
- Modify: `assets/js/core/markdown.js` (`parseManual`)
- Create: `assets/js/core/capitoli.js`
- Test: `tests/capitoli.test.mjs`

- [ ] **Step 1: Scrivere il test che fallisce**

`tests/capitoli.test.mjs`:

```js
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
```

- [ ] **Step 2: Farlo fallire**

Run: `node --test tests/capitoli.test.mjs`
Expected: FAIL — `Cannot find module '…/core/capitoli.js'`.

- [ ] **Step 3: `parseManual` legge il nome delle parti**

In `assets/js/core/markdown.js` sostituire l'intera funzione `parseManual` (dal commento `/* ===… Struttura del manuale …` escluso, cioè da `export function parseManual(src) {` alla sua graffa di chiusura) con:

```js
export function parseManual(src) {
  const lines = String(src).replace(/\r\n?/g, '\n').split('\n');
  const chapters = [];
  let part = 'Introduzione';
  let parteTitolo = '';
  let titoloInArrivo = false;
  let current = null;
  const intro = [];

  const push = () => {
    if (current) {
      current.markdown = senzaCoda(current.buf.join('\n'));
      delete current.buf;
      chapters.push(current);
    }
  };

  for (const line of lines) {
    const partMatch = line.match(/^#\s+PARTE\s+(\d+)\s*$/i);
    if (partMatch) {
      part = `Parte ${partMatch[1]}`;
      parteTitolo = '';
      titoloInArrivo = true;
      continue;
    }
    /* Il nome della parte sta sulla riga `# …` subito sotto `# PARTE n`.
       Prima finiva in coda al capitolo precedente: il 17 si chiudeva con
       un titolo enorme che era della parte dopo. */
    if (titoloInArrivo && /^#\s+/.test(line)) {
      parteTitolo = line.replace(/^#\s+/, '').trim();
      titoloInArrivo = false;
      continue;
    }
    if (line.trim()) titoloInArrivo = false;

    const chapMatch = line.match(/^##\s+(\d+)\.\s+(.*)$/);
    if (chapMatch) {
      push();
      current = {
        n: Number(chapMatch[1]),
        title: chapMatch[2].trim(),
        slug: `cap-${chapMatch[1]}`,
        part,
        parteTitolo,
        buf: [],
      };
      continue;
    }

    // titolo del manuale, prima del primo capitolo
    if (/^#\s+/.test(line) && current === null) { intro.push(line); continue; }

    if (current) current.buf.push(line);
    else intro.push(line);
  }
  push();

  // testo semplice per la ricerca
  chapters.forEach((c) => {
    c.plain = fold(c.markdown.replace(/[#*`>|_-]/g, ' ').replace(/\s+/g, ' '));
  });

  return { chapters, intro: intro.join('\n') };
}

/* In fondo a ogni capitolo il file ha il separatore e l'ancora del
   capitolo dopo: servono a chi legge il .md, non alla pagina, dove
   lascerebbero una riga orizzontale appesa sotto l'ultimo paragrafo. */
function senzaCoda(testo) {
  const righe = testo.split('\n');
  while (righe.length && /^\s*(---|<a name="[^"]*"><\/a>)?\s*$/.test(righe[righe.length - 1])) righe.pop();
  return righe.join('\n').trim();
}
```

- [ ] **Step 4: Scrivere `assets/js/core/capitoli.js`**

```js
/* =====================================================================
   capitoli.js — l'indice del manuale: filtrarlo, dividerlo in parti,
   sapere cosa viene prima e dopo, e quali missioni mettono alla prova
   un capitolo. Puro: riceve i capitoli già letti da markdown.js.
   ===================================================================== */

import { fold } from './dom.js';

/** I capitoli che parlano di qualcosa: nel titolo o nel testo. */
export function filtraCapitoli(capitoli, testo) {
  const t = fold(testo || '').trim();
  if (!t) return capitoli;
  return capitoli.filter((c) => fold(c.title).includes(t) || c.plain.includes(t));
}

/** Le parti nell'ordine del manuale, ognuna coi suoi capitoli. */
export function perParte(capitoli) {
  return capitoli.reduce((parti, c) => {
    const ultima = parti[parti.length - 1];
    if (ultima && ultima.parte === c.part) {
      return [...parti.slice(0, -1), { ...ultima, capitoli: [...ultima.capitoli, c] }];
    }
    return [...parti, { parte: c.part, titolo: c.parteTitolo || '', capitoli: [c] }];
  }, []);
}

/** Dove sei: il capitolo prima, quello dopo, e a che punto del manuale. */
export function dintorni(capitoli, slug) {
  const i = capitoli.findIndex((c) => c.slug === slug);
  if (i < 0) return null;
  return {
    prima: capitoli[i - 1] || null,
    dopo: capitoli[i + 1] || null,
    posizione: i + 1,
    totale: capitoli.length,
  };
}

/** Le missioni che mettono alla prova un capitolo: sono quelle che, nel
    debriefing, mandano a rileggerlo. Il rimando va nei due sensi. */
export function missioniDelCapitolo(slug, casi) {
  return casi.filter((c) => (c.capitoli || []).includes(slug));
}
```

- [ ] **Step 5: La cache**

`sw.js`: dopo `'./assets/js/core/bombola.js',` aggiungere `'./assets/js/core/capitoli.js',`.

- [ ] **Step 6: Suite**

Run: `node --test tests/*.test.mjs`
Expected: PASS — 441 test, 0 fail (`manuale.test.mjs` compreso: le ancore si controllano sul testo grezzo, non sui capitoli).

---

### Task 4: La pagina del manuale

Sul telefono il manuale diventa due pagine come in un libro: l'indice (`#/studio`) e il capitolo (`#/studio/cap-8`) con «‹ Indice» in testa e il capitolo prima e dopo in fondo. Su schermo largo l'indice sta di fianco. In fondo al capitolo, se una missione lo mette alla prova, c'è il rimando (decisione 1, «Manuale»). Il disegno è quello del prototipo approvato (schermata «Studia»).

**Files:**
- Rewrite: `assets/js/modules/studio.js`
- Create: `assets/css/manuale.css`
- Modify: `assets/css/modules.css` (via il blocco 1), `index.html`, `sw.js`

- [ ] **Step 1: Riscrivere `assets/js/modules/studio.js`**

```js
/* =====================================================================
   studio.js — il manuale: l'indice e il capitolo.

   Sul telefono sono due pagine, come in un libro: l'indice, e il
   capitolo con «‹ Indice» in testa e i capitoli vicini in fondo. Su uno
   schermo largo l'indice resta di fianco. Se una missione mette alla
   prova il capitolo, in fondo c'è il rimando: è la strada inversa di
   quella del debriefing, che manda a rileggere.

   Niente «segna come letto» (specifica del rinnovo, decisione 1b): il
   capitolo aperto per ultimo si ricorda finché la pagina resta aperta.
   ===================================================================== */

import { el, mount } from '../core/dom.js';
import { icon, campoCerca } from '../core/ui.js';
import { loadManual } from '../core/manual.js';
import { renderMarkdown } from '../core/markdown.js';
import { filtraCapitoli, perParte, dintorni, missioniDelCapitolo } from '../core/capitoli.js';
import { CASI } from '../data/casi.js';

let ultimoCapitolo = null;
let filtro = '';

const nomeParte = (p) => (p.titolo ? `${p.parte} · ${p.titolo}` : p.parte);

/* ------------------------------ indice ------------------------------ */
function elencoCapitoli(capitoli, corrente = null) {
  if (!capitoli.length) {
    return el('p.man-vuoto', { text: 'Nessun capitolo parla di questo. Prova con un\'altra parola.' });
  }
  return el('div.man-parti', {}, perParte(capitoli).map((p) => el('section.man-parte', {}, [
    el('h2', { text: nomeParte(p) }),
    el('ol.man-capitoli', {}, p.capitoli.map((c) => el('li', {}, [
      el('a', { href: `#/studio/${c.slug}`, 'aria-current': c.slug === corrente ? 'page' : null }, [
        el('span.n', { text: String(c.n) }),
        el('span', { text: c.title }),
      ]),
    ]))),
  ])));
}

function vistaIndice(manuale) {
  const elenco = el('div.man-elenco', {}, [elencoCapitoli(filtraCapitoli(manuale.chapters, filtro))]);
  const ripresa = ultimoCapitolo && manuale.chapters.find((c) => c.slug === ultimoCapitolo);

  return el('div.view.man-indice', {}, [
    el('div.view-head', {}, [
      el('h1', { text: 'Manuale' }),
      el('p', { text: `${manuale.chapters.length} capitoli, dall'approccio al paziente al ragguaglio in Pronto Soccorso. Si leggono in ordine, o si cerca quello che serve.` }),
    ]),
    ripresa ? el('a.man-riprendi', { href: `#/studio/${ripresa.slug}` }, [
      el('span', { text: 'Riprendi da dove eri' }),
      el('b', { text: `${ripresa.n}. ${ripresa.title}` }),
    ]) : null,
    campoCerca({
      id: 'man-cerca',
      etichetta: 'Cerca nei capitoli',
      segnaposto: 'ragguaglio, shock, AVPU…',
      valore: filtro,
      oninput: (t) => {
        filtro = t;
        mount(elenco, elencoCapitoli(filtraCapitoli(manuale.chapters, t)));
      },
    }),
    elenco,
  ]);
}

/* ----------------------------- capitolo ----------------------------- */
function provaSulCampo(capitolo) {
  const missioni = missioniDelCapitolo(capitolo.slug, CASI);
  if (!missioni.length) return null;
  return el('aside.man-prova', { 'aria-labelledby': 'man-prova-titolo' }, [
    el('h2', { id: 'man-prova-titolo', text: 'Mettiti alla prova' }),
    el('p', {
      text: missioni.length === 1
        ? 'Una missione chiede proprio quello che hai appena letto.'
        : `${missioni.length} missioni chiedono proprio quello che hai appena letto.`,
    }),
    el('ul', {}, missioni.map((m) => el('li', {}, [
      el('a', { href: `#/intervento/${m.id}` }, [
        el('b', { text: m.titolo }),
        el('span', { text: m.dispatch.testo }),
      ]),
    ]))),
  ]);
}

function vicino(capitolo, verso) {
  if (!capitolo) return el('span');
  return el(`a.man-vicino.${verso}`, { href: `#/studio/${capitolo.slug}` }, [
    el('span', { text: verso === 'prima' ? 'Capitolo prima' : 'Capitolo dopo' }),
    el('b', { text: `${capitolo.n}. ${capitolo.title}` }),
  ]);
}

function vistaCapitolo(manuale, capitolo) {
  const { prima, dopo, posizione, totale } = dintorni(manuale.chapters, capitolo.slug);
  const prosa = el('div.prose');
  prosa.innerHTML = renderMarkdown(capitolo.markdown);

  /* Dopo l'ultimo capitolo si passa alle carte: è il ripasso di quello
     che si è appena letto. */
  const avanti = dopo ? vicino(dopo, 'dopo') : el('a.man-vicino.dopo', { href: '#/ripasso' }, [
    el('span', { text: 'Finito il manuale' }),
    el('b', { text: 'Passa alle carte' }),
  ]);

  return el('div.view.man', {}, [
    el('nav.man-lato', { 'aria-label': 'Indice del manuale' }, [elencoCapitoli(manuale.chapters, capitolo.slug)]),
    el('article.man-capitolo', {}, [
      el('div.man-testa', {}, [
        el('a.man-indietro', { href: '#/studio' }, [icon('indietro'), 'Indice']),
        el('span', { text: `${capitolo.part} · capitolo ${posizione} di ${totale}` }),
      ]),
      el('h1', { text: capitolo.title }),
      prosa,
      provaSulCampo(capitolo),
      el('nav.man-scorri', { 'aria-label': 'Capitoli vicini' }, [vicino(prima, 'prima'), avanti]),
    ]),
  ]);
}

/* ------------------------------ vista ------------------------------- */
export async function render(params) {
  const manuale = await loadManual();
  const capitolo = params?.[0] && manuale.chapters.find((c) => c.slug === params[0]);
  if (!capitolo) return vistaIndice(manuale);
  ultimoCapitolo = capitolo.slug;
  return vistaCapitolo(manuale, capitolo);
}
```

- [ ] **Step 2: Scrivere `assets/css/manuale.css`**

```css
/* =====================================================================
   MANUALE — l'indice, il capitolo, il corpo 3D.
   Il testo del capitolo è `.prose`, in base.css: serif a 18 px.
   ===================================================================== */

/* ------------------------------ indice ------------------------------ */
.man-indice { max-width: 68ch; }
.man-indice .cerca { margin-bottom: var(--sp-5); }

.man-riprendi {
  display: grid; gap: 2px; margin: 0 0 var(--sp-4);
  padding: var(--sp-3) var(--sp-4);
  background: var(--surface); border: 1px solid var(--line); border-radius: var(--r-lg);
  color: var(--ink); text-decoration: none;
}
.man-riprendi span { font-size: var(--fs-sm); color: var(--ink-3); }
.man-riprendi b { font-weight: 650; }
.man-riprendi:hover { border-color: var(--line-forte); color: var(--ink); }

.man-parte + .man-parte { margin-top: var(--sp-5); }
.man-parte h2 { font-size: var(--fs-base); font-weight: 650; color: var(--ink-2); margin: 0 0 var(--sp-2); }

.man-capitoli {
  list-style: none; margin: 0; padding: 0;
  background: var(--surface); border: 1px solid var(--line); border-radius: var(--r-lg);
  overflow: hidden;
}
.man-capitoli li + li { border-top: 1px solid var(--line-2); }
.man-capitoli a {
  display: grid; grid-template-columns: 2.2em minmax(0, 1fr); gap: 0 10px;
  padding: 12px 16px; color: var(--ink); text-decoration: none; line-height: 1.35;
}
.man-capitoli a:hover { background: var(--surface-2); color: var(--ink); }
.man-capitoli a[aria-current="page"] { background: var(--surface-3); font-weight: 650; }
.man-capitoli .n { color: var(--ink-3); }
.man-vuoto { color: var(--ink-3); }

/* ----------------------------- capitolo ----------------------------- */
.man { display: grid; gap: var(--sp-6); align-items: start; }
.man-lato { display: none; }
.man-capitolo { min-width: 0; max-width: 68ch; }

.man-testa {
  display: flex; align-items: center; gap: var(--sp-3);
  margin: 0 0 var(--sp-3); font-size: var(--fs-sm); color: var(--ink-3);
}
.man-indietro {
  display: inline-flex; align-items: center; gap: 2px; min-height: 44px;
  font-size: var(--fs-base); text-decoration: none;
}
.man-indietro svg { width: 18px; height: 18px; stroke-width: 2; }
.man-testa span { margin-left: auto; text-align: right; }
.man-capitolo h1 { margin: 0 0 var(--sp-4); }

/* il rimando alla missione che mette alla prova il capitolo */
.man-prova {
  margin: var(--sp-6) 0 0; padding: var(--sp-4);
  background: var(--surface); border: 1px solid var(--line); border-radius: var(--r-lg);
}
.man-prova h2 { font-size: var(--fs-md); margin: 0 0 4px; }
.man-prova p { margin: 0 0 var(--sp-3); color: var(--ink-2); font-size: var(--fs-sm); }
.man-prova ul { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--sp-2); }
.man-prova a {
  display: grid; gap: 2px; padding: 10px 12px;
  border: 1px solid var(--line-forte); border-radius: var(--r-md);
  color: var(--ink); text-decoration: none;
}
.man-prova a span { font-size: var(--fs-sm); color: var(--ink-3); }
.man-prova a:hover { border-color: var(--ink-3); color: var(--ink); }

/* i capitoli vicini: due bottoni grandi, quello avanti in inchiostro */
.man-scorri {
  display: grid; grid-template-columns: 1fr 1fr; gap: var(--sp-3);
  margin-top: var(--sp-6); padding-top: var(--sp-4); border-top: 1px solid var(--line);
}
.man-vicino {
  display: grid; gap: 2px; padding: 12px 14px; border-radius: 12px;
  background: var(--surface); border: 1px solid var(--line-forte);
  color: var(--ink); text-decoration: none;
}
.man-vicino span { font-size: var(--fs-sm); opacity: .75; }
.man-vicino b { font-weight: 600; line-height: 1.3; }
.man-vicino:hover { border-color: var(--ink-3); color: var(--ink); }
.man-vicino.dopo { grid-column: 2; text-align: right; background: var(--ink); border-color: var(--ink); color: var(--bg); }
.man-vicino.dopo:hover { color: var(--bg); background: color-mix(in srgb, var(--ink) 86%, var(--bg)); }

/* Su schermo largo l'indice sta di fianco, fermo mentre il testo
   scorre: il ritorno all'indice non serve più ma resta, è innocuo. */
@media (min-width: 1100px) {
  .man { grid-template-columns: 270px minmax(0, 68ch); }
  .man-lato {
    display: block; position: sticky; top: 68px;
    max-height: calc(100dvh - 92px); overflow-y: auto; padding-right: var(--sp-2);
  }
  .man-lato .man-parte h2 { font-size: var(--fs-sm); }
  .man-lato .man-capitoli a { padding: 7px 10px; font-size: var(--fs-sm); grid-template-columns: 1.9em minmax(0, 1fr); }
}

@media (max-width: 900px) {
  .prose h2, .prose h3 { scroll-margin-top: 108px; }
  .prose table { min-width: 380px; font-size: var(--fs-sm); }
}
```

- [ ] **Step 3: Togliere il blocco 1 da `modules.css`**

In `assets/css/modules.css` togliere dalla riga `/* =========================== 1. STUDIO ============================== */` fino alla riga prima di `/* ========================== 2. CORPO 3D ============================= */`. La testata del file (`MODULI — …`) resta.

- [ ] **Step 4: Collegare il foglio**

In `index.html`, dopo `<link rel="stylesheet" href="./assets/css/modules.css">`, aggiungere:
```html
<link rel="stylesheet" href="./assets/css/manuale.css">
```
In `sw.js`, in `PRECACHE`, dopo `'./assets/css/modules.css',` aggiungere `'./assets/css/manuale.css',`.

- [ ] **Step 5: Suite**

Run: `node --test tests/*.test.mjs`
Expected: PASS — 441 test, 0 fail.

---

### Task 5: Il corpo

Il modello 3D resta quello di adesso (lo sostituisce la fase 5). Cambiano la faccia delle etichette — niente maiuscoletto sui punti rossi — e le parole: «atteso in assets/models/patient.glb» è un messaggio per chi sviluppa.

**Files:**
- Modify: `assets/js/modules/corpo.js`, `assets/css/manuale.css`, `assets/css/modules.css` (via il blocco 2)

- [ ] **Step 1: Le parole di `corpo.js`**

Sostituzioni esatte (una per una, con l'Edit):

1. `    el('span', { text: 'caricamento del modello' }),` → `    el('span', { text: 'Carico il modello…' }),`
2. ```js
      text: touch
        ? 'trascina in orizzontale per ruotare · tocca un punto rosso'
        : 'trascina per ruotare · rotella per lo zoom · tocca un punto rosso',
   ```
   →
   ```js
      text: touch
        ? 'Trascina di lato per girarlo · tocca un punto rosso'
        : 'Trascina per girarlo · rotella per avvicinarti · tocca un punto rosso',
   ```
3. ```js
  const posNote = el('p', {
    style: { margin: '10px 0 0', color: 'var(--ink-3)', fontSize: '13px' },
    text: POSITIONS[0].note,
  });
   ```
   →
   ```js
  const posNote = el('p.corpo-nota', { text: POSITIONS[0].note });
   ```
4. `      el('h2', { text: 'Il corpo del paziente' }),` → `      el('h1', { text: 'Il corpo del paziente' }),`
5. Le tre schede sotto il modello: le tre righe identiche `el('div.card.tight', { style: { marginTop: '12px' } }, [` (Edit con `replace_all`) diventano `el('div.card.tight.corpo-scheda', {}, [`, e le tre righe `el('p.lbl', { text: 'Vista' }),`, `el('p.lbl', { text: 'Livelli' }),`, `el('p.lbl', { text: 'Posizione del paziente' }),` diventano `el('h2.card-titolo', { text: 'Vista' }),`, `el('h2.card-titolo', { text: 'Livelli' }),`, `el('h2.card-titolo', { text: 'Posizione del paziente' }),`.
6. `      mount(loading, el('span', { text: 'questo browser non supporta WebGL' }));` → `      mount(loading, el('span', { text: 'Questo browser non riesce a disegnare il modello 3D.' }));`
7. ```js
        mount(loading,
          el('span', { text: 'modello non caricato' }),
          el('small', { text: 'atteso in assets/models/patient.glb' }));
        toast('Modello 3D non disponibile', 'Manca il file assets/models/patient.glb.', 'err');
   ```
   →
   ```js
        mount(loading,
          el('span', { text: 'Il modello non si è caricato.' }),
          el('small', { text: 'Ricarica la pagina: di solito la connessione si è interrotta a metà.' }));
        toast('Il modello 3D non si è caricato', 'Ricarica la pagina per riprovare.', 'err');
   ```

- [ ] **Step 2: Togliere il blocco 2 da `modules.css`**

Togliere dalla riga `/* ========================== 2. CORPO 3D ============================= */` fino alla riga prima di `/* =========================== 3. MONITOR ============================= */`.

- [ ] **Step 3: Il corpo in `manuale.css`**

In fondo a `assets/css/manuale.css` aggiungere:

```css
/* =============================== corpo ============================== */
.stage-wrap { position: relative; }
#stage {
  width: 100%; aspect-ratio: 4 / 5; max-height: 620px;
  background: radial-gradient(ellipse at 50% 34%, var(--stage-luce) 0%, var(--stage-ombra) 74%);
  border: 1px solid var(--line); border-radius: var(--r-lg);
  cursor: grab; touch-action: none; position: relative; overflow: hidden;
}
#stage.drag { cursor: grabbing; }
#stage canvas { display: block; width: 100% !important; height: 100% !important; }
.stage-hint {
  position: absolute; left: 12px; right: 64px; bottom: 11px; pointer-events: none;
  font-size: var(--fs-xs); color: var(--ink-3);
}
.stage-loading {
  position: absolute; inset: 0; display: grid; place-content: center; gap: var(--sp-2);
  justify-items: center; padding: var(--sp-4); text-align: center;
  background: inherit; font-size: var(--fs-sm); color: var(--ink-3);
}
.stage-loading .meter { width: 180px; }
.stage-tools { position: absolute; right: 10px; top: 10px; display: grid; gap: 6px; }
.stage-tools .iconbtn {
  background: color-mix(in srgb, var(--surface) 82%, transparent);
  border: 1px solid var(--line); font-size: 1.25rem; line-height: 1;
}

/* le etichette ancorate ai punti del modello: frasi, non sigle */
.hotlabel {
  position: absolute; transform: translate(-50%, -50%);
  pointer-events: auto; cursor: pointer;
  display: flex; align-items: center; gap: 7px;
  font-size: var(--fs-sm); font-weight: 600; color: var(--ink);
  background: color-mix(in srgb, var(--surface) 88%, transparent);
  border: 1px solid var(--line); border-radius: var(--r-full);
  padding: 3px 10px 3px 5px; white-space: nowrap;
  box-shadow: var(--shadow-1);
  transition: opacity .18s var(--ease), border-color .15s var(--ease);
}
.hotlabel .pip {
  width: 9px; height: 9px; border-radius: 50%; background: var(--cri);
  box-shadow: 0 0 0 3px var(--cri-soft);
}
.hotlabel:hover, .hotlabel.on { border-color: var(--cri); color: var(--cri); }
.hotlabel.behind { opacity: .22; }

.organ-info .kicker { margin: 0 0 var(--sp-1); font-size: var(--fs-sm); font-weight: 600; color: var(--cri); }
.organ-info h3 { margin: 0 0 var(--sp-2); }
.organ-info ul { margin: var(--sp-3) 0 0; padding-left: 1.2em; }
.organ-info li { margin: 6px 0; font-size: var(--fs-sm); }
.organ-info .quote {
  margin: var(--sp-4) 0 0; padding: 12px 14px; border-radius: var(--r-md);
  background: var(--surface-2); color: var(--ink-2);
  font-family: var(--serif); font-size: var(--fs-base); font-style: italic;
}

.corpo-scheda { margin-top: var(--sp-3); }
.corpo-nota { margin: 10px 0 0; color: var(--ink-3); font-size: var(--fs-sm); }

@media (max-width: 900px) {
  #stage {
    aspect-ratio: 1 / 1;
    max-height: 62vh;
    /* pan-y: lo scorrimento verticale della pagina resta al browser,
       il trascinamento di lato gira il modello */
    touch-action: pan-y;
  }
  .hotlabel { font-size: var(--fs-xs); padding: 3px 8px 3px 4px; }
  .hotlabel .pip { width: 8px; height: 8px; }
}

/* telefono in orizzontale: poca altezza, si recupera spazio */
@media (max-height: 480px) and (orientation: landscape) {
  #stage { max-height: 78vh; aspect-ratio: 16 / 10; }
}
```

- [ ] **Step 4: Suite**

Run: `node --test tests/*.test.mjs`
Expected: PASS — 441 test, 0 fail (lo `#stage canvas` al 100% è l'eccezione ammessa da `stili.test.mjs`).

---

### Task 6: La ricerca dei codici

La ricerca del foglio dei codici, pura: si cerca come col foglio in mano, per parola o per cifre (decisione 4: «93593» trova 93.59.3, gli accenti non contano).

**Files:**
- Create: `assets/js/core/ricerca-codici.js`
- Test: `tests/ricerca-codici.test.mjs`

- [ ] **Step 1: Scrivere il test che fallisce**

`tests/ricerca-codici.test.mjs`:

```js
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
```

- [ ] **Step 2: Farlo fallire**

Run: `node --test tests/ricerca-codici.test.mjs`
Expected: FAIL — `Cannot find module '…/core/ricerca-codici.js'`.

- [ ] **Step 3: Scrivere `assets/js/core/ricerca-codici.js`**

```js
/* =====================================================================
   ricerca-codici.js — trovare un codice sul foglio della scheda. Pura.

   Si cerca come si cerca col foglio in mano: per parola o per cifre.
   Le parole senza accenti né maiuscole («gesu» trova «Gesù»), e se sono
   più d'una devono esserci tutte, in qualsiasi ordine. Le cifre senza i
   punti, perché sul foglio i codici delle prestazioni stanno a gruppi
   («93593» e «93.59» trovano 93.59.3).
   ===================================================================== */

import { fold } from './dom.js';

const soloSegni = (t) => fold(t).replace(/[.\s]/g, '');

/**
 * @param {Array<{sezione, codice, nome, dettaglio?}>} voci  da vociCodici()
 * @param {{ testo?: string, sezione?: string }} filtro     sezione '' = tutte
 */
export function cercaCodici(voci, { testo = '', sezione = '' } = {}) {
  const parole = fold(testo).trim().split(/\s+/).filter(Boolean);
  const cifre = soloSegni(testo);
  return voci.filter((v) => {
    if (sezione && v.sezione !== sezione) return false;
    if (!parole.length) return true;
    const scritto = fold(`${v.nome} ${v.dettaglio || ''}`);
    return parole.every((p) => scritto.includes(p))
      || (cifre.length > 1 && soloSegni(v.codice).includes(cifre));
  });
}

/** «Nessuna voce», «1 voce», «12 voci»: quante ne sono rimaste. */
export function contaVoci(n) {
  if (!n) return 'Nessuna voce';
  return n === 1 ? '1 voce' : `${n} voci`;
}
```

- [ ] **Step 4: La cache**

`sw.js`: dopo `'./assets/js/core/preferenze.js',` aggiungere `'./assets/js/core/ricerca-codici.js',`.

- [ ] **Step 5: Suite**

Run: `node --test tests/*.test.mjs`
Expected: PASS — 449 test, 0 fail.

---

### Task 7: Il foglio dei codici

Bordo › Codici (`#/codici`), dal prototipo approvato: la casella di ricerca, la fila delle sezioni che scorre di lato con la dissolvenza ai bordi (guide `tabs` e `scrollability-affordance-hints`: le sezioni sono un filtro, quindi radio e non schede), il conto, l'elenco col codice in blu. La barra resta ferma in alto mentre si scorre. La ricerca globale trova anche i codici, e il risultato apre il foglio già filtrato (`#/codici/<testo>`).

**Files:**
- Create: `assets/js/modules/codici.js`, `assets/css/bordo.css`
- Modify: `assets/js/core/sezioni.js`, `tests/sezioni.test.mjs`, `assets/js/main.js`, `index.html`, `sw.js`

- [ ] **Step 1: Il test delle sezioni, che fallisce**

In `tests/sezioni.test.mjs`, nel test «l'intervento sta nel turno, gli scenari a domande negli esercizi», dopo `assert.equal(sezioneDi('monitor').chiave, 'bordo');` aggiungere:
```js
  assert.equal(sezioneDi('codici').chiave, 'bordo');
```
e nel test «il titolo della scheda dice dove sei», dopo `assert.equal(titoloDi('simulazioni'), 'Turno');` aggiungere:
```js
  assert.equal(titoloDi('codici'), 'Codici · Bordo');
```

Run: `node --test tests/sezioni.test.mjs`
Expected: FAIL — `sezioneDi('codici')` dà `turno`.

- [ ] **Step 2: La voce in `core/sezioni.js`**

Sostituire
```js
  {
    /* Il foglio dei codici e la guida al cartellino arrivano nella fase 2 */
    chiave: 'bordo', etichetta: 'Bordo', icona: 'monitor',
    voci: [{ rotta: 'monitor', etichetta: 'LIFEPAK' }],
  },
```
con
```js
  {
    /* La guida al cartellino arriva col tablet */
    chiave: 'bordo', etichetta: 'Bordo', icona: 'monitor',
    voci: [{ rotta: 'monitor', etichetta: 'LIFEPAK' }, { rotta: 'codici', etichetta: 'Codici' }],
  },
```

- [ ] **Step 3: Scrivere `assets/js/modules/codici.js`**

```js
/* =====================================================================
   codici.js — il foglio dei codici della scheda, da cercare.

   È il foglio che si tiene accanto al tablet per compilare la scheda:
   dove porti il paziente, in che reparto, cosa gli hai fatto, come è
   successo e cosa pensi che abbia. Qui si cerca per parola o per cifre
   (core/ricerca-codici.js), e si restringe a una sezione del foglio.

   Le sezioni sono un filtro, non pagine: radio in un fieldset, che la
   tastiera e il lettore di schermo capiscono senza aiuto. La fila scorre
   di lato sul telefono (guide tabs e scrollability-affordance-hints).
   Da `#/codici/<testo>` si arriva col campo già scritto: è il ponte
   dalla ricerca globale.
   ===================================================================== */

import { el, mount } from '../core/dom.js';
import { campoCerca } from '../core/ui.js';
import { vociCodici, SEZIONI_CODICI } from '../data/codici-soccorso.js';
import { cercaCodici, contaVoci } from '../core/ricerca-codici.js';

const VOCI = vociCodici();
const NOME_SEZIONE = Object.fromEntries(SEZIONI_CODICI.map((s) => [s.key, s.titolo]));
const FILTRI = [
  { key: '', etichetta: 'Tutto' },
  { key: 'dinamica', etichetta: 'Dinamica' },
  { key: 'condizione', etichetta: 'Condizione' },
  { key: 'prestazioni', etichetta: 'Prestazioni' },
  { key: 'strutture', etichetta: 'Strutture' },
  { key: 'reparti', etichetta: 'Reparti' },
];

let stato = { testo: '', sezione: '' };
let n = null;

function riga(v) {
  const dove = NOME_SEZIONE[v.sezione];
  return el('li.cod-riga', {}, [
    el('span.cod-codice', { text: v.codice }),
    el('span.cod-testo', {}, [
      el('span.cod-nome', { text: v.nome }),
      el('span.cod-sotto', { text: v.dettaglio ? `${dove} · ${v.dettaglio}` : dove }),
      v.nota ? el('span.cod-nota', { text: v.nota }) : null,
    ]),
  ]);
}

function aggiorna() {
  const trovate = cercaCodici(VOCI, stato);
  n.conto.textContent = contaVoci(trovate.length);
  mount(n.elenco, trovate.length
    ? trovate.map(riga)
    : el('li.cod-vuoto', { text: 'Nessun codice con queste parole. Prova con un pezzo del nome, o con le cifre senza punti.' }));
}

function filtri() {
  return el('fieldset.cod-filtri', {}, [
    el('legend.sr-only', { text: 'Sezione del foglio' }),
    el('div.cod-scorri', {}, FILTRI.map((f) => el('label.cod-filtro', {}, [
      el('input', {
        type: 'radio', name: 'cod-sezione', value: f.key,
        checked: f.key === stato.sezione || undefined,
        onchange: () => { stato = { ...stato, sezione: f.key }; aggiorna(); },
      }),
      f.etichetta,
    ]))),
  ]);
}

export function render(params) {
  stato = { testo: params?.[0] ? decodeURIComponent(params[0]) : '', sezione: '' };
  n = {
    conto: el('p.cod-conto', { 'aria-live': 'polite' }),
    elenco: el('ul.cod-elenco'),
  };

  const vista = el('div.view.cod', {}, [
    el('div.view-head', {}, [
      el('h1', { text: 'Codici della scheda' }),
      el('p', { text: 'Il foglio che sta accanto al tablet: strutture, reparti, prestazioni, dinamica e condizione clinica. Scrivi una parola o le cifre del codice, anche senza i punti.' }),
    ]),
    el('div.cod-barra', {}, [
      campoCerca({
        id: 'cod-cerca',
        etichetta: 'Cerca un codice o una parola',
        segnaposto: 'tavola spinale, Tivoli, C0404…',
        valore: stato.testo,
        oninput: (t) => { stato = { ...stato, testo: t }; aggiorna(); },
      }),
      filtri(),
    ]),
    n.conto,
    n.elenco,
  ]);
  aggiorna();
  return vista;
}

export function destroy() {
  n = null;
}
```

- [ ] **Step 4: Scrivere `assets/css/bordo.css`**

```css
/* =====================================================================
   BORDO — gli strumenti veri: il tablet e il cartellino, il LIFEPAK,
   il foglio dei codici.
   ===================================================================== */

/* ============================== codici ============================== */
.cod { max-width: 760px; }

/* La barra resta in alto mentre si scorre l'elenco: la casella di
   ricerca è il comando della pagina, e sul telefono l'elenco è lungo. */
.cod-barra {
  position: sticky; top: calc(52px + env(safe-area-inset-top, 0px)); z-index: 5;
  display: grid; gap: var(--sp-3);
  margin: 0 calc(-1 * var(--sp-2)); padding: var(--sp-2);
  background: var(--bg);
}

/* le sezioni del foglio: una fila che sul telefono scorre di lato */
.cod-scorri { display: flex; gap: 8px; overflow-x: auto; padding: 2px; }
.cod-filtro {
  flex: none; position: relative; display: inline-flex; align-items: center;
  min-height: 40px; padding: 8px 14px; border-radius: 10px;
  border: 1px solid var(--line-forte); background: var(--surface); color: var(--ink);
  font-size: var(--fs-sm); font-weight: 600; cursor: pointer;
}
.cod-filtro input { position: absolute; opacity: 0; width: 1px; height: 1px; margin: 0; }
.cod-filtro:has(:checked) { background: var(--ink); border-color: var(--ink); color: var(--bg); }
.cod-filtro:has(:focus-visible) { outline: 2px solid var(--blue); outline-offset: 2px; }

/* La dissolvenza ai bordi dice che la fila continua (guida
   scrollability-affordance-hints). Le animazioni legate allo
   scorrimento sono «newly available»: dove mancano la fila scorre lo
   stesso, senza dissolvenza — ed è l'ultima voce tagliata a dirlo. */
@property --cod-fade-inizio { syntax: "<length>"; inherits: false; initial-value: 0px; }
@property --cod-fade-fine { syntax: "<length>"; inherits: false; initial-value: 0px; }
@supports (animation-timeline: scroll()) {
  .cod-scorri {
    --cod-fade: 2.5rem;
    scroll-padding-inline: var(--cod-fade);
    mask:
      linear-gradient(black, black) no-clip subtract,
      linear-gradient(to right, black, transparent) 0 0 / var(--cod-fade-inizio) 100% no-repeat no-clip,
      linear-gradient(to right, transparent, black) 100% 0 / var(--cod-fade-fine) 100% no-repeat no-clip;
    animation: cod-apri-inizio linear both, cod-chiudi-fine linear both;
    animation-timeline: scroll(self inline);
    animation-range: 0 var(--cod-fade), calc(100% - var(--cod-fade)) 100%;
  }
}
@keyframes cod-apri-inizio { to { --cod-fade-inizio: var(--cod-fade); } }
@keyframes cod-chiudi-fine { from { --cod-fade-fine: var(--cod-fade); } }

.cod-conto { margin: var(--sp-2) 0; font-size: var(--fs-sm); color: var(--ink-3); }
.cod-elenco {
  list-style: none; margin: 0; padding: 0;
  background: var(--surface); border: 1px solid var(--line); border-radius: 14px; overflow: hidden;
}
.cod-riga { display: grid; grid-template-columns: 5.4em minmax(0, 1fr); gap: 14px; padding: 12px 16px; }
.cod-riga + .cod-riga { border-top: 1px solid var(--line-2); }
.cod-codice { font-weight: 700; color: var(--blue); }
.cod-testo { display: grid; gap: 2px; min-width: 0; }
.cod-nome { font-size: 1rem; line-height: 1.3; }
.cod-sotto { font-size: var(--fs-sm); color: var(--ink-3); }
.cod-nota { font-size: var(--fs-sm); color: var(--amber); }
.cod-vuoto { padding: var(--sp-4); color: var(--ink-3); }

@media (max-width: 900px) {
  .cod-barra { top: calc(44px + env(safe-area-inset-top, 0px)); }
}
```

- [ ] **Step 5: La rotta e la ricerca globale in `main.js`**

Dopo `defineRoute('monitor', () => import('./modules/monitor.js'));` aggiungere:
```js
defineRoute('codici', () => import('./modules/codici.js'));
```
Dopo `import { snippet } from './core/markdown.js';` aggiungere:
```js
import { vociCodici } from './data/codici-soccorso.js';
import { cercaCodici } from './core/ricerca-codici.js';
```
Dopo la funzione `cercaNeiCasi` aggiungere:
```js
/* I codici della scheda: i primi otto bastano a capire se c'è, e il
   tocco apre il foglio già filtrato su quel codice. */
const CODICI = vociCodici();
function cercaNeiCodici(termine) {
  return cercaCodici(CODICI, { testo: termine }).slice(0, 8).map((v) => ({
    group: 'codice della scheda',
    title: `${v.codice} · ${v.nome}`,
    subtitle: v.dettaglio || '',
    run: () => navigate('codici', encodeURIComponent(v.codice)),
  }));
}
```
In `searchProvider`, dopo la riga `    ...cercaNeiCasi(t),` aggiungere:
```js
    ...cercaNeiCodici(term),
```

- [ ] **Step 6: Collegare il foglio e la cache**

`index.html`: dopo `<link rel="stylesheet" href="./assets/css/manuale.css">` aggiungere `<link rel="stylesheet" href="./assets/css/bordo.css">`.
`sw.js`: dopo `'./assets/css/manuale.css',` aggiungere `'./assets/css/bordo.css',`; subito prima di `'./assets/js/modules/corpo.js',` aggiungere `'./assets/js/modules/codici.js',`.

- [ ] **Step 7: Suite**

Run: `node --test tests/*.test.mjs`
Expected: PASS — 449 test, 0 fail.

---

### Task 8: Il giudizio di sintesi

La prima cosa che si legge quando il tablet suona è il giudizio di sintesi: luogo, classe di patologia, criticità. Sul cartellino vero sta due volte — in tre caselle nel DETTAGLIO INTERVENTO, attaccato nello SCENARIO (`SC01G` = strada, traumatica, giallo) — e la replica non lo aveva: aveva la patologia e il luogo scritti per esteso, e il motivo della chiamata al posto del giudizio. Qui la replica prende la forma delle foto (decisione 5, solo questa parte), i dati dei casi passano ai codici della scheda, e sul telefono dentro la cornice non si vede più un francobollo tagliato ma il bottone che apre il cartellino, col giudizio sopra (il primo dei tre difetti di agosto). Il cartellino a schermo pieno diventa un `<dialog>` vero (guida `dialog`).

**Files:**
- Create: `assets/js/data/luoghi-evento.js`, `assets/js/core/sintesi.js`, `tests/sintesi.test.mjs`
- Modify: `assets/js/data/cartellini.js`, `tests/cartellini.test.mjs`, `tests/stili.test.mjs`, `assets/css/bordo.css`, `assets/css/modules.css`, `sw.js`
- Rewrite: `assets/js/core/cartellino.js`

- [ ] **Step 1: Scrivere il test che fallisce**

`tests/sintesi.test.mjs`:

```js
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
```

- [ ] **Step 2: Farlo fallire**

Run: `node --test tests/sintesi.test.mjs`
Expected: FAIL — `Cannot find module '…/core/sintesi.js'`.

- [ ] **Step 3: Scrivere `assets/js/data/luoghi-evento.js`**

```js
/* =====================================================================
   luoghi-evento.js — il «Luogo evento» della scheda ARES 118, con la
   lettera stampata accanto a ogni casella. È la prima lettera del
   giudizio di sintesi del cartellino: SC01G comincia da S, strada.

   Sulla scheda c'è anche «Casa di cura», ma senza lettera: nel giudizio
   di sintesi non può entrare, e qui non c'è.
   ===================================================================== */

export const LUOGHI = Object.freeze({
  K: 'Casa',
  S: 'Strada',
  L: 'Impianti lavorativi',
  Q: 'Scuole',
  P: 'Uffici',
  Y: 'Impianti sportivi',
  Z: 'Altri luoghi',
});
```

- [ ] **Step 4: Scrivere `assets/js/core/sintesi.js`**

```js
/* =====================================================================
   sintesi.js — il giudizio di sintesi del cartellino, da leggere. Puro.

   Sul cartellino di CO118 sta due volte: in tre caselle (Luogo,
   Patologia, Criticità) e tutto attaccato nello SCENARIO — «SC01G» è
   strada, traumatica, giallo. È la prima cosa da leggere quando il
   tablet suona, e si legge così.
   ===================================================================== */

import { LUOGHI } from '../data/luoghi-evento.js';
import { CLASSI } from '../data/classi-patologia.js';

/* Come sul cartellino: la lettera piena, e il nome per dirlo a voce. */
export const CRITICITA = Object.freeze({ B: 'Bianco', V: 'Verde', G: 'Giallo', R: 'Rosso' });

const LETTERE_LUOGO = Object.keys(LUOGHI).join(', ');

/**
 * Da «SC01G» alle tre caselle. Accetta minuscole, spazi e punti, come lo
 * scriverebbe chiunque col pollice.
 * @returns {null | { errore: string } | { codice, luogo, classe, criticita }}
 *   null se non c'è niente da leggere
 */
export function leggiSintesi(testo) {
  const t = String(testo ?? '').toUpperCase().replace(/[\s.-]/g, '');
  if (!t) return null;

  const m = /^([A-Z])(C\d{2})([A-Z])$/.exec(t);
  if (!m) {
    return { errore: 'Il giudizio di sintesi è fatto di tre pezzi attaccati: la lettera del luogo, la classe da C01 a C20, la lettera della criticità. Per esempio SC01G.' };
  }
  const [, luogo, classe, criticita] = m;
  if (!LUOGHI[luogo]) return { errore: `«${luogo}» non è un luogo della scheda: le lettere sono ${LETTERE_LUOGO}.` };
  if (!CLASSI[classe]) return { errore: `«${classe}» non è una classe della scheda: vanno da C01 a C15, poi C19 e C20.` };
  if (!CRITICITA[criticita]) return { errore: `«${criticita}» non è una criticità: B bianco, V verde, G giallo, R rosso.` };

  return {
    codice: t,
    luogo: { codice: luogo, nome: LUOGHI[luogo] },
    classe: { codice: classe, nome: CLASSI[classe].label },
    criticita: { codice: criticita, nome: CRITICITA[criticita] },
  };
}
```

- [ ] **Step 5: Farlo passare**

Run: `node --test tests/sintesi.test.mjs`
Expected: PASS — 6 test.

- [ ] **Step 6: I casi parlano coi codici della scheda — test che fallisce**

In `tests/cartellini.test.mjs` aggiungere agli import:
```js
import { SCENARI } from '../assets/js/data/scenari.js';
import { leggiSintesi } from '../assets/js/core/sintesi.js';
```
e in fondo al file:
```js
test('il giudizio di sintesi di ogni caso si legge con la scheda', () => {
  /* Anche gli scenari a domande: mostrano lo stesso cartellino. */
  for (const caso of [...CASI, ...SCENARI]) {
    const c = cartellinoDi(caso);
    const letto = leggiSintesi(c.sintesi);
    assert.ok(letto && !letto.errore, `${caso.id}: «${c.sintesi}» — ${letto?.errore}`);
    assert.equal(letto.criticita.codice, c.criticita, `${caso.id}: la criticità del giudizio non è quella del cartellino`);
  }
});

test('il motivo della chiamata finisce nelle note dello scenario, non si perde', () => {
  for (const caso of CASI) {
    assert.ok(cartellinoDi(caso).motivo.length > 5, `${caso.id}: motivo vuoto`);
  }
});
```

Run: `node --test tests/cartellini.test.mjs`
Expected: FAIL — `c.sintesi` è `undefined`.

- [ ] **Step 7: `data/cartellini.js` — luogo e classe in codice**

Nel blocco `DETTAGLI` ogni scheda ha `patologia: '…', luogo: '…',` a inizio riga: diventano `classe: 'Cxx', luogo: 'X',`. Le coppie sono dodici, ognuna si sostituisce dappertutto dov'è (sono identiche fra i casi che le condividono):

| da | a | casi |
|---|---|---|
| `patologia: 'CARDIOCIRCOLATORIA', luogo: 'ABITAZIONE'` | `classe: 'C02', luogo: 'K'` | toracico, cocaina, toracico-v3, cocaina-v3 |
| `patologia: 'RESPIRATORIA', luogo: 'ABITAZIONE'` | `classe: 'C03', luogo: 'K'` | bpco |
| `patologia: 'CARDIOCIRCOLATORIA', luogo: 'LUOGO DI LAVORO'` | `classe: 'C02', luogo: 'P'` | arresto (open space: un ufficio) |
| `patologia: 'ALTRA PATOLOGIA', luogo: 'ABITAZIONE'` | `classe: 'C19', luogo: 'K'` | shock, shock-v3 |
| `patologia: 'NEUROLOGICA', luogo: 'STRADA'` | `classe: 'C04', luogo: 'S'` | ipoglicemia, ipoglicemia-v3 |
| `patologia: 'TRAUMATICA', luogo: 'STRADA'` | `classe: 'C01', luogo: 'S'` | incidente, incidente-v3 |
| `patologia: 'TRAUMATICA', luogo: 'ABITAZIONE'` | `classe: 'C01', luogo: 'K'` | anticoagulante |
| `patologia: 'ALLERGICA', luogo: 'ABITAZIONE'` | `classe: 'C19', luogo: 'K'` | anafilassi |
| `patologia: 'NEUROLOGICA', luogo: 'ABITAZIONE'` | `classe: 'C04', luogo: 'K'` | ictus, ictus-v3 |
| `patologia: 'NEUROLOGICA', luogo: 'ESERCIZIO PUBBLICO'` | `classe: 'C04', luogo: 'P'` | sincope (ufficio postale) |
| `patologia: 'TRAUMATICA', luogo: 'LUOGO DI LAVORO'` | `classe: 'C01', luogo: 'L'` | schiacciamento |
| `patologia: 'ALTRA PATOLOGIA', luogo: 'LUOGO PUBBLICO'` | `classe: 'C19', luogo: 'P'` | sincope-v3 (ufficio postale) |

Poi la chiave `giudizio` delle schede diventa `motivo` (il giudizio adesso è un'altra cosa): `sed -i '' "s/^    giudizio: /    motivo: /" assets/js/data/cartellini.js`.

Verifica: `grep -c "patologia:\|^    giudizio:" assets/js/data/cartellini.js` → `0`.

Nel commento in testa al file, il paragrafo «⚠ Sui CODICI: …» diventa:
```js
   Luogo e classe sono i codici della scheda ARES: la lettera del luogo
   (data/luoghi-evento.js) e la classe di patologia
   (data/classi-patologia.js). Messi insieme alla criticità danno il
   giudizio di sintesi, che sul cartellino vero sta in tre caselle e,
   attaccato, nello SCENARIO. Il `motivo` è la nota della centrale in
   stampatello: «DOLORE TORACICO DA 40 MIN».
```

E la funzione `cartellinoDi` diventa:
```js
/** Costruisce i dati del cartellino di uno scenario, senza inventare
    nulla: quello che non è dichiarato viene dal caso stesso. Un caso può
    portarsi la scheda con sé (`caso.cartellino`): è il cartellino
    d'esempio del tablet, che non è una missione. */
export function cartellinoDi(caso) {
  const d = caso.cartellino || DETTAGLI[caso.id] || {};
  const codice = (caso.dispatch?.codice || '').toUpperCase();
  const criticita = d.criticita || CRITICITA_DA_CODICE[codice] || 'V';
  /* Senza scheda la Centrale non sa dove né cosa: «altri luoghi» e
     «patologia non identificata» sono le risposte che la scheda stessa
     prevede per questo. */
  const luogo = d.luogo || 'Z';
  const classe = d.classe || 'C20';
  return {
    criticita,
    codiceEsteso: codice || 'VERDE',
    luogo,
    classe,
    sintesi: `${luogo}${classe}${criticita}`,
    collaborativo: d.collaborativo || '-',
    motivo: d.motivo || (caso.dispatch?.testo || '').toUpperCase(),
    note: d.note || '-',
    indirizzo: (caso.dispatch?.luogo || '-').toUpperCase(),
    coordinate: d.coordinate || '-',
    categoria: d.categoria || 'ORDINARIO',
    operatore: d.operatore || '-',
    data: d.data || '-',
    accaduto: (caso.dispatch?.testo || '').toUpperCase(),
    persone: d.persone || 'SOLA',
  };
}
```

Run: `grep -rn "cartellinoDi" assets/js` → lo chiamano solo `core/cartellino.js` (che si riscrive allo Step 8) e `data/cartellini.js`: nessun altro legge `patologia` o `giudizio` del cartellino.

- [ ] **Step 8: Riscrivere `assets/js/core/cartellino.js`**

```js
/* =====================================================================
   cartellino.js — il cartellino della Centrale, come appare sul tablet
   di bordo: il CARTELLINO DI CO118 del Toughbook.

   Dall'alto: l'ente, il DETTAGLIO INTERVENTO col giudizio di sintesi in
   tre caselle (luogo, patologia, criticità), le note, l'indirizzo; poi
   lo SCENARIO, dove le stesse tre cose stanno attaccate in un codice
   solo — SC01G — e la Centrale lascia le sue note in stampatello.
   Ricalcato sulle foto del tablet vero, con dati inventati.

   Con `{ cornice: true }` sta dentro il Toughpad. Sotto gli 820 punti,
   dentro la cornice, il cartellino non si mostra: c'è il bottone che lo
   apre a schermo pieno, col giudizio di sintesi sopra. Un foglio
   tagliato in un buco di trecento punti sembra rotto, non piccolo.
   ===================================================================== */

import { el } from './dom.js';
import { cartellinoDi, CRITICITA_ESTESA } from '../data/cartellini.js';

const riga = (etichetta, valore, larga = false) => el(`div.crt-riga${larga ? '.larga' : ''}`, {}, [
  el('span.crt-lab', { text: etichetta }),
  el('span.crt-val', { text: valore || '-' }),
]);

const sezione = (titolo) => el('div.crt-sezione', { text: titolo });

const pieno = (c, testo, classe = '') => el(`span.crt-val.crt-pieno.crt-${c.criticita}${classe}`, {
  text: testo, title: `Codice ${CRITICITA_ESTESA[c.criticita].toLowerCase()}`,
});

/** Le tre caselle del giudizio di sintesi, come sul tablet. */
function sintesiInTre(c) {
  const casella = (etichetta, valore) => el('div.crt-casella', {}, [
    el('span.crt-lab', { text: etichetta }),
    valore,
  ]);
  return el('div.crt-riga.larga.crt-sintesi', {}, [
    el('span.crt-lab', { text: 'Giudizio di sintesi:' }),
    el('div.crt-tre', {}, [
      casella('Luogo', el('span.crt-val', { text: c.luogo })),
      casella('Patologia', el('span.crt-val', { text: c.classe })),
      casella('Criticità:', pieno(c, c.criticita)),
    ]),
  ]);
}

/**
 * @param {object} caso      scenario, in uno dei due formati
 * @param {object} opzioni   { cornice: true } per metterlo dentro il tablet
 */
export function cartellino(caso, opzioni = {}) {
  const c = cartellinoDi(caso);
  const foglio = el('div.cartellino', {}, [
    el('div.crt-top', {}, [
      el('span.crt-marchio', { text: 'CARTELLINO DI CO118' }),
      el('span.crt-pagina', { text: 'Pagina 1 di 1' }),
    ]),
    el('div.crt-ente', {}, [
      el('span.crt-croce', { 'aria-hidden': 'true' }),
      el('span.crt-ares', { text: 'ARES 118' }),
      el('span.crt-co', { text: 'CENTRALE OPERATIVA - CO118' }),
    ]),
    sezione('DETTAGLIO INTERVENTO'),
    el('div.crt-corpo', {}, [
      riga('Operatore creazione:', c.operatore),
      riga('Data creazione:', c.data),
      riga('Poco collaborativo:', c.collaborativo),
      sintesiInTre(c),
      riga('Note:', c.note, true),
      riga('Indirizzo intervento:', c.indirizzo, true),
      riga('Coordinate inserite:', c.coordinate),
      riga('Categoria:', c.categoria),
    ]),
    sezione('SCENARIO'),
    el('div.crt-corpo', {}, [
      riga('Vede accaduto:', c.accaduto, true),
      riga('Numero persone coinvolte:', c.persone),
      el('div.crt-riga.larga', {}, [
        el('span.crt-lab', { text: 'Giudizio di sintesi:' }),
        pieno(c, c.sintesi, '.crt-codice'),
      ]),
      riga('Note:', c.motivo, true),
    ]),
  ]);

  return opzioni.cornice ? dentroIlTablet(caso, c, foglio) : foglio;
}

/* Il tablet di bordo. La cornice è un WebP col buco trasparente: il
   cartellino ci sta dietro. Le percentuali del buco stanno nel CSS,
   misurate sul file. */
function dentroIlTablet(caso, c, foglio) {
  const apri = el('button.tablet-apri', {
    type: 'button',
    onclick: () => apriASchermoPieno(caso),
  }, [
    el(`span.crt-pieno.crt-codice.crt-${c.criticita}`, { text: c.sintesi }),
    el('span', { text: 'Apri il cartellino' }),
  ]);

  return el('div.tablet-box', {}, [
    el('div.tablet', {}, [
      el('div.tablet-schermo', {}, [foglio, apri]),
      el('img.tablet-scocca', {
        src: new URL('../../img/toughpad.webp', import.meta.url).href,
        alt: '', 'aria-hidden': 'true', loading: 'lazy',
      }),
    ]),
  ]);
}

/* Il cartellino a schermo pieno: un <dialog> vero, aperto con
   showModal() (guida dialog). Il fuoco dentro, la pagina sotto inerte,
   Esc e il gesto indietro li dà il browser. Un tocco fuori dal foglio
   chiude, come si appoggia il tablet. */
function apriASchermoPieno(caso) {
  const dialogo = el('dialog.foglio.tablet-foglio', { 'aria-label': 'Cartellino della Centrale' }, [
    cartellino(caso),
    el('div.foglio-azioni', {}, [
      el('button.btn', { type: 'button', onclick: () => dialogo.close() }, ['Chiudi']),
    ]),
  ]);
  dialogo.addEventListener('close', () => dialogo.remove());
  dialogo.addEventListener('click', (e) => {
    const r = dialogo.getBoundingClientRect();
    const fuori = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    if (fuori) dialogo.close();
  });
  document.body.append(dialogo);
  dialogo.showModal();
}

/** Solo la fascia colorata del codice, per intestazioni e riepiloghi. */
export function badgeCriticita(caso) {
  const c = cartellinoDi(caso);
  return el(`span.badge.crt-badge.crt-${c.criticita}`, {
    text: `codice ${CRITICITA_ESTESA[c.criticita]} dalla centrale`,
  });
}
```

- [ ] **Step 9: Il cartellino e il tablet in `bordo.css`**

Da `assets/css/modules.css` togliere il blocco che comincia con il commento `CARTELLINO DI CO118 — come appare sul tablet di bordo` fino alla riga prima di `/* il ragguaglio per esteso, da leggere ad alta voce */`, e il blocco che comincia col commento `IL TABLET DI BORDO — il cartellino dentro il Toughpad` fino alla riga prima del commento `LA LOBBY — come si esce, non quale chiamata arriva`. Ogni commento di testata sta su tre righe (`/* ====…`, il titolo, `   ====… */`): «dal commento» vuol dire dalla sua prima riga, «fino alla riga prima del commento» vuol dire fino alla riga prima della sua `/* ====…`.

In fondo a `assets/css/bordo.css` aggiungere:

```css
/* =====================================================================
   IL CARTELLINO DI CO118 — la replica dello schermo del Toughbook,
   ricalcata sulle foto: la barra in alto, l'ente, le sezioni grigie
   centrate, il giudizio di sintesi in tre caselle con la criticità
   piena. I colori sono quelli dell'applicazione vera, non i token: è
   uno schermo, e resta uguale di giorno e di notte.
   ===================================================================== */
.cartellino {
  background: #FFFFFF; color: #1B2A38;
  border: 2px solid #E8721F; border-radius: 6px; overflow: hidden;
  font-family: var(--body); font-size: 13px; line-height: 1.35;
}
.crt-top {
  display: flex; align-items: center; gap: 8px;
  padding: 7px 10px; background: #F4F6F9; border-bottom: 1px solid #D5DCE4;
}
.crt-marchio, .crt-pagina { color: #1F5FA8; font-weight: 700; }
.crt-pagina { margin-left: auto; font-size: 12px; }
.crt-ente {
  display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
  margin: 8px 8px 0; padding: 6px 10px; background: #E9EDF2;
}
.crt-croce { position: relative; width: 24px; height: 24px; flex: none; }
.crt-croce::before, .crt-croce::after { content: ''; position: absolute; }
.crt-croce::before { left: 8px; top: 0; width: 8px; height: 24px; background: #1F5FA8; }
.crt-croce::after { top: 8px; left: 0; width: 24px; height: 8px; background: #C8202F; }
.crt-ares { color: #1F5FA8; font-size: 17px; line-height: 1; }
.crt-co { color: #33475C; font-size: 12px; }
.crt-sezione {
  margin: 8px 8px 0; padding: 5px; text-align: center;
  background: #DCE3EA; border: 1px solid #C6D2DE; color: #1B2A38; font-size: 15px;
}
.crt-corpo { display: grid; margin: 0 8px 8px; border: 1px solid #DCE4EC; border-top: 0; }
.crt-riga {
  display: grid; grid-template-columns: 11.5em minmax(0, 1fr); gap: 8px;
  align-items: baseline; padding: 4px 8px;
}
.crt-lab { color: #33475C; font-size: 12px; }
.crt-val { color: #16222E; font-size: 12.5px; overflow-wrap: anywhere; }
.crt-sintesi { align-items: center; background: #EEF2F6; }
.crt-tre { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; text-align: center; }
.crt-casella { display: grid; gap: 2px; }

/* la criticità piena: il colore porta la lettera, non la sostituisce */
.crt-pieno { display: inline-block; padding: 1px 8px; font-weight: 700; text-align: center; }
.crt-casella .crt-pieno { display: block; }
.crt-codice { display: block; justify-self: start; min-width: 9em; letter-spacing: .04em; }
.crt-R { background: #C8202F; color: #FFFFFF; }
.crt-G { background: #F2D21B; color: #1B1E22; }
.crt-V { background: #2E7D32; color: #FFFFFF; }
.crt-B { background: #FFFFFF; color: #1B1E22; box-shadow: inset 0 0 0 1px #B7C4D2; }
.crt-badge { font-weight: 700; }

@media (max-width: 560px) {
  .crt-riga { grid-template-columns: 1fr; gap: 0; }
  .crt-tre { gap: 4px; }
}

/* =====================================================================
   IL TABLET DI BORDO — il cartellino dentro il Toughpad
   ===================================================================== */
/* La cornice è un WebP col buco trasparente: il cartellino sta DIETRO,
   così i bordi arrotondati e le ombre della scocca gli passano sopra.
   Le quattro percentuali sono misurate sul file, e `tests/stili.test.mjs`
   le presidia. */
.tablet { position: relative; width: 100%; max-width: 720px; margin: 0 auto; aspect-ratio: 1 / 1; }
.tablet-schermo {
  position: absolute;
  left: 10.84%; top: 25.59%; width: 78.13%; height: 49.12%;
  overflow: auto; background: #FFFFFF;
}
.tablet-schermo .cartellino { border: 0; border-radius: 0; min-height: 100%; }
.tablet-scocca { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.tablet-apri { display: none; }

/* il cartellino a schermo pieno: un <dialog> (app.css, `.foglio`) più largo */
.tablet-foglio { width: min(40rem, calc(100% - 16px)); padding: var(--sp-3); }
.tablet-foglio .foglio-azioni { margin-top: var(--sp-3); }

@media (max-width: 819px) {
  /* Dentro la cornice, su un telefono, il cartellino sarebbe un
     francobollo tagliato: chi lo guarda pensa che sia rotto. Lì dentro
     c'è solo il bottone che lo apre, col giudizio di sintesi sopra — la
     prima cosa che si legge. */
  .tablet-schermo { overflow: hidden; background: #E9EDF2; }
  .tablet-schermo .cartellino { visibility: hidden; }
  .tablet-apri {
    position: absolute; inset: 0;
    display: grid; place-content: center; justify-items: center; gap: 10px;
    width: 100%; padding: var(--sp-3); border: 0;
    background: #E9EDF2; color: #1F5FA8; cursor: pointer;
    font: inherit; font-size: 1rem; font-weight: 650;
  }
  .tablet-apri .crt-codice { justify-self: center; min-width: 7em; font-size: 15px; }
  .tablet-apri:focus-visible { outline: 3px solid #1F5FA8; outline-offset: -3px; }
}
```

- [ ] **Step 10: `stili.test.mjs` guarda `bordo.css`**

Nei due test «il buco dello schermo del tablet resta dove è stato misurato» e «sotto gli 820 il cartellino si può aprire, sopra no» sostituire `const testo = css('modules.css');` con `const testo = css('bordo.css');`, e il messaggio `'.tablet-schermo non esiste in modules.css'` con `'.tablet-schermo non esiste in bordo.css'`.

- [ ] **Step 11: La cache**

`sw.js`: dopo `'./assets/js/core/sezioni.js',` aggiungere `'./assets/js/core/sintesi.js',`; dopo `'./assets/js/data/indicazioni.js',` aggiungere `'./assets/js/data/luoghi-evento.js',`.

- [ ] **Step 12: Suite**

Run: `node --test tests/*.test.mjs`
Expected: PASS — 457 test, 0 fail.

---

### Task 9: Il tablet di bordo

Bordo › Tablet (`#/tablet`): un cartellino d'esempio dentro il Toughpad, cosa vuol dire ogni riga, una casella dove scrivere un giudizio di sintesi e vederlo sciolto, e le tabelle di luoghi, classi e criticità. L'esempio è inventato: non è una delle missioni (la chiamata non si sbircia prima di partire, è la regola della lobby) e non viene dalle foto vere (indirizzi e numeri veri nel repository non entrano).

**Files:**
- Create: `assets/js/data/guida-cartellino.js`, `assets/js/modules/tablet.js`
- Modify: `assets/js/core/sezioni.js`, `tests/sezioni.test.mjs`, `tests/cartellini.test.mjs`, `assets/js/main.js`, `assets/css/bordo.css`, `sw.js`

- [ ] **Step 1: I test che falliscono**

In `tests/sezioni.test.mjs`: nel test «gli indirizzi vecchi portano da qualche parte», dopo `assert.equal(risolviAlias('studio'), 'studio');` aggiungere:
```js
  assert.equal(risolviAlias('bordo'), 'tablet');
```
e nel test «l'intervento sta nel turno…», dopo `assert.equal(sezioneDi('codici').chiave, 'bordo');` aggiungere:
```js
  assert.equal(sezioneDi('tablet').chiave, 'bordo');
```

In `tests/cartellini.test.mjs` aggiungere all'import `import { ESEMPIO } from '../assets/js/data/guida-cartellino.js';` e in fondo:
```js
test('il cartellino d\'esempio del tablet non è una missione', () => {
  /* Se lo fosse, chi legge la guida conoscerebbe la chiamata prima di
     partire: è esattamente quello che la lobby evita. */
  assert.ok(!CASI.some((c) => c.id === ESEMPIO.id || c.dispatch.testo === ESEMPIO.dispatch.testo));
  const c = cartellinoDi(ESEMPIO);
  assert.equal(c.sintesi, 'SC01G');
  const vuoti = Object.entries(c).filter(([, v]) => v === '-' || v === '').map(([k]) => k);
  assert.deepEqual(vuoti, []);
});
```

Run: `node --test tests/sezioni.test.mjs tests/cartellini.test.mjs`
Expected: FAIL — `bordo` rimanda a `monitor`; `guida-cartellino.js` non esiste.

- [ ] **Step 2: Scrivere `assets/js/data/guida-cartellino.js`**

```js
/* =====================================================================
   guida-cartellino.js — il cartellino d'esempio del tablet di bordo, e
   cosa vuol dire ogni riga.

   L'esempio è inventato da cima a fondo. Non è una delle missioni: la
   chiamata non si sbircia prima di partire (è la regola della lobby). E
   non viene dalle foto del tablet vero, che hanno indirizzi, coordinate
   e numeri di operatori veri: nel repository non entrano.
   ===================================================================== */

export const ESEMPIO = Object.freeze({
  id: 'esempio-tablet',
  dispatch: Object.freeze({
    codice: 'GIALLO',
    luogo: 'Via delle Robinie 12, Roma',
    testo: 'Ciclista caduto, cosciente, dolore al polso',
  }),
  cartellino: Object.freeze({
    luogo: 'S', classe: 'C01', collaborativo: 'NO',
    motivo: 'CICLISTA CADUTO — 113 SUL POSTO',
    note: 'INCROCIO CON LA CICLABILE',
    coordinate: '[41.8800 12.5100]', categoria: 'ORDINARIO',
    operatore: '2741', data: '12/12/2026 17:46:16', persone: '1',
  }),
});

/* Cosa vuol dire ogni riga, nell'ordine in cui serve leggerla. */
export const LETTURA = Object.freeze([
  {
    campo: 'Il giudizio di sintesi',
    testo: 'Tre caselle da leggere insieme: dove (la lettera del luogo), cosa (la classe di patologia, da C01 a C20) e quanto è grave (la criticità). Nello SCENARIO le stesse tre cose stanno attaccate: SC01G vuol dire strada, traumatica, giallo.',
  },
  {
    campo: 'La criticità',
    testo: 'Bianco, verde, giallo o rosso: è quello che la Centrale ha capito al telefono, non un verdetto. Sul posto può essere più grave, o meno.',
  },
  {
    campo: 'Le note',
    testo: 'Le scrive la Centrale mentre parla con chi chiama: stampatello e parole abbreviate. Si leggono come un telegramma, e spesso dicono la cosa da sapere prima di entrare.',
  },
  {
    campo: 'Indirizzo e coordinate',
    testo: 'Dove andare. Le coordinate servono quando l\'indirizzo non basta: una strada di campagna, un incrocio, un parco.',
  },
  {
    campo: 'Vede accaduto e persone coinvolte',
    testo: 'Se chi ha chiamato ha visto succedere la cosa, e quante persone ci sono da soccorrere.',
  },
]);
```

- [ ] **Step 3: Scrivere `assets/js/modules/tablet.js`**

```js
/* =====================================================================
   tablet.js — il tablet di bordo, e come si legge il cartellino.

   Quando il tablet suona, la prima cosa da leggere è il giudizio di
   sintesi: tre pezzi che dicono dove, cosa e quanto è grave. Qui c'è un
   cartellino d'esempio dentro il Toughpad, cosa vuol dire ogni riga, e
   una casella dove scrivere un giudizio e vederlo sciolto
   (core/sintesi.js).
   ===================================================================== */

import { el, mount } from '../core/dom.js';
import { cartellino } from '../core/cartellino.js';
import { leggiSintesi, CRITICITA } from '../core/sintesi.js';
import { LUOGHI } from '../data/luoghi-evento.js';
import { CLASSI } from '../data/classi-patologia.js';
import { ESEMPIO, LETTURA } from '../data/guida-cartellino.js';

function esito(testo) {
  const letto = leggiSintesi(testo);
  if (!letto) return el('p.tab-suggerimento', { text: 'Prova con SC01G, quello del cartellino d\'esempio.' });
  if (letto.errore) return el('p.tab-errore', { text: letto.errore });
  return el('dl.tab-tre', {}, [
    el('dt', { text: 'Luogo' }),
    el('dd', {}, [el('b', { text: letto.luogo.codice }), letto.luogo.nome]),
    el('dt', { text: 'Patologia' }),
    el('dd', {}, [el('b', { text: letto.classe.codice }), letto.classe.nome]),
    el('dt', { text: 'Criticità' }),
    el('dd', {}, [el(`b.crt-pieno.crt-${letto.criticita.codice}`, { text: letto.criticita.codice }), letto.criticita.nome]),
  ]);
}

function comeSiLegge() {
  return el('section.card.tab-guida', { 'aria-labelledby': 'tab-guida-titolo' }, [
    el('h2.card-titolo', { id: 'tab-guida-titolo', text: 'Come si legge' }),
    el('ol.tab-voci', {}, LETTURA.map((v) => el('li', {}, [
      el('b', { text: v.campo }),
      el('p', { text: v.testo }),
    ]))),
  ]);
}

function decifra() {
  const uscita = el('output.tab-esito', { for: 'tab-codice', 'aria-live': 'polite' }, [esito('')]);
  const campo = el('input.tab-campo', {
    id: 'tab-codice', type: 'text', maxlength: '8', placeholder: 'SC01G',
    autocomplete: 'off', autocorrect: 'off', autocapitalize: 'characters', spellcheck: 'false',
    enterkeyhint: 'done',
    oninput: (e) => mount(uscita, esito(e.target.value)),
    onkeydown: (e) => { if (e.key === 'Enter' && !e.isComposing) e.target.blur(); },
  });
  return el('section.card.tab-leggi', { 'aria-labelledby': 'tab-leggi-titolo' }, [
    el('h2.card-titolo', { id: 'tab-leggi-titolo', text: 'Leggi un giudizio di sintesi' }),
    el('label', { for: 'tab-codice', text: 'Il codice dello scenario' }),
    campo,
    uscita,
  ]);
}

function tabella(titolo, righe) {
  return el('details', {}, [
    el('summary', { text: titolo }),
    el('dl.tab-elenco', {}, righe.flatMap(([codice, nome]) => [
      el('dt', {}, [codice]),
      el('dd', { text: nome }),
    ])),
  ]);
}

function tabelle() {
  return el('section.card.tab-tabelle', { 'aria-labelledby': 'tab-tabelle-titolo' }, [
    el('h2.card-titolo', { id: 'tab-tabelle-titolo', text: 'Le lettere e i numeri' }),
    tabella('Il luogo: sette lettere', Object.entries(LUOGHI)),
    tabella('La patologia: diciassette classi', Object.values(CLASSI).map((c) => [c.codice, c.label])),
    tabella('La criticità: quattro colori', Object.entries(CRITICITA)
      .map(([k, nome]) => [el(`span.crt-pieno.crt-${k}`, { text: k }), nome])),
  ]);
}

export function render() {
  return el('div.view.tab', {}, [
    el('div.view-head', {}, [
      el('h1', { text: 'Il tablet di bordo' }),
      el('p', { text: 'Quando la Centrale manda la missione, il cartellino arriva qui. Questo è un esempio inventato: leggilo dall\'alto, come se avesse appena suonato.' }),
    ]),
    el('div.tab-griglia', {}, [
      el('div.tab-strumento', {}, [cartellino(ESEMPIO, { cornice: true })]),
      el('div.tab-colonna', {}, [comeSiLegge(), decifra(), tabelle()]),
    ]),
  ]);
}
```

- [ ] **Step 4: La voce, il rimando e la rotta**

In `assets/js/core/sezioni.js` sostituire
```js
  {
    /* La guida al cartellino arriva col tablet */
    chiave: 'bordo', etichetta: 'Bordo', icona: 'monitor',
    voci: [{ rotta: 'monitor', etichetta: 'LIFEPAK' }, { rotta: 'codici', etichetta: 'Codici' }],
  },
```
con
```js
  {
    /* Gli strumenti veri, nell'ordine in cui servono quando suona il
       tablet: il cartellino, il monitor, i codici per la scheda. */
    chiave: 'bordo', etichetta: 'Bordo', icona: 'monitor',
    voci: [
      { rotta: 'tablet', etichetta: 'Tablet' },
      { rotta: 'monitor', etichetta: 'LIFEPAK' },
      { rotta: 'codici', etichetta: 'Codici' },
    ],
  },
```
e in `ALIAS` sostituire `  bordo: 'monitor',` con `  bordo: 'tablet',`.

In `assets/js/main.js`, dopo `defineRoute('codici', () => import('./modules/codici.js'));` aggiungere:
```js
defineRoute('tablet', () => import('./modules/tablet.js'));
```

- [ ] **Step 5: La pagina in `bordo.css`**

In fondo a `assets/css/bordo.css`:

```css
/* =========================== la guida al tablet ===================== */
.tab-griglia { display: grid; gap: var(--sp-4); align-items: start; }
.tab-colonna { display: grid; gap: var(--sp-4); }
@media (min-width: 1000px) {
  .tab-griglia { grid-template-columns: minmax(0, 1.1fr) minmax(0, .9fr); }
  .tab-strumento { position: sticky; top: 68px; }
}

.tab-voci { margin: 0; padding-left: 1.3em; display: grid; gap: var(--sp-3); }
.tab-voci li::marker { color: var(--ink-3); font-weight: 600; }
.tab-voci b { display: block; }
.tab-voci p { margin: 2px 0 0; color: var(--ink-2); font-size: var(--fs-sm); }

.tab-leggi { display: grid; gap: var(--sp-2); }
.tab-leggi label { font-size: var(--fs-sm); font-weight: 600; color: var(--ink-2); }
.tab-campo {
  width: 100%; max-width: 12rem; min-height: 48px; padding: 0 14px;
  border: 1px solid var(--line-forte); border-radius: 12px;
  background: var(--surface); color: var(--ink);
  font: inherit; font-size: var(--fs-lg); font-weight: 650;
}
.tab-campo:focus-visible { outline: 2px solid var(--blue); outline-offset: 1px; }
.tab-esito { display: block; min-height: 4.5em; }
.tab-suggerimento { margin: 0; color: var(--ink-3); font-size: var(--fs-sm); }
.tab-errore { margin: 0; color: var(--amber); font-size: var(--fs-sm); }
.tab-tre { display: grid; grid-template-columns: auto 1fr; gap: 6px 12px; margin: 0; align-items: baseline; }
.tab-tre dt { color: var(--ink-3); font-size: var(--fs-sm); }
.tab-tre dd { margin: 0; }
.tab-tre b { display: inline-block; min-width: 2.6em; margin-right: 8px; text-align: center; }

.tab-tabelle details + details { margin-top: var(--sp-2); padding-top: var(--sp-2); border-top: 1px solid var(--line-2); }
.tab-tabelle summary { padding: 10px 0; font-weight: 600; cursor: pointer; }
.tab-elenco { display: grid; grid-template-columns: 3.6em 1fr; gap: 6px 12px; margin: 0 0 var(--sp-2); font-size: var(--fs-sm); }
.tab-elenco dt { font-weight: 700; color: var(--blue); }
.tab-elenco dd { margin: 0; }
```

- [ ] **Step 6: La cache**

`sw.js`: dopo `'./assets/js/data/domande.js',` aggiungere `'./assets/js/data/guida-cartellino.js',`; dopo `'./assets/js/modules/studio.js',` aggiungere `'./assets/js/modules/tablet.js',`.

- [ ] **Step 7: Suite**

Run: `node --test tests/*.test.mjs`
Expected: PASS — 458 test, 0 fail.

---

### Task 10: Il LIFEPAK da toccare

Bordo › LIFEPAK (`#/monitor`) diventa lo strumento: lo schermo del LIFEPAK 15 che l'intervento usa già (`core/lifepak.js`), coi cavi da collegare — elettrodi, saturimetro, bracciale — e il ritmo del paziente da scegliere; accanto, il ritmo spiegato e, quando è defibrillabile, quanto vale la scarica minuto per minuto. Sotto, i toni e l'ECG a 12, che traslocano in `monitor-schede.js`. Il quiz dei ritmi e il respiro vanno negli Esercizi (Task 11). Via «tracciato didattico, non diagnostico».

**Files:**
- Rewrite: `assets/js/modules/monitor.js`
- Create: `assets/js/modules/monitor-schede.js`
- Modify: `assets/js/core/lifepak.js`, `assets/js/core/ecg12.js`, `assets/css/lifepak.css`, `assets/css/bordo.css`, `sw.js`

- [ ] **Step 1: `lifepak.js` — il saturimetro si toglie**

Nell'oggetto restituito da `creaLifepak`, dopo il metodo `collegaSpo2(frequenza) { … },` aggiungere:

```js
    /** Il saturimetro tolto dal dito, o un dito senza polso: niente onda,
        e il riquadro torna ai trattini. */
    scollegaSpo2() {
      plethScope?.destroy();
      plethScope = null;
      canvasPleth.classList.remove('attiva');
    },
```

- [ ] **Step 2: `ecg12.js` — le parole del referto**

Sostituire `      el('div.t', { text: 'lettura' }),` con `      el('div.t', { text: 'La lettura' }),` e il testo di `p.ecg-nota` `'Tracciato didattico ricostruito: serve a riconoscere il quadro, non ha valore diagnostico. La lettura definitiva è del sanitario.'` con `'È un tracciato ricostruito per imparare a riconoscere il quadro. Su un paziente la lettura spetta al sanitario.'`.

- [ ] **Step 3: Scrivere `assets/js/modules/monitor-schede.js`**

```js
/* =====================================================================
   monitor-schede.js — le due schede sotto il LIFEPAK.

   I toni: generati dal browser con le frequenze del monitor di bordo,
   qui si ascoltano isolati finché non si riconoscono a orecchio.
   L'ECG a dodici derivazioni: non è un ritmo da riconoscere sul monitor,
   è un foglio che si acquisisce, si legge e si porta in ospedale — qui
   si genera e si stampa per ogni quadro tipico.
   ===================================================================== */

import { el, mount } from '../core/dom.js';
import { foglioEcg12, PATTERN_ECG } from '../core/ecg12.js';
import {
  battito, frequenzaBattito, allarme, fermaAllarme, allarmeAttivo,
  caricaDefibrillatore, caricaPronta, fermaCarica,
  avviaMetronomo, fermaMetronomo, metronomoAttivo, BPM_RCP,
  nibpConclusa, setMuto, audioMuto,
} from '../core/suoni.js';

let chiusure = [];

/** Spegne tutto quello che le schede hanno acceso: si chiama uscendo. */
export function chiudiSchede() {
  chiusure.forEach((fn) => fn());
  chiusure = [];
  fermaAllarme();
  fermaMetronomo();
  fermaCarica();
}

/* ============================== i toni ============================== */
export function schedaToni() {
  const spo2 = el('input.lp-cursore', { id: 'toni-spo2', type: 'range', min: '70', max: '100', value: '98', step: '1' });
  const spo2Txt = el('output.lp-valore', { for: 'toni-spo2' });
  const timer = [];
  let ansaBattito = null;

  const scriviSpo2 = () => {
    const v = Number(spo2.value);
    spo2Txt.textContent = `${v}% · ${frequenzaBattito(v)} Hz`;
  };
  spo2.addEventListener('input', scriviSpo2);
  scriviSpo2();

  const btnBattito = el('button.btn.sm', { type: 'button', 'aria-pressed': 'false' }, ['Battito continuo']);
  btnBattito.addEventListener('click', () => {
    if (ansaBattito) {
      clearInterval(ansaBattito);
      ansaBattito = null;
      btnBattito.setAttribute('aria-pressed', 'false');
      return;
    }
    battito(Number(spo2.value));
    ansaBattito = setInterval(() => battito(Number(spo2.value)), 60000 / 75);
    btnBattito.setAttribute('aria-pressed', 'true');
  });

  const btnAlta = el('button.btn.sm', { type: 'button', 'aria-pressed': 'false' }, ['Allarme alta priorità']);
  const btnMedia = el('button.btn.sm', { type: 'button', 'aria-pressed': 'false' }, ['Allarme media priorità']);
  const sincronizzaAllarmi = () => {
    btnAlta.setAttribute('aria-pressed', String(allarmeAttivo() === 'alta'));
    btnMedia.setAttribute('aria-pressed', String(allarmeAttivo() === 'media'));
  };
  const commuta = (livello) => {
    if (allarmeAttivo() === livello) fermaAllarme(); else allarme(livello);
    sincronizzaAllarmi();
  };
  btnAlta.addEventListener('click', () => commuta('alta'));
  btnMedia.addEventListener('click', () => commuta('media'));

  const btnCarica = el('button.btn.sm', { type: 'button' }, ['Carica e pronto alla scarica']);
  btnCarica.addEventListener('click', () => {
    caricaDefibrillatore({ secondi: 3 });
    timer.push(setTimeout(() => caricaPronta({ durataMassima: 8 }), 3000));
    timer.push(setTimeout(fermaCarica, 9000));
  });

  const btnMetronomo = el('button.btn.sm', { type: 'button', 'aria-pressed': 'false' }, [`Metronomo ${BPM_RCP}/min`]);
  btnMetronomo.addEventListener('click', () => {
    if (metronomoAttivo()) fermaMetronomo(); else avviaMetronomo();
    btnMetronomo.setAttribute('aria-pressed', String(metronomoAttivo()));
  });

  const btnNibp = el('button.btn.sm', { type: 'button', onclick: () => nibpConclusa() }, ['Fine misurazione pressione']);

  const btnMuto = el('button.chip', { type: 'button' });
  const sincronizzaMuto = () => {
    const m = audioMuto();
    btnMuto.textContent = m ? 'Audio spento' : 'Audio acceso';
    btnMuto.setAttribute('aria-pressed', String(!m));
  };
  btnMuto.addEventListener('click', () => { setMuto(!audioMuto()); sincronizzaMuto(); sincronizzaAllarmi(); });
  sincronizzaMuto();

  chiusure.push(() => {
    if (ansaBattito) clearInterval(ansaBattito);
    timer.forEach(clearTimeout);
  });

  return el('section.card', {}, [
    el('div.scheda-testa', {}, [el('h2.card-titolo', { text: 'I toni del monitor' }), btnMuto]),
    el('p.lp-nota', { text: 'Generati dal browser, non registrati: stesse frequenze e stessi ritmi del monitor di bordo. Ascoltali isolati finché non li riconosci a orecchio.' }),
    el('div.lp-riga', {}, [el('label', { for: 'toni-spo2', text: 'Saturazione' }), spo2, spo2Txt]),
    el('div.lp-riga', {}, [btnBattito, btnAlta, btnMedia, btnCarica, btnMetronomo, btnNibp]),
    el('p.lp-nota', { text: 'Il tono del battito scende a scatti con la saturazione: 800 Hz sopra il 98%, 200 Hz sotto l\'85%. In fibrillazione e in asistolia il monitor tace, ed è quel silenzio il segnale.' }),
  ]);
}

/* ======================= ECG a 12 derivazioni ======================== */
export function schedaEcg12() {
  const host = el('div');
  const fc = el('input.lp-cursore', { id: 'ecg12-fc', type: 'range', min: '40', max: '160', value: '78', step: '1' });
  const fcTxt = el('output.lp-valore', { for: 'ecg12-fc', text: '78/min' });
  let quadro = 'stemi-inferiore';

  const disegna = () => mount(host, foglioEcg12({
    pattern: quadro,
    fc: Number(fc.value),
    paziente: PATTERN_ECG[quadro].label,
    ora: 'tracciato di esercitazione',
  }));
  fc.addEventListener('input', () => {
    fcTxt.textContent = `${fc.value}/min`;
    disegna();
  });
  queueMicrotask(disegna);

  return el('section.card', {}, [
    el('h2.card-titolo', { text: 'ECG a 12 derivazioni' }),
    el('p.lp-nota', { text: 'Scegli il quadro e guarda dove compaiono le alterazioni: sapere quale derivazione guarda quale parete è metà del lavoro. Il tasto di stampa manda in pagina solo il tracciato.' }),
    el('fieldset', {}, [
      el('legend.sr-only', { text: 'Il quadro da disegnare' }),
      el('div.scelte', {}, Object.entries(PATTERN_ECG).map(([k, p]) => el('label', {}, [
        el('input', {
          type: 'radio', name: 'ecg12-quadro', value: k, checked: k === quadro || undefined,
          onchange: () => { quadro = k; disegna(); },
        }),
        p.label,
      ]))),
    ]),
    el('div.lp-riga', {}, [el('label', { for: 'ecg12-fc', text: 'Frequenza' }), fc, fcTxt]),
    host,
  ]);
}
```

- [ ] **Step 4: Riscrivere `assets/js/modules/monitor.js`**

```js
/* =====================================================================
   monitor.js — il LIFEPAK 15 di bordo, da toccare fuori dal turno.

   Lo stesso schermo dell'intervento (core/lifepak.js), ma qui i cavi li
   colleghi tu e il ritmo lo scegli tu: si impara dove guardare prima
   che serva. Ogni numero compare quando il suo cavo è collegato, come
   sul dispositivo. Accanto, il ritmo spiegato; sotto, i toni e l'ECG a
   dodici derivazioni (monitor-schede.js). Riconoscere i ritmi a colpo
   d'occhio è un esercizio, e sta negli Esercizi (ritmi.js).
   ===================================================================== */

import { el, mount } from '../core/dom.js';
import { creaLifepak } from '../core/lifepak.js';
import { RHYTHMS, RHYTHM_KEYS } from '../core/waveform.js';
import { schedaToni, schedaEcg12, chiudiSchede } from './monitor-schede.js';

/* Con il polso, valori tranquilli: qui la cosa da guardare è il ritmo,
   non i numeri. Senza polso il saturimetro non trova niente da leggere
   e il bracciale niente da misurare: resta il trattino, ed è un segno
   anche quello. */
const PA_CON_POLSO = '128/78';
const SPO2_CON_POLSO = 98;
const SECONDI_NIBP = 4;

let lp = null;
let ansaOra = null;
let attesaNibp = null;
let stato = null;
let n = null;

const oraDelGiorno = () => new Date().toLocaleTimeString('it-IT', { hour12: false });

/* La frequenza che il monitor sa contare: i QRS ci sono nei ritmi
   organizzati, anche senza polso — è la trappola della PEA. Nella
   fibrillazione e nell'asistolia non c'è niente da contare. */
const frequenzaLetta = (r) => (r.rate && !r.chaotic ? r.rate : undefined);

const messaggioDiFondo = () => (stato.elettrodi ? '' : 'COLLEGARE GLI ELETTRODI');

function ridisegna() {
  const r = RHYTHMS[stato.ritmo];
  lp.aggiorna({
    orologio: oraDelGiorno(),
    hr: stato.elettrodi ? frequenzaLetta(r) : undefined,
    spo2: stato.saturimetro && r.perfusing ? SPO2_CON_POLSO : undefined,
    pa: stato.pa?.valore,
    paOra: stato.pa?.ora,
  });
}

function sincronizzaSaturimetro() {
  const r = RHYTHMS[stato.ritmo];
  if (stato.saturimetro && r.perfusing) {
    lp.collegaSpo2(r.rate);
    lp.setFrequenzaPleth(r.rate);
  } else {
    lp.scollegaSpo2();
  }
}

/* ------------------------------ i cavi ------------------------------ */
function comandi() {
  const elettrodi = el('button.btn', { type: 'button' }, ['Collega gli elettrodi']);
  elettrodi.addEventListener('click', () => {
    stato = { ...stato, elettrodi: true };
    lp.collega(stato.ritmo);
    elettrodi.disabled = true;
    elettrodi.textContent = 'Elettrodi collegati';
    ridisegna();
  });

  const saturimetro = el('button.btn', { type: 'button', 'aria-pressed': 'false' }, ['Saturimetro al dito']);
  saturimetro.addEventListener('click', () => {
    stato = { ...stato, saturimetro: !stato.saturimetro };
    saturimetro.setAttribute('aria-pressed', String(stato.saturimetro));
    sincronizzaSaturimetro();
    ridisegna();
  });

  /* Il bracciale ci mette qualche secondo: su setTimeout, non su un
     fotogramma, perché finisca anche con la scheda in secondo piano
     (trappola di Chrome in CLAUDE.md). La pressione resta con la sua
     ora: una misura vecchia si riconosce da lì. */
  const pressione = el('button.btn', { type: 'button' }, ['Misura la pressione']);
  pressione.addEventListener('click', () => {
    pressione.disabled = true;
    pressione.textContent = 'Il bracciale si gonfia…';
    lp.setMessaggio('NIBP IN CORSO');
    attesaNibp = setTimeout(() => {
      attesaNibp = null;
      pressione.disabled = false;
      pressione.textContent = 'Misura la pressione';
      const conPolso = RHYTHMS[stato.ritmo].perfusing;
      if (conPolso) {
        stato = { ...stato, pa: { valore: PA_CON_POLSO, ora: oraDelGiorno().slice(0, 5) } };
        lp.setMessaggio(messaggioDiFondo());
        lp.segnalaNibp();
        lp.evidenzia('nibp');
      } else {
        lp.setMessaggio('NIBP: MISURA NON RIUSCITA');
      }
      ridisegna();
    }, SECONDI_NIBP * 1000);
  });

  return el('div.lp-comandi', {}, [elettrodi, saturimetro, pressione]);
}

/* ---------------------------- il ritmo ------------------------------ */
function scarica() {
  const valore = el('b.lp-scarica-val');
  const barra = el('i');
  const nota = el('p.lp-scarica-nota');
  const cursore = el('input', {
    id: 'lp-minuti', type: 'range', min: '0', max: '15', step: '1', value: '0',
  });
  const aggiorna = () => {
    const min = Number(cursore.value);
    const pct = Math.max(2, Math.round(100 * (0.91 ** min)));
    barra.style.width = `${pct}%`;
    barra.dataset.livello = pct > 60 ? 'alto' : (pct > 30 ? 'medio' : 'basso');
    valore.textContent = `circa ${pct}%`;
    nota.textContent = `A ${min} ${min === 1 ? 'minuto' : 'minuti'} dall'arresto resta circa il ${pct}% delle probabilità di una scarica immediata: si perde il 7-10% per ogni minuto. La RCP non converte una FV, ma la mantiene defibrillabile più a lungo.`;
  };
  cursore.addEventListener('input', aggiorna);
  aggiorna();
  return el('div.lp-scarica', {}, [
    el('div.row', {}, [
      el('label', { for: 'lp-minuti', text: 'Quanto vale la scarica, minuto per minuto' }),
      el('span.spacer'),
      valore,
    ]),
    el('div.meter', {}, [barra]),
    cursore,
    nota,
  ]);
}

function spiegazione(chiave) {
  const r = RHYTHMS[chiave];
  const [tono, tipo] = r.shock ? ['b-shock', 'Defibrillabile']
    : (r.perfusing ? ['b-ok', 'Ritmo perfusivo'] : ['b-no', 'Non defibrillabile']);
  return el('div.lp-spiega', {}, [
    el('div.row', {}, [
      el(`span.badge.${tono}`, { text: tipo }),
      el('span.badge.b-no', { text: r.rate ? `${r.rate} al minuto` : 'Nessuna attività' }),
    ]),
    el('h3', { text: r.label }),
    el('p', { text: r.desc }),
    el('p.lp-insegna', { text: r.teach }),
    r.shock ? scarica() : null,
  ]);
}

function scegliRitmo(chiave) {
  stato = { ...stato, ritmo: chiave };
  if (stato.elettrodi) lp.setRitmo(chiave, RHYTHMS[chiave].rate || undefined);
  sincronizzaSaturimetro();
  ridisegna();
  mount(n.spiega, spiegazione(chiave));
}

function sceltaRitmo() {
  return el('fieldset', {}, [
    el('legend.card-titolo', { text: 'Il ritmo del paziente' }),
    el('div.scelte', {}, RHYTHM_KEYS.map((k) => el('label', {}, [
      el('input', {
        type: 'radio', name: 'lp-ritmo', value: k, checked: k === stato.ritmo || undefined,
        onchange: () => scegliRitmo(k),
      }),
      RHYTHMS[k].short,
    ]))),
  ]);
}

/* ------------------------------ vista ------------------------------- */
export function render() {
  stato = { ritmo: 'sinusale', elettrodi: false, saturimetro: false, pa: null };
  lp = creaLifepak({ energia: 200 });
  n = { spiega: el('div') };

  const vista = el('div.view.lp-pagina', {}, [
    el('div.view-head', {}, [
      el('h1', { text: 'LIFEPAK 15' }),
      el('p', { text: 'Il monitor di bordo. Collega gli elettrodi, metti il saturimetro, misura la pressione: ogni numero compare quando il suo cavo è collegato, come sul dispositivo.' }),
    ]),
    el('div.lp-banco', {}, [
      el('div.lp-strumento', {}, [lp.schermo, comandi()]),
      el('section.card.lp-lato', {}, [sceltaRitmo(), n.spiega]),
    ]),
    el('div.grid.g-2even', {}, [schedaToni(), schedaEcg12()]),
  ]);

  mount(n.spiega, spiegazione(stato.ritmo));
  ridisegna();
  ansaOra = setInterval(ridisegna, 1000);
  return vista;
}

export function destroy() {
  clearInterval(ansaOra);
  clearTimeout(attesaNibp);
  ansaOra = null;
  attesaNibp = null;
  lp?.distruggi();
  lp = null;
  chiudiSchede();
  stato = null;
  n = null;
}
```

- [ ] **Step 5: La pagina in `bordo.css`**

In fondo a `assets/css/bordo.css`:

```css
/* ============================== LIFEPAK ============================== */
.lp-banco { display: grid; gap: var(--sp-4); align-items: start; margin-bottom: var(--sp-4); }
@media (min-width: 1000px) {
  .lp-banco { grid-template-columns: minmax(0, 1.25fr) minmax(0, .75fr); }
}
.lp-strumento { display: grid; gap: var(--sp-3); min-width: 0; }
.lp-comandi { display: flex; flex-wrap: wrap; gap: var(--sp-2); }
.lp-comandi .btn { flex: 1 1 auto; }

.lp-lato legend.card-titolo { margin-bottom: var(--sp-2); }
.lp-spiega { margin-top: var(--sp-4); }
.lp-spiega h3 { margin: var(--sp-3) 0 var(--sp-2); font-size: var(--fs-md); }
.lp-spiega p { color: var(--ink-2); font-size: var(--fs-sm); }
.lp-spiega .lp-insegna { color: var(--ink); }

.lp-scarica {
  display: grid; gap: var(--sp-2); margin-top: var(--sp-4); padding-top: var(--sp-3);
  border-top: 1px solid var(--line-2); font-size: var(--fs-sm);
}
.lp-scarica input[type=range] { width: 100%; accent-color: var(--cri-pieno); }
.lp-scarica .meter i[data-livello="alto"] { background: var(--phos); }
.lp-scarica .meter i[data-livello="medio"] { background: var(--amber); }
.lp-scarica .meter i[data-livello="basso"] { background: var(--cri); }
.lp-scarica-nota { margin: 0; color: var(--ink-3); }

.lp-riga { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-2) var(--sp-3); margin-top: var(--sp-3); }
.lp-riga label { font-size: var(--fs-sm); font-weight: 600; color: var(--ink-2); }
.lp-cursore { width: min(180px, 100%); accent-color: var(--blue); }
.lp-valore { color: var(--blue); font-weight: 600; }
.lp-nota { margin: 0 0 var(--sp-3); color: var(--ink-3); font-size: var(--fs-sm); }
.lp-riga + .lp-nota { margin: var(--sp-3) 0 0; }
```

- [ ] **Step 6: `lifepak.css` — il carattere del dispositivo e il foglio dell'ECG**

Sostituzioni esatte:
1. `  overflow: hidden; font-family: var(--mono);` → `  overflow: hidden; font-family: var(--body);`
2. `.ecg-testa b { font-family: var(--disp); text-transform: uppercase; letter-spacing: .08em; }` → `.ecg-testa b { font-weight: 650; }`
3. `.ecg-testa span { color: var(--ink-3); font-family: var(--mono); font-size: var(--fs-xs); }` → `.ecg-testa span { color: var(--ink-3); font-size: var(--fs-xs); }`
4. ```css
.ecg-referto .t {
  font-family: var(--mono); font-size: 9.5px; letter-spacing: .18em;
  text-transform: uppercase; color: var(--amber); margin-bottom: 6px;
}
   ```
   →
   ```css
.ecg-referto .t { margin-bottom: 6px; font-size: var(--fs-sm); font-weight: 650; color: var(--ink); }
   ```

- [ ] **Step 7: La cache**

`sw.js`: dopo `'./assets/js/modules/monitor.js',` aggiungere `'./assets/js/modules/monitor-schede.js',`.

- [ ] **Step 8: Suite**

Run: `node --test tests/*.test.mjs`
Expected: PASS — 458 test, 0 fail.

---

### Task 11: I ritmi negli Esercizi

Esercizi › Ritmi (`#/ritmi`): il tracciato scorre, si dice che ritmo è fra gli otto, e poi il respiro — normale, alterato o agonico — che dal monitor trasloca qui. La traccia ha lo stesso colore per tutti i ritmi: sul monitor vero la FV non è rossa, e prima il colore suggeriva la risposta. Il conto vale per la visita (decisione 1b).

**Files:**
- Create: `assets/js/core/quiz-ritmi.js`, `tests/quiz-ritmi.test.mjs`, `assets/js/modules/ritmi.js`, `assets/css/esercizi.css`
- Modify: `assets/js/core/sezioni.js`, `tests/sezioni.test.mjs`, `assets/js/main.js`, `assets/css/modules.css` (via il blocco 3), `index.html`, `sw.js`

- [ ] **Step 1: Scrivere il test che fallisce**

`tests/quiz-ritmi.test.mjs`:

```js
/* =====================================================================
   Collaudo del giro dei ritmi: il ritmo dopo non è mai quello appena
   visto, e il conto si dice in italiano. Il casuale si passa da fuori,
   così il test non dipende dalla fortuna.
   ===================================================================== */

import test from 'node:test';
import assert from 'node:assert/strict';

import { prossimoRitmo, segna, bilancio, CONTO_INIZIALE } from '../assets/js/core/quiz-ritmi.js';

const CHIAVI = ['sinusale', 'fv', 'asistolia'];

test('il ritmo dopo non è mai quello appena visto', () => {
  for (let i = 0; i < 20; i += 1) {
    const r = prossimoRitmo(CHIAVI, 'fv', () => i / 20);
    assert.notEqual(r, 'fv');
    assert.ok(CHIAVI.includes(r));
  }
});

test('anche col casuale al limite resta dentro l\'elenco', () => {
  assert.equal(prossimoRitmo(CHIAVI, null, () => 0.999999), 'asistolia');
  assert.equal(prossimoRitmo(CHIAVI, null, () => 0), 'sinusale');
});

test('con un ritmo solo, è quello', () => {
  assert.equal(prossimoRitmo(['fv'], 'fv', () => 0.5), 'fv');
});

test('il conto è un oggetto nuovo a ogni risposta', () => {
  const uno = segna(CONTO_INIZIALE, true);
  const due = segna(uno, false);
  assert.deepEqual(CONTO_INIZIALE, { viste: 0, giuste: 0 });
  assert.deepEqual(uno, { viste: 1, giuste: 1 });
  assert.deepEqual(due, { viste: 2, giuste: 1 });
});

test('il bilancio si dice in italiano', () => {
  assert.equal(bilancio(CONTO_INIZIALE), 'Ancora nessuna risposta');
  assert.equal(bilancio({ viste: 1, giuste: 1 }), '1 giusta su 1');
  assert.equal(bilancio({ viste: 4, giuste: 3 }), '3 giuste su 4');
  assert.equal(bilancio({ viste: 2, giuste: 0 }), '0 giuste su 2');
});
```

- [ ] **Step 2: Farlo fallire**

Run: `node --test tests/quiz-ritmi.test.mjs`
Expected: FAIL — `Cannot find module '…/core/quiz-ritmi.js'`.

- [ ] **Step 3: Scrivere `assets/js/core/quiz-ritmi.js`**

```js
/* =====================================================================
   quiz-ritmi.js — il giro del riconoscimento dei ritmi. Puro.

   Il ritmo dopo non è mai quello appena visto: due FV di fila sembrano
   un difetto, non una domanda. Il conto vale per la visita e basta
   (specifica del rinnovo, decisione 1b).
   ===================================================================== */

export const CONTO_INIZIALE = Object.freeze({ viste: 0, giuste: 0 });

/** Un ritmo a caso fra le chiavi, diverso dal precedente se si può. */
export function prossimoRitmo(chiavi, precedente = null, casuale = Math.random) {
  const scelte = chiavi.length > 1 ? chiavi.filter((k) => k !== precedente) : chiavi;
  return scelte[Math.min(scelte.length - 1, Math.floor(casuale() * scelte.length))];
}

/** Il conto dopo una risposta: un oggetto nuovo. */
export function segna(conto, giusta) {
  return { viste: conto.viste + 1, giuste: conto.giuste + (giusta ? 1 : 0) };
}

/** «3 giuste su 4». */
export function bilancio(conto) {
  if (!conto.viste) return 'Ancora nessuna risposta';
  return `${conto.giuste} ${conto.giuste === 1 ? 'giusta' : 'giuste'} su ${conto.viste}`;
}
```

Run: `node --test tests/quiz-ritmi.test.mjs`
Expected: PASS — 5 test.

- [ ] **Step 4: Scrivere `assets/js/modules/ritmi.js`**

```js
/* =====================================================================
   ritmi.js — riconoscere un ritmo dal tracciato, e un respiro dal
   torace.

   Il ritmo si sceglie a caso (core/quiz-ritmi.js) e la traccia ha lo
   stesso colore per tutti: sul monitor vero la fibrillazione non è
   rossa, e un colore per ritmo suggerirebbe la risposta. Il conto vale
   per questa visita e basta (decisione 1b del rinnovo).
   ===================================================================== */

import { el, mount } from '../core/dom.js';
import { icon } from '../core/ui.js';
import { createScope, createBreathScope, RHYTHMS, RHYTHM_KEYS, BREATHS } from '../core/waveform.js';
import { prossimoRitmo, segna, bilancio, CONTO_INIZIALE } from '../core/quiz-ritmi.js';

/* Il verde della traccia ECG del LIFEPAK, uguale per ogni ritmo. */
const TRACCIA = '#3BD44A';
const NOMI_RESPIRO = { normale: 'Normale', bradipnea: 'Bradipnea', dispnea: 'Dispnea', gasping: 'Gasping' };

let scope = null;
let respiro = null;
let n = null;
let domanda = null;
let conto = CONTO_INIZIALE;

/* ------------------------------- ritmo ------------------------------ */
function nuovaDomanda() {
  domanda = prossimoRitmo(RHYTHM_KEYS, domanda);
  scope.setRhythm(domanda, TRACCIA);
  n.scelte.forEach((b) => {
    b.disabled = false;
    delete b.dataset.esito;
  });
  mount(n.esito, el('p.rit-invito', { text: 'Guarda il tracciato e scegli.' }));
  n.ancora.hidden = true;
}

function rispondi(chiave) {
  const giusta = chiave === domanda;
  conto = segna(conto, giusta);
  const r = RHYTHMS[domanda];
  n.scelte.forEach((b) => {
    b.disabled = true;
    if (b.dataset.r === domanda) b.dataset.esito = 'giusta';
    else if (b.dataset.r === chiave) b.dataset.esito = 'sbagliata';
  });
  mount(n.esito,
    el(`span.badge.${giusta ? 'b-ok' : 'b-shock'}`, { text: giusta ? 'Giusto' : 'Sbagliato' }),
    el('h3', { text: r.label }),
    el('p', { text: r.desc }),
    el('p.rit-insegna', { text: r.teach }));
  n.conto.textContent = bilancio(conto);
  n.ancora.hidden = false;
  n.ancora.focus();
}

function schedaRitmo() {
  const canvas = el('canvas.scope', { 'aria-label': 'Tracciato ECG da riconoscere' });
  const scelte = RHYTHM_KEYS.map((k) => el('button.btn.rit-scelta', {
    type: 'button', 'data-r': k, onclick: () => rispondi(k),
  }, [RHYTHMS[k].short]));
  const ancora = el('button.btn.pri', { type: 'button', hidden: true, onclick: nuovaDomanda }, [icon('refresh'), 'Un altro']);
  n = {
    ...n,
    scelte,
    ancora,
    esito: el('div.rit-esito', { 'aria-live': 'polite' }),
    conto: el('span.rit-conto', { text: bilancio(conto) }),
  };

  queueMicrotask(() => {
    scope = createScope(canvas, { kind: 'sinusale', speed: 150, amp: 1.15, color: TRACCIA });
    nuovaDomanda();
  });

  return el('section.card.rit', {}, [
    el('h2.card-titolo', { text: 'Che ritmo è?' }),
    canvas,
    el('div.rit-scelte', {}, scelte),
    n.esito,
    el('div.rit-piede', {}, [n.conto, el('span.spacer'), ancora]),
  ]);
}

/* ------------------------------ respiro ----------------------------- */
function schedaRespiro() {
  const canvas = el('canvas.scope.sm', { 'aria-label': 'Tracciato del respiro' });
  const info = el('div.rit-respiro-info');

  function mostra(k) {
    respiro.setMode(k);
    const b = BREATHS[k];
    const tono = b.verdict === 'ok' ? 'b-ok' : (b.verdict === 'alarm' ? 'b-shock' : 'b-warn');
    mount(info,
      el('div.row', {}, [
        el(`span.badge.${tono}`, { text: b.label }),
        el('span.badge.b-no', { text: `circa ${b.rate} atti al minuto` }),
      ]),
      el('p', { text: b.desc }),
      el('h3', { text: 'Come lo riconosci' }),
      el('ul', {}, b.signs.map((s) => el('li', { html: s }))),
      el(`div.rit-cosafai${b.verdict === 'alarm' ? '.allarme' : ''}`, {}, [
        el('b', { text: 'Cosa fai' }),
        el('p', { text: b.action }),
      ]));
  }

  const voci = Object.keys(BREATHS).map((k) => el('label', {}, [
    el('input', {
      type: 'radio', name: 'rit-respiro', value: k, checked: k === 'normale' || undefined,
      onchange: () => mostra(k),
    }),
    NOMI_RESPIRO[k] || k,
  ]));

  queueMicrotask(() => {
    respiro = createBreathScope(canvas, { mode: 'normale' });
    mostra('normale');
  });

  return el('section.card.rit', {}, [
    el('h2.card-titolo', { text: 'Il respiro: normale, alterato o agonico?' }),
    el('fieldset', {}, [el('legend.sr-only', { text: 'Il respiro da guardare' }), el('div.scelte', {}, voci)]),
    canvas,
    info,
  ]);
}

/* ------------------------------- vista ------------------------------ */
export function render() {
  conto = CONTO_INIZIALE;
  domanda = null;
  n = {};
  return el('div.view.rit-pagina', {}, [
    el('div.view-head', {}, [
      el('h1', { text: 'Ritmi e respiro' }),
      el('p', { text: 'Il tracciato scorre, tu dici che ritmo è. Poi il respiro: si riconosce guardando il torace, prima ancora di contare.' }),
    ]),
    el('div.grid.g-2even', {}, [schedaRitmo(), schedaRespiro()]),
  ]);
}

export function destroy() {
  scope?.destroy();
  respiro?.destroy();
  scope = null;
  respiro = null;
  n = null;
}
```

- [ ] **Step 5: Scrivere `assets/css/esercizi.css`**

```css
/* =====================================================================
   ESERCIZI — le carte, i ritmi, gli scenari a domande.
   ===================================================================== */

/* =============================== ritmi =============================== */
/* I tracciati: altezze in pixel, mai in percentuale (trappola già
   pagata, tests/stili.test.mjs). */
.scope { width: 100%; height: 210px; display: block; background: var(--scope-bg); border-radius: var(--r-md); }
.scope.sm { height: 128px; }

.rit { display: grid; gap: var(--sp-3); align-content: start; }
.rit-scelte { display: grid; grid-template-columns: repeat(auto-fill, minmax(7.5em, 1fr)); gap: 6px; }
/* Dopo la risposta i bottoni si spengono, ma il giusto e lo sbagliato
   restano pieni: è lì che si guarda. */
.rit-scelta[data-esito="giusta"] { opacity: 1; background: var(--phos-soft); border-color: var(--phos); color: var(--phos); }
.rit-scelta[data-esito="sbagliata"] { opacity: 1; background: var(--cri-soft); border-color: var(--cri); color: var(--cri); }

.rit-esito { min-height: 2.5em; }
.rit-esito h3 { margin: var(--sp-2) 0 var(--sp-1); font-size: var(--fs-md); }
.rit-esito p { margin: 0 0 var(--sp-2); color: var(--ink-2); font-size: var(--fs-sm); }
.rit-esito .rit-insegna { color: var(--ink); }
.rit-invito { color: var(--ink-3); }
.rit-piede { display: flex; align-items: center; gap: var(--sp-3); }
.rit-conto { font-size: var(--fs-sm); color: var(--ink-3); }

.rit-respiro-info p { color: var(--ink-2); font-size: var(--fs-sm); }
.rit-respiro-info h3 { margin: var(--sp-3) 0 var(--sp-1); font-size: var(--fs-base); }
.rit-respiro-info ul { margin: 0 0 var(--sp-3); padding-left: 1.2em; color: var(--ink-2); font-size: var(--fs-sm); }
.rit-cosafai { padding: var(--sp-3) var(--sp-4); border-radius: var(--r-md); background: var(--phos-soft); }
.rit-cosafai.allarme { background: var(--cri-soft); }
.rit-cosafai b { display: block; margin-bottom: 4px; }
.rit-cosafai p { margin: 0; color: var(--ink); }

@media (max-width: 900px) {
  .scope { height: 158px; }
  .scope.sm { height: 110px; }
}
```

- [ ] **Step 6: Togliere il blocco 3 da `modules.css`**

Togliere dalla riga `/* =========================== 3. MONITOR ============================= */` fino alla riga prima di `/* ========================= 4. SIMULAZIONI =========================== */`.

- [ ] **Step 7: Le sezioni, la rotta, il foglio, la cache — test prima**

In `tests/sezioni.test.mjs`, nel test «l'intervento sta nel turno…», dopo `assert.equal(sezioneDi('ripasso').chiave, 'esercizi');` aggiungere:
```js
  assert.equal(sezioneDi('ritmi').chiave, 'esercizi');
```
Run: `node --test tests/sezioni.test.mjs` → FAIL.

In `assets/js/core/sezioni.js` sostituire
```js
    voci: [{ rotta: 'ripasso', etichetta: 'Carte' }, { rotta: 'scenari', etichetta: 'Scenari a domande' }],
```
con
```js
    voci: [
      { rotta: 'ripasso', etichetta: 'Carte' },
      { rotta: 'ritmi', etichetta: 'Ritmi' },
      /* «Scenari» e non «Scenari a domande»: tre voci in un selettore
         largo 366 punti, e la pagina dice già cosa sono. */
      { rotta: 'scenari', etichetta: 'Scenari' },
    ],
```

In `main.js`, dopo `defineRoute('ripasso', () => import('./modules/ripasso.js'));` aggiungere:
```js
defineRoute('ritmi', () => import('./modules/ritmi.js'));
```

`index.html`: dopo `<link rel="stylesheet" href="./assets/css/bordo.css">` aggiungere `<link rel="stylesheet" href="./assets/css/esercizi.css">`.
`sw.js`: dopo `'./assets/css/bordo.css',` aggiungere `'./assets/css/esercizi.css',`; dopo `'./assets/js/core/preferenze.js',` aggiungere `'./assets/js/core/quiz-ritmi.js',`; dopo `'./assets/js/modules/ripasso.js',` aggiungere `'./assets/js/modules/ritmi.js',`.

- [ ] **Step 8: Suite**

Run: `node --test tests/*.test.mjs`
Expected: PASS — 463 test, 0 fail.

---

### Task 12: Le carte

Esercizi › Carte: i tre gruppi diventano un selettore a segmenti (radio), la carta perde il filetto rosso a lato e l'etichetta in maiuscoletto, la risposta si legge in serif come il manuale.

**Files:**
- Rewrite: `assets/js/modules/ripasso.js`
- Modify: `assets/js/data/carte.js`, `assets/css/esercizi.css`, `assets/css/modules.css` (via il blocco 5)

- [ ] **Step 1: Le etichette dei gruppi**

`grep -rn "Tutto il mazzo\|Domande di autoverifica" assets tests` → solo `assets/js/data/carte.js`. Lì sostituire
```js
  { id: 'tutte', label: 'Tutto il mazzo', filtro: () => true },
  { id: 'chiave', label: 'Punti chiave', filtro: (c) => !c.parte },
  { id: 'esame', label: 'Domande di autoverifica', filtro: (c) => Boolean(c.parte) },
```
con
```js
  /* Etichette corte: stanno in un selettore a tre segmenti sul telefono. */
  { id: 'tutte', label: 'Tutte', filtro: () => true },
  { id: 'chiave', label: 'Punti chiave', filtro: (c) => !c.parte },
  { id: 'esame', label: 'Autoverifica', filtro: (c) => Boolean(c.parte) },
```

- [ ] **Step 2: Riscrivere `assets/js/modules/ripasso.js`**

```js
/* =====================================================================
   ripasso.js — le carte: un giro mescolato ogni volta.

   Fino alla 1.16 le carte si ricordavano di te: scatole di Leitner,
   scadenze, «da ripassare oggi». Safari però cancella i dati di un sito
   dopo sette giorni senza visite, e un mazzo che si azzera senza dirlo
   promette quello che non mantiene (specifica del rinnovo, decisione
   1b). Adesso ogni visita è un giro nuovo, e dentro il giro la regola
   resta quella buona: la carta che non sai torna in fondo.
   La logica del giro sta in `core/mazzo.js`, che è pura e collaudata.
   ===================================================================== */

import { el, mount, shuffle } from '../core/dom.js';
import { icon } from '../core/ui.js';
import { navigate } from '../core/router.js';
import { CARTE, GRUPPI } from '../data/carte.js';
import { nuovoMazzo, rispondi, cartaCorrente, finito } from '../core/mazzo.js';

let mazzo = null;
let nodi = null;
let gruppo = 'tutte';

function carteDelGruppo() {
  const g = GRUPPI.find((x) => x.id === gruppo) || GRUPPI[0];
  return CARTE.filter(g.filtro);
}

function renderCarta() {
  const carta = CARTE.find((c) => c.id === cartaCorrente(mazzo));
  if (!carta) return;
  mount(nodi.meta,
    el('span', { text: carta.tema }),
    el('span', { text: `Carta ${mazzo.i + 1} di ${mazzo.coda.length}` }));
  nodi.q.textContent = carta.q;
  nodi.a.textContent = carta.a;
  nodi.a.hidden = true;
  nodi.showBtn.hidden = false;
  nodi.grade.hidden = true;
  nodi.capBtn.onclick = () => navigate('studio', carta.cap);
}

function valuta(esito) {
  mazzo = rispondi(mazzo, esito);
  nodi.count.textContent = `${mazzo.fatte} risposte`;
  if (finito(mazzo)) fineGiro();
  else renderCarta();
}

function fineGiro() {
  const n = mazzo.sbagliate;
  const bilancio = n
    ? `Hai detto «non la sapevo» ${n} ${n === 1 ? 'volta' : 'volte'}: quelle carte le hai riviste prima di finire.`
    : 'Le sapevi tutte al primo colpo.';
  mount(nodi.cardHost, el('div.fcard', {}, [
    el('p.meta', {}, [el('span', { text: 'Giro finito' })]),
    el('p.q', { text: `${mazzo.carte} carte ripassate.` }),
    el('p.a', { text: bilancio }),
  ]));
  mount(nodi.actions,
    el('button.btn.pri', { type: 'button', onclick: avvia }, [icon('refresh'), 'Un altro giro']),
    el('button.btn', { type: 'button', onclick: () => navigate('turno') }, ['Vai al turno']));
}

function avvia() {
  const carte = carteDelGruppo();
  mazzo = nuovoMazzo(carte.map((c) => c.id), shuffle);
  nodi.totale.textContent = `${carte.length} carte, mescolate a ogni giro`;
  nodi.count.textContent = '0 risposte';
  mount(nodi.cardHost, nodi.card);
  mount(nodi.actions, nodi.showBtn, nodi.grade, nodi.capBtn);
  renderCarta();
}

function sceltaGruppo() {
  return el('fieldset', {}, [
    el('legend.sr-only', { text: 'Quali carte' }),
    el('div.segmentato', {}, GRUPPI.map((g) => el('label', {}, [
      el('input', {
        type: 'radio', name: 'car-gruppo', value: g.id, checked: gruppo === g.id || undefined,
        onchange: () => { gruppo = g.id; avvia(); },
      }),
      g.label,
    ]))),
  ]);
}

export function render() {
  const meta = el('p.meta');
  const q = el('p.q', { text: '—' });
  const a = el('p.a', { hidden: true });
  const card = el('div.fcard', {}, [meta, q, a]);
  const showBtn = el('button.btn.pri', { type: 'button' }, [icon('info'), 'Mostra la risposta']);
  const grade = el('div.grade', { hidden: true }, [
    el('button.btn', { type: 'button', onclick: () => valuta('no') }, ['Non la sapevo']),
    el('button.btn', { type: 'button', onclick: () => valuta('si') }, ['La sapevo']),
  ]);
  showBtn.addEventListener('click', () => {
    a.hidden = false;
    showBtn.hidden = true;
    grade.hidden = false;
  });

  nodi = {
    meta, q, a, card, showBtn, grade,
    cardHost: el('div'),
    capBtn: el('button.btn.sm', { type: 'button' }, ['Apri il capitolo']),
    actions: el('div.grid'),
    totale: el('span'),
    count: el('span'),
  };

  const view = el('div.view.car', {}, [
    el('div.view-head', {}, [
      el('h1', { text: 'Carte' }),
      el('p', { text: 'Domande secche sui punti che vengono chiesti. Rispondi a mente, poi guarda la risposta: quella che non sapevi torna in fondo al mazzo, e la rivedi prima di finire.' }),
    ]),
    el('div.car-barra', {}, [
      sceltaGruppo(),
      el('div.car-conta', {}, [
        nodi.totale,
        el('span.spacer'),
        nodi.count,
        el('button.btn.sm', { type: 'button', onclick: avvia }, [icon('refresh'), 'Rimescola']),
      ]),
    ]),
    el('div.drill', {}, [nodi.cardHost, nodi.actions]),
  ]);

  queueMicrotask(avvia);
  return view;
}

export function destroy() {
  mazzo = null;
  nodi = null;
}
```

- [ ] **Step 3: Togliere il blocco 5 da `modules.css`**

Togliere dalla riga `/* =========================== 5. RIPASSO ============================= */` fino alla riga prima di `/* riquadri di contesto dentro i passi degli scenari a domande */` (va via anche `/* quiz a risposta multipla */` con `.quizcard`, che nessuno usa più).

- [ ] **Step 4: Le carte in `esercizi.css`**

In fondo a `assets/css/esercizi.css`:

```css
/* =============================== carte =============================== */
.car { max-width: 760px; }
.car-barra { display: grid; gap: var(--sp-3); margin-bottom: var(--sp-4); }
.car-conta { display: flex; align-items: center; gap: var(--sp-3); flex-wrap: wrap; font-size: var(--fs-sm); color: var(--ink-3); }

.drill { display: grid; gap: var(--sp-4); }
.fcard {
  display: flex; flex-direction: column; justify-content: center;
  min-height: 260px; padding: var(--sp-6) var(--sp-5);
  background: var(--surface); border: 1px solid var(--line); border-radius: var(--r-lg);
  box-shadow: var(--shadow-1);
}
.fcard .meta { display: flex; gap: var(--sp-3); flex-wrap: wrap; margin: 0 0 var(--sp-3); font-size: var(--fs-sm); color: var(--ink-3); }
.fcard .q { margin: 0; font-size: var(--fs-lg); line-height: 1.4; font-weight: 550; text-wrap: pretty; }
/* la risposta si legge come il manuale */
.fcard .a {
  margin: var(--sp-4) 0 0; padding-top: var(--sp-4); border-top: 1px solid var(--line);
  font-family: var(--serif); font-size: var(--fs-md); line-height: 1.55; color: var(--ink-2);
  animation: fade .2s var(--ease);
}
.grade { display: grid; grid-template-columns: repeat(2, 1fr); gap: var(--sp-2); }
.grade .btn { justify-content: center; }

@media (max-width: 900px) {
  .fcard { padding: var(--sp-5) var(--sp-4); min-height: 200px; }
  .fcard .q { font-size: var(--fs-md); }
}
@media (max-height: 480px) and (orientation: landscape) {
  .fcard { min-height: 150px; }
}
```

- [ ] **Step 5: Suite**

Run: `node --test tests/*.test.mjs`
Expected: PASS — 463 test, 0 fail.

---

### Task 13: Gli scenari a domande

Il motore vecchio resta com'è (sparisce a forza di conversioni, e `scenari.js` è già oltre le 800 righe: si cambiano solo parole). Via «il banco vecchio, a otto passi», etichette con la maiuscola, i fogli col porting. Il monitor a tessere (`.pmon`, `.vitals`, `.vit`), che serve anche all'intervento, trasloca in `intervento.css`.

**Files:**
- Modify: `assets/js/modules/scenari.js`, `assets/css/esercizi.css`, `assets/css/intervento.css`, `assets/css/modules.css`

- [ ] **Step 1: Le parole di `scenari.js`**

Sostituzioni esatte:
1. `        el('div.t', { text: 'quello che dici, per esteso' }),` → `        el('div.t', { text: 'Quello che dici, per esteso' }),`
2. `      el('div.t', { text: 'come si sviluppa l\'intervento' }),` → `      el('div.t', { text: 'Come si sviluppa l\'intervento' }),`
3. `      el('div.t', { text: 'chiave di lettura' }),` → `      el('div.t', { text: 'Chiave di lettura' }),`
4. `      el('div.t', { text: 'la trappola' }),` → `      el('div.t', { text: 'La trappola' }),`
5. `      el('div.t', { text: 'il ragguaglio, come lo diresti' }),` → `      el('div.t', { text: 'Il ragguaglio, come lo diresti' }),`
6. `      el('div.t', { text: 'codice corretto' }),` → `      el('div.t', { text: 'Il codice giusto' }),`
7. `      el('div.t', { text: 'da rileggere sul manuale' }),` → `      el('div.t', { text: 'Da rileggere sul manuale' }),`
8. Nella vista dello scenario:
   ```js
      el('h2', { text: 'Scenari a domande' }),
      el('p', { text: 'Il banco vecchio, a otto passi. Il monitor a lato resta sempre visibile: parametri, cronometro della primaria e diario delle azioni. Alla fine il debriefing ti dice dove hai sbagliato e perché.' }),
   ```
   →
   ```js
      el('h1', { text: 'Scenari a domande' }),
      el('p', { text: 'Otto passi con le domande a scelta, dalla chiamata al ragguaglio. Il monitor a lato resta sempre visibile: parametri, cronometro della primaria e diario delle azioni. Alla fine il debriefing ti dice dove hai sbagliato e perché.' }),
   ```
9. In `vistaElenco`:
   ```js
      el('h2', { text: 'Scenari a domande' }),
      el('p', { text: 'Il banco vecchio, a otto passi con le domande a scelta. Ne restano cinque: spariscono man mano che li portiamo sul motore a tempo.' }),
   ```
   →
   ```js
      el('h1', { text: 'Scenari a domande' }),
      el('p', { text: `Otto passi con le domande a scelta, dalla chiamata al ragguaglio. Sono ${SCENARI.length}, e uno alla volta diventano missioni del turno.` }),
   ```

`grep -n "banco\|motore a tempo" assets/js/modules/scenari.js` → solo commenti (righe che cominciano con `/*`, `*` o `//`), nessun testo in `text:`.

- [ ] **Step 2: Il monitor a tessere in `intervento.css`**

Da `assets/css/modules.css` togliere dalla riga `/* --- monitor paziente (pannello laterale) --- */` fino alla riga prima di `/* --- log / diario dell'intervento --- */`.

In `assets/css/intervento.css`, subito prima del blocco `/* ------------------------------- diario ---------------------------- */`, aggiungere:

```css
/* ------------------- il monitor del paziente a tessere -------------- */
/* Serve all'intervento e agli scenari a domande: stava in modules.css.
   Le tessere toccabili rilevano un parametro; quelle di `.rilevazioni`
   (lifepak.css) sono la versione chiara, fuori dallo schermo nero. */
.pmon { background: var(--scope-bg); border: 1px solid var(--line); border-radius: var(--r-lg); overflow: hidden; }
.pmon-head {
  display: flex; align-items: center; gap: var(--sp-2); padding: 9px 12px;
  border-bottom: 1px solid var(--line); font-size: var(--fs-xs); color: var(--ink-3);
}
.pmon-head .live { width: 7px; height: 7px; border-radius: 50%; background: var(--cri); animation: blip 1.1s infinite; }
@keyframes blip { 0%, 100% { opacity: 1; } 50% { opacity: .2; } }
.pmon canvas { display: block; width: 100%; height: 96px; }

.vitals { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1px; background: var(--line); }
.vit {
  position: relative; padding: 9px 8px 10px; text-align: left; cursor: pointer;
  background: var(--scope-bg); border: 0; transition: background .14s var(--ease);
}
.vit:hover { background: #0D141A; }
.vit .k { display: flex; gap: 4px; align-items: center; font-size: var(--fs-xs); font-weight: 600; color: var(--ink-3); }
.vit .v { margin-top: 2px; font-size: 22px; font-weight: 650; line-height: 1.15; color: #3B4A56; }
.vit .u { margin-left: 3px; font-size: 10px; color: var(--ink-3); }
.vit .ref { margin-top: 1px; font-size: 10px; color: #4A5A66; }
.vit.on .v { color: #DDE9F0; }
.vit.warn .v { color: var(--amber); }
.vit.alarm .v { color: var(--cri); }
.vit.alarm::after {
  content: ''; position: absolute; inset: 0; border: 1px solid var(--cri);
  pointer-events: none; animation: alarmpulse 1.6s infinite;
}
@keyframes alarmpulse { 0%, 100% { opacity: .85; } 50% { opacity: .25; } }
.vit .busy {
  position: absolute; left: 8px; right: 8px; bottom: 5px; height: 2px;
  background: var(--line); overflow: hidden; border-radius: 2px;
}
.vit .busy i { display: block; height: 100%; background: var(--phos); width: 0; }

.pmon-foot {
  display: flex; gap: var(--sp-3); align-items: center; flex-wrap: wrap;
  padding: 9px 12px; border-top: 1px solid var(--line);
  font-size: var(--fs-xs); color: var(--ink-3);
}
.pmon-foot b { color: var(--phos); font-size: var(--fs-base); }
.pmon-foot .over b { color: var(--cri); }

@media (max-width: 900px) {
  .pmon canvas { height: 48px; }
  .pmon-head { padding: 6px 10px; }
  .vit { padding: 7px 7px 8px; }
  .vit .v { font-size: 19px; }
  .vit .ref { display: none; }
  .pmon-foot { padding: 7px 10px; }
}
/* schermi molto stretti (iPhone SE e simili) */
@media (max-width: 380px) {
  .vitals { grid-template-columns: repeat(2, 1fr); }
}
/* telefono in orizzontale: il monitor non resta appiccicato in alto */
@media (max-height: 480px) and (orientation: landscape) {
  .pmon { position: static; }
}
```

Nel blocco `@media (max-width: 819px)` più sotto, il commento
```css
  /* mobile.css nasconde `.vit .ref` per il monitor vecchio (a parità di
     specificità vince perché carica dopo): qui la tessera non ancora
     rilevata ci scrive il gesto da fare, e su un telefono è l'unico
     punto dove si legge — il `title` al tocco non compare mai. Un
     selettore più specifico rivince senza toccare quel file. */
```
diventa
```css
  /* Più su, sul telefono, `.vit .ref` sparisce: qui invece la tessera
     non ancora rilevata ci scrive il gesto da fare, e su un telefono è
     l'unico punto dove si legge — il `title` al tocco non compare mai.
     Il selettore più specifico rivince. */
```

- [ ] **Step 3: Il resto degli scenari in `esercizi.css`**

Da `assets/css/modules.css` togliere:
- dalla riga `/* ========================= 4. SIMULAZIONI =========================== */` fino alla riga prima di `/* --- log / diario dell'intervento --- */` (dopo lo Step 2 sono contigue: va via la testata e la prima metà);
- dalla riga `/* --- log / diario dell'intervento --- */` fino alla riga prima di `/* --- debriefing --- */`;
- dalla riga `/* setup scenario */` fino alla riga prima del primo commento che segue (dopo il Task 12 è `/* riquadri di contesto dentro i passi degli scenari a domande */`);
- dalla riga `/* riquadri di contesto dentro i passi degli scenari a domande */` fino alla riga prima di `/* il ragguaglio per esteso, da leggere ad alta voce */`;
- dalla riga `/* il ragguaglio per esteso, da leggere ad alta voce */` fino alla riga prima della testata della LOBBY.

In fondo a `assets/css/esercizi.css`:

```css
/* ========================= scenari a domande ========================= */
/* Il motore vecchio, a otto passi con le domande. Cala a ogni scenario
   convertito: quando arriva a zero, questo pezzo se ne va con lui. */
.simbar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--sp-3); }
.simbar .sim-filters { flex: 1 1 auto; }
.simbar-head { flex: 0 0 auto; order: 2; margin-left: auto; }
.filtri-toggle { display: none; }

.sim { display: grid; gap: var(--sp-4); align-items: start; }
@media (min-width: 1080px) { .sim { grid-template-columns: minmax(0, 1fr) 348px; } }
.sim-panel { position: sticky; top: 68px; display: grid; gap: var(--sp-3); }
@media (max-width: 1079px) { .sim-panel { position: static; } }

/* la chiamata della centrale: un riquadro pieno, senza filetto a lato */
.dispatch {
  padding: var(--sp-4); border-radius: var(--r-md); background: var(--blue-soft);
  font-size: var(--fs-sm); line-height: 1.6; color: var(--ink);
}
.dispatch .hdr {
  display: flex; gap: var(--sp-3); align-items: center; flex-wrap: wrap;
  margin-bottom: var(--sp-2); font-weight: 650; color: var(--blue);
}
.dispatch .hdr .t { color: var(--ink-3); font-weight: 500; }

.obs { display: grid; gap: var(--sp-3); margin-top: var(--sp-4); }
@media (min-width: 760px) { .obs { grid-template-columns: 1fr 1fr; } }
.obs .box {
  padding: var(--sp-3) var(--sp-4); border-radius: var(--r-md);
  background: var(--surface-2); border: 1px solid var(--line);
}
.obs .box p { margin: 0; color: var(--ink-2); font-size: var(--fs-sm); }

.step { margin-top: var(--sp-5); animation: fade .2s var(--ease); }
.step-head { display: flex; align-items: baseline; gap: var(--sp-3); flex-wrap: wrap; }
.step-num { font-size: var(--fs-sm); font-weight: 650; color: var(--cri); }
.step h3 { margin: 2px 0 3px; }
.step .sub { margin: 0 0 var(--sp-3); color: var(--ink-3); font-size: var(--fs-sm); }

.opts { display: grid; gap: var(--sp-2); }
.opt {
  position: relative; width: 100%; text-align: left; cursor: pointer;
  padding: 12px 15px 12px 44px; border-radius: var(--r-md);
  background: var(--surface); border: 1px solid var(--line-forte); color: var(--ink);
  font: inherit; font-size: var(--fs-base); line-height: 1.45;
  transition: border-color .14s var(--ease), background .14s var(--ease);
}
.opt::before {
  content: attr(data-key); position: absolute; left: 12px; top: 11px;
  width: 21px; height: 21px; display: grid; place-items: center;
  border: 1px solid var(--line-forte); border-radius: var(--r-sm);
  font-size: var(--fs-xs); color: var(--ink-3);
}
.opt:hover { border-color: var(--ink-3); }
.opt.good { border-color: var(--phos); background: var(--phos-soft); }
.opt.good::before { border-color: var(--phos); color: var(--phos); content: '✓'; }
.opt.bad { border-color: var(--cri); background: var(--cri-soft); }
.opt.bad::before { border-color: var(--cri); color: var(--cri); content: '✕'; }
.opt.chosen { box-shadow: inset 0 0 0 1px currentColor; }
.opt .why {
  display: block; margin-top: 7px; padding-top: 7px; border-top: 1px solid var(--line-2);
  font-size: var(--fs-sm); color: var(--ink-3);
}
.opt.good .why { color: var(--phos); }
.opt.bad .why { color: var(--cri); }

/* il diario dell'intervento */
.simlog { max-height: 216px; overflow-y: auto; display: grid; gap: 5px; }
.simlog .e {
  display: grid; grid-template-columns: 44px 1fr; gap: var(--sp-2);
  padding-bottom: 5px; border-bottom: 1px solid var(--line-2);
  font-size: var(--fs-sm); color: var(--ink-2); line-height: 1.4;
}
.simlog .e .t { font-size: var(--fs-xs); color: var(--ink-3); }
.simlog .e.ok { color: var(--phos); }
.simlog .e.ko { color: var(--cri); }

/* SAMPLE e OPQRST */
.sample { display: grid; grid-template-columns: repeat(auto-fit, minmax(168px, 1fr)); gap: var(--sp-2); }
.sq {
  padding: 10px 13px; text-align: left; cursor: pointer;
  background: var(--surface); border: 1px solid var(--line-forte); border-radius: var(--r-md);
  color: var(--ink); font: inherit; font-size: var(--fs-sm); transition: .14s var(--ease);
}
.sq:hover { border-color: var(--ink-3); }
.sq.asked { border-color: var(--blue); background: var(--blue-soft); }
.sq .h { display: flex; align-items: baseline; gap: 8px; }
.sq .h b { font-size: var(--fs-lg); font-weight: 700; color: var(--blue); }
.sq .h span { color: var(--ink-3); font-size: var(--fs-sm); }
.sq .a { display: block; margin-top: 6px; color: var(--ink-2); font-size: var(--fs-sm); line-height: 1.45; }

/* la scelta dello scenario (anche nella lobby, «Scelgo io») */
.pickgrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: var(--sp-2); }
.pickcard {
  padding: var(--sp-3) var(--sp-4); text-align: left; cursor: pointer;
  background: var(--surface); border: 1px solid var(--line-forte); border-radius: var(--r-md);
  color: var(--ink); font: inherit; transition: .14s var(--ease);
}
.pickcard:hover { border-color: var(--ink-3); }
.pickcard[aria-pressed="true"] { border-color: var(--cri); background: var(--cri-soft); }
.pickcard b { display: block; font-size: var(--fs-md); font-weight: 650; }
.pickcard span { display: block; margin-top: 3px; font-size: var(--fs-sm); color: var(--ink-3); line-height: 1.4; }

/* i riquadri di contesto dentro i passi: pieni, senza filetto a lato */
.box.arrivo, .box.situazione {
  margin-bottom: var(--sp-3); padding: var(--sp-3) var(--sp-4);
  border-radius: var(--r-md); background: var(--blue-soft);
}
.box.situazione { background: var(--cri-soft); }
.box.arrivo p, .box.situazione p { margin: 0; color: var(--ink); font-size: var(--fs-base); line-height: 1.6; }
.box.situazione .lbl { margin-bottom: 6px; }

/* il ragguaglio per esteso, da leggere ad alta voce */
.copione { margin-top: var(--sp-4); padding: var(--sp-4); border-radius: var(--r-md); background: var(--phos-soft); }
.copione .t { margin-bottom: 8px; font-weight: 650; color: var(--phos); }
.copione p { margin: 0; font-family: var(--serif); font-size: var(--fs-md); line-height: 1.6; color: var(--ink); }
.copione .copione-nota { margin-top: 10px; font-family: var(--body); font-size: var(--fs-sm); color: var(--ink-3); font-style: italic; }

@media (max-width: 900px) {
  .simbar { display: block; }
  .simbar-head { display: flex; margin-left: 0; }
  .simbar-head .btn { flex: 1; justify-content: center; }
  .filtri-toggle { display: inline-flex; }
  .simbar .sim-filters { display: none; }
  .simbar.open .sim-filters { display: flex; margin-top: var(--sp-3); }

  /* colonna unica in flex: l'ordine si può cambiare, e il monitor
     resta appiccicato in alto mentre si scorre */
  .sim { display: flex; flex-direction: column; align-items: stretch; }
  .sim-panel { display: contents; }
  .sim > .card { order: 1; }
  .sim-panel > .card.tight { order: 2; }
  .sim .pmon {
    order: -1; position: sticky; top: 44px; z-index: 14;
    box-shadow: 0 10px 20px -14px rgba(0, 0, 0, .7);
  }

  .simlog { max-height: 170px; }
  .obs { gap: var(--sp-2); }
  .dispatch { padding: var(--sp-3); font-size: 12.5px; }
}
```

- [ ] **Step 4: Suite**

Run: `node --test tests/*.test.mjs`
Expected: PASS — 463 test, 0 fail.

---

### Task 14: Il debriefing

La pagina di fine intervento, per tutti e due i motori, in un foglio suo: le etichette in maiuscoletto diventano titoli veri (`h2.t`) con la maiuscola, i numeri prendono il carattere di tutto il resto, «da rileggere sul manuale» mostra i titoli dei capitoli invece di «Capitolo 27».

**Files:**
- Create: `assets/css/debriefing.css`
- Modify: `assets/js/modules/debriefing.js`, `assets/css/intervento.css`, `assets/css/modules.css`, `index.html`, `sw.js`

- [ ] **Step 1: `debriefing.js` — titoli e parole**

1. Dopo `import { nomeClasse } from '../data/classi-patologia.js';` aggiungere:
   ```js
   import { manualCache } from '../core/manual.js';
   ```
   e subito sotto la costante `mmss`:
   ```js
   /* Il titolo vero del capitolo, se il manuale è già caricato (main.js
      lo carica all'avvio per la ricerca); se no basta il numero. */
   function titoloCapitolo(slug) {
     const c = manualCache()?.chapters.find((x) => x.slug === slug);
     return c ? `${c.n}. ${c.title}` : `Capitolo ${slug.replace('cap-', '')}`;
   }
   ```
2. Ogni `el('div.t', { text: '…' })` diventa `el('h2.t', { text: '…' })` con la prima lettera maiuscola:
   - `'il tempo che non torna'` → `'Il tempo che non torna'`
   - `'quello che va fatto prima'` → `'Quello che va fatto prima'`
   - `'l\'ossigeno che hai dato'` → `'L\'ossigeno che hai dato'`
   - `'cosa avevi davanti'` (due volte: Edit con `replace_all`) → `'Cosa avevi davanti'`
   - `'come è andato il paziente'` → `'Com\'è andato il paziente'`
   - `'il tempo dall\'esordio'` → `'Il tempo dall\'esordio'`
   - `'quello che serviva'` → `'Quello che serviva'`
   - `'quello che hai raccolto'` → `'Quello che hai raccolto'`
   - `'quello che ha fatto danno'` → `'Quello che ha fatto danno'`
   - `'la trappola'` → `'La trappola'`
   - `'il ragguaglio, come lo diresti'` → `'Il ragguaglio, come lo diresti'`
   - `'il diario completo'` → `'Il diario completo'`
   Verifica: `grep -c "div.t'" assets/js/modules/debriefing.js` → `0`.
3. `      el('h2', { text: 'Debriefing' }),` → `      el('h1', { text: 'Debriefing' }),`
4. ```js
          text: `di ${p.ragguaglio.totale} cose che il ragguaglio dice, ${p.ragguaglio.tue} le hai davvero`,
   ```
   →
   ```js
          text: `Di ${p.ragguaglio.totale} cose che il ragguaglio dice, ${p.ragguaglio.tue} le hai davvero`,
   ```
5. Il blocco dei capitoli:
   ```js
    el('div.dbox', {}, [
      el('h2.t', { text: 'Da rileggere sul manuale' }),
      el('div.links-out', {}, (caso.capitoli || []).map((slug) => el('button.btn.sm', {
        type: 'button', onclick: () => navigate('studio', slug),
      }, [`Capitolo ${slug.replace('cap-', '')}`]))),
    ]),
   ```
   (dopo la sostituzione del punto 2 la seconda riga è già `h2.t`) →
   ```js
    el('div.dbox', {}, [
      el('h2.t', { text: 'Da rileggere sul manuale' }),
      el('ul.deb-capitoli', {}, (caso.capitoli || []).map((slug) => el('li', {}, [
        el('a', { href: `#/studio/${slug}`, text: titoloCapitolo(slug) }),
      ]))),
    ]),
   ```

- [ ] **Step 2: Scrivere `assets/css/debriefing.css`**

```css
/* =====================================================================
   DEBRIEFING — la pagina di fine intervento, per tutti e due i motori:
   com'è andata, il paziente nel tempo, quello che serviva, il
   ragguaglio. Stava divisa fra modules.css e intervento.css; le
   etichette in maiuscoletto sono diventate titoli (`h2.t`).
   ===================================================================== */
.debrief { display: grid; gap: var(--sp-3); }

/* ------------------------------ in testa ---------------------------- */
.score-hero {
  display: flex; align-items: center; gap: var(--sp-5); flex-wrap: wrap;
  padding: var(--sp-5); border-radius: var(--r-lg);
  background: var(--surface); border: 1px solid var(--line);
}
.score-ring { position: relative; width: 116px; height: 116px; flex: none; }
.score-ring svg { transform: rotate(-90deg); }
.score-ring .val { position: absolute; inset: 0; display: grid; place-content: center; text-align: center; }
.score-ring .val b { font-size: 28px; font-weight: 700; line-height: 1; }
.score-ring .val span { font-size: var(--fs-xs); color: var(--ink-3); }

/* ------------------------------ i riquadri -------------------------- */
.dbox { padding: var(--sp-4); border: 1px solid var(--line); border-radius: var(--r-lg); background: var(--surface); }
.dbox .t { margin: 0 0 var(--sp-2); font-size: var(--fs-base); font-weight: 650; color: var(--ink); }
.dbox.warn { border-color: color-mix(in srgb, var(--cri) 40%, var(--line)); background: var(--cri-soft); }
.dbox.warn .t { color: var(--cri); }
.dbox.ok { border-color: color-mix(in srgb, var(--phos) 35%, var(--line)); background: var(--phos-soft); }
.dbox.ok .t { color: var(--phos); }
.dbox p:last-child { margin-bottom: 0; }
/* il ragguaglio si legge ad alta voce: carattere da lettura */
.dbox .handover { font-family: var(--serif); font-size: var(--fs-md); line-height: 1.6; color: var(--ink); }

/* ------------------- la linea del tempo (scenari) ------------------- */
.timeline { display: grid; }
.timeline .tl {
  display: grid; grid-template-columns: 52px 18px 1fr auto; gap: var(--sp-3);
  align-items: start; padding: 9px 0; border-bottom: 1px solid var(--line-2); font-size: var(--fs-sm);
}
.timeline .tl:last-child { border-bottom: 0; }
.timeline .tl .t, .timeline .tl .p { font-size: var(--fs-xs); color: var(--ink-3); }
.timeline .tl .m { width: 11px; height: 11px; margin-top: 4px; border-radius: 50%; background: var(--surface-3); border: 2px solid var(--line); }
.timeline .tl.ok .m { background: var(--phos); border-color: var(--phos); }
.timeline .tl.ko .m { background: var(--cri); border-color: var(--cri); }

/* ------------------ quello che serviva, e raccolto ------------------ */
.pagella { display: grid; gap: 2px; }
.pagella .voce {
  display: grid; grid-template-columns: 14px 1fr auto; gap: var(--sp-3);
  align-items: start; padding: 9px 0; border-bottom: 1px solid var(--line-2);
}
.pagella .voce:last-child { border-bottom: 0; }
.pagella .m { width: 11px; height: 11px; margin-top: 4px; border-radius: 50%; background: var(--surface-3); border: 2px solid var(--line); }
.pagella .voce.ok .m { background: var(--phos); border-color: var(--phos); }
.pagella .voce.tardi .m { background: var(--amber); border-color: var(--amber); }
.pagella .voce.no .m { background: var(--cri); border-color: var(--cri); }
.pagella .l b { display: block; font-size: var(--fs-base); font-weight: 600; }
.pagella .l span { color: var(--ink-3); font-size: var(--fs-sm); }
.pagella .p { font-size: var(--fs-sm); color: var(--ink-3); }

/* ------------------------- il paziente nel tempo -------------------- */
.grafico { display: grid; gap: var(--sp-4); }
.gserie { display: grid; gap: 5px; }
.glegenda { display: flex; align-items: baseline; gap: var(--sp-3); flex-wrap: wrap; font-size: var(--fs-sm); }
.glegenda b { font-weight: 650; }
.glegenda span { color: var(--ink-3); font-size: var(--fs-xs); }
.glegenda .gvalore { margin-left: auto; color: var(--phos); }
.gcanvas {
  width: 100%; height: 92px; display: block; cursor: crosshair;
  background: var(--surface-2); border: 1px solid var(--line); border-radius: var(--r-md);
}
.gtabella summary { cursor: pointer; color: var(--ink-3); font-size: var(--fs-sm); }
.gtabella table { border-collapse: collapse; width: 100%; margin-top: var(--sp-2); font-size: var(--fs-sm); }
.gtabella th, .gtabella td { text-align: left; padding: 5px 9px; border-bottom: 1px solid var(--line-2); }
.gtabella th { font-size: var(--fs-xs); font-weight: 600; color: var(--ink-3); }

/* ------------------------ il tempo dall'esordio --------------------- */
.tempi { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1px; background: var(--line); }
.tempi > div { background: var(--surface-2); padding: 12px 10px; text-align: center; }
.tempi b { display: block; font-size: 22px; font-weight: 650; color: var(--ink-2); }
.tempi span { display: block; margin-top: 4px; font-size: var(--fs-xs); line-height: 1.3; color: var(--ink-3); }
.tempi .forte b { color: var(--amber); }

/* ----------------------- il ragguaglio a confronto ------------------ */
.rag-conf { margin-top: 16px; padding-top: 12px; border-top: 1px solid var(--line); }
.rag-conf .lbl { margin-bottom: 10px; font-size: var(--fs-sm); color: var(--ink-3); }
.rag-voce { display: flex; align-items: flex-start; gap: 10px; padding: 5px 0; color: var(--ink-3); }
.rag-voce .m { flex: 0 0 auto; width: 8px; height: 8px; margin-top: 6px; border-radius: 50%; background: var(--amber); }
.rag-voce.tua { color: var(--ink-2); }
.rag-voce.tua .m { background: var(--phos); }

/* ------------------ il tempo buttato, le inversioni ----------------- */
.deb-sez h3 { margin: 0 0 6px; font-size: var(--fs-lg); }
.deb-sez .deb-nota { margin: 0 0 10px; color: var(--ink-2); }
.deb-elenco { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
.deb-elenco li { display: grid; gap: 2px; }
.deb-elenco b { color: var(--amber); }
.deb-elenco span { color: var(--ink-2); }
/* L'alternativa dentro il tempo buttato: è la riga che insegna, quindi
   si stacca dal perché — con un fondo, non con un filetto a lato. */
.deb-invece { display: block; margin-top: 4px; padding: 6px 10px; border-radius: var(--r-sm); background: var(--phos-soft); color: var(--ink-2); }
.deb-invece b { color: var(--phos); }

/* --------------------------- da rileggere --------------------------- */
.deb-capitoli { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--sp-2); }
.deb-capitoli a {
  display: block; padding: 10px 12px; border-radius: var(--r-md);
  border: 1px solid var(--line-forte); background: var(--surface);
  color: var(--ink); text-decoration: none;
}
.deb-capitoli a:hover { border-color: var(--ink-3); color: var(--ink); }

@media (max-width: 900px) {
  .timeline .tl { grid-template-columns: 42px 14px 1fr auto; gap: var(--sp-2); }
  .score-hero { padding: var(--sp-4); gap: var(--sp-4); }
  .score-ring, .score-ring svg { width: 92px; height: 92px; }
  .score-ring .val b { font-size: 24px; }
}
@media (max-width: 700px) {
  .tempi { grid-template-columns: 1fr; }
  .tempi > div { display: flex; align-items: baseline; gap: 10px; text-align: left; }
  .tempi b { font-size: 18px; }
}
```

- [ ] **Step 3: Togliere il debriefing dagli altri fogli**

Da `assets/css/modules.css`: togliere dalla riga `/* --- debriefing --- */` fino alla riga prima del commento successivo (dopo il Task 13 è la testata della LOBBY).

Da `assets/css/intervento.css` togliere:
- il blocco `/* ---------------------------- debriefing --------------------------- */` fino alla riga prima di `/* ------------------------------ telefono --------------------------- */` (`.debrief .dbox`, `.pagella`, e i grafici con la loro testata `/* --------------------------- grafici ------------------------------- */`);
- il blocco `/* --- il conto del tempo dall'esordio --- */` e quello `/* --- il ragguaglio a confronto --- */`, fino alla riga prima di `/* ----------------------------- sospetto ---------------------------- */` (compreso il loro `@media (max-width: 700px)`);
- il blocco `/* ------------------- debriefing: le due sezioni nuove --------------- */` fino alla riga prima di `/* ---------------------- i presidi con la misura ---------------------`;
- il blocco finale `/* L'alternativa dentro il tempo buttato: … */` con `.deb-invece` e `.deb-invece b`.

Aggiornare la testata di `intervento.css` da `INTERVENTO — diario, palette delle azioni, squadra, debriefing` a `INTERVENTO — monitor a tessere, diario, palette delle azioni, squadra`.

- [ ] **Step 4: Collegare il foglio e la cache**

`index.html`: dopo `<link rel="stylesheet" href="./assets/css/esercizi.css">` aggiungere `<link rel="stylesheet" href="./assets/css/debriefing.css">`.
`sw.js`: dopo `'./assets/css/esercizi.css',` aggiungere `'./assets/css/debriefing.css',`.

- [ ] **Step 5: Suite**

Run: `node --test tests/*.test.mjs`
Expected: PASS — 463 test, 0 fail.

---

### Task 15: Il turno e l'intervento, e via `modules.css`

L'ultimo blocco di `modules.css` è la lobby: va in `turno.css` e il file sparisce. La lobby perde il dado e il maiuscolo di «IN PARTENZA» (la riscrive la fase 4, qui si cambiano parole e foglio). Nell'intervento — il cui disegno per il telefono è la fase 3 — si applicano solo le regole del porting: niente maiuscoletto né monospazio. `mobile.css` resta con le regole del tocco.

**Files:**
- Create: `assets/css/turno.css`
- Modify: `assets/js/modules/simulazioni.js`, `assets/js/modules/intervento-palette.js`, `assets/css/intervento.css`, `assets/css/mobile.css`, `index.html`, `sw.js`
- Delete: `assets/css/modules.css`

- [ ] **Step 1: Le parole della lobby**

In `assets/js/modules/simulazioni.js`:
1. `      el('span.lob-dado-icona', { text: '🎲', 'aria-hidden': 'true' }),` → togliere la riga.
2. `    el('div.lob-chips', {}, [chip('casuale', '🎲 Casuale'), chip('scelta', 'Scelgo io')]),` → `    el('div.lob-chips', {}, [chip('casuale', 'Casuale'), chip('scelta', 'Scelgo io')]),`
3. `  }, [modo === 'scelta' ? 'Scegli uno scenario qui sopra' : 'IN PARTENZA']);` → `  }, [modo === 'scelta' ? 'Scegli uno scenario qui sopra' : 'In partenza']);`
4. `    el('button.btn.sm', { type: 'button', onclick: () => { assettoAperto = true; aggiorna(); } }, ['modifica']),` → `    el('button.btn.sm', { type: 'button', onclick: () => { assettoAperto = true; aggiorna(); } }, ['Modifica']),`
5. `    el('span', { text: `${SCENARI.length} rimasti — il banco vecchio a otto passi` }),` → `    el('span', { text: `${SCENARI.length} casi da risolvere un passo alla volta, con le domande` }),`
6. `      el('h2', { text: 'Turno' }),` → `      el('h1', { text: 'Turno' }),`

In `assets/js/modules/intervento-palette.js`: `    el('div.anam-head', {}, [el('span', { text: 'parli con' }), barra]),` → `    el('div.anam-head', {}, [el('span', { text: 'Parli con' }), barra]),`

- [ ] **Step 2: Scrivere `assets/css/turno.css`**

```css
/* =====================================================================
   TURNO — per ora è la lobby: come si esce, non quale chiamata arriva.
   La catena delle missioni arriva con la fase 4 del rinnovo.
   ===================================================================== */
.lob { display: grid; gap: var(--sp-3); max-width: 720px; }
.lob-sez { display: grid; gap: var(--sp-3); }

.lob-manopola { display: grid; gap: 6px; }
.lob-lab { font-size: var(--fs-sm); font-weight: 600; color: var(--ink-2); }
.lob-chips { display: flex; flex-wrap: wrap; gap: 6px; }

.lob-riga { display: flex; align-items: center; gap: var(--sp-3); flex-wrap: wrap; }
.lob-riga span { flex: 1; min-width: 0; color: var(--ink-2); font-size: var(--fs-sm); }

/* Il sorteggio è cieco: niente anteprima, solo fra quanti si pesca
   (trappola in CLAUDE.md). */
.lob-dado {
  display: grid; gap: 8px; justify-items: center; text-align: center;
  padding: var(--sp-4); border: 1px dashed var(--line-forte); border-radius: var(--r-md);
  color: var(--ink-2);
}
.lob-dado p { margin: 0; }
.lob-dado small { display: block; margin-top: 4px; }
/* `--amber` e non `--warn`: il token d'allarme del progetto è quello. */
.lob-vuoto { color: var(--amber); }

.lob-elenco { display: grid; gap: 8px; }

.lob-parti { width: 100%; padding: 15px; font-size: 1rem; font-weight: 700; }
.lob-parti[disabled] { opacity: .45; cursor: not-allowed; }

.lob-vecchi {
  display: flex; align-items: center; gap: var(--sp-2);
  width: 100%; text-align: left; color: var(--ink); font: inherit; cursor: pointer;
}
.lob-vecchi span { flex: 1; color: var(--ink-3); font-size: var(--fs-sm); }
.lob-freccia { flex: 0 0 auto; color: var(--ink-3); font-size: 18px; }
```

- [ ] **Step 3: Via `modules.css`**

Il file a questo punto contiene solo la testata e il blocco della LOBBY. Controllare: `grep -c "{" assets/css/modules.css` conta solo le regole `.lob*`. Cancellare il file: `rm assets/css/modules.css`. In `index.html` togliere la riga `<link rel="stylesheet" href="./assets/css/modules.css">` e dopo `<link rel="stylesheet" href="./assets/css/debriefing.css">` aggiungere `<link rel="stylesheet" href="./assets/css/turno.css">`. In `sw.js` togliere `'./assets/css/modules.css',` e dopo `'./assets/css/debriefing.css',` aggiungere `'./assets/css/turno.css',`.

L'ordine dei fogli in `index.html` alla fine è: `tokens`, `base`, `app`, `manuale`, `bordo`, `esercizi`, `debriefing`, `turno`, `lifepak`, `intervento`, `mobile`.

- [ ] **Step 4: La faccia in `intervento.css`**

Sostituzioni esatte (regole del porting):
1. `.tempo-txt { font-family: var(--mono); font-size: var(--fs-xs); color: var(--ink-3); white-space: nowrap; }` → `.tempo-txt { font-size: var(--fs-xs); color: var(--ink-3); white-space: nowrap; }`
2. `.membro b { font-family: var(--disp); text-transform: uppercase; letter-spacing: .08em; font-size: var(--fs-sm); }` → `.membro b { font-size: var(--fs-sm); font-weight: 650; }`
3. `.membro.occupato span { color: var(--amber); font-family: var(--mono); }` → `.membro.occupato span { color: var(--amber); }`
4. `.riga .ora { font-family: var(--mono); font-size: var(--fs-xs); color: var(--ink-3); padding-top: 2px; }` → `.riga .ora { font-size: var(--fs-xs); color: var(--ink-3); padding-top: 2px; }`
5. `.riga .seg { font-family: var(--mono); color: var(--ink-3); text-align: center; }` → `.riga .seg { color: var(--ink-3); text-align: center; }`
6. In `.pcat`: le due righe
   ```css
  font-family: var(--disp); font-size: var(--fs-sm); font-weight: 600;
  letter-spacing: .06em; text-transform: uppercase;
   ```
   → `  font-size: var(--fs-sm); font-weight: 600;`
7. In `.pcat i`: `  font-style: normal; font-family: var(--mono); font-size: 10px;` → `  font-style: normal; font-size: 11px;`
8. In `.az-testo .pal-cat`: le due righe
   ```css
  font-family: var(--mono); font-size: var(--fs-xs);
  text-transform: uppercase; letter-spacing: .04em; vertical-align: middle;
   ```
   → `  font-size: var(--fs-xs); vertical-align: middle;`
9. `.az-meta { font-family: var(--mono); font-size: var(--fs-xs); color: var(--ink-3); }` → `.az-meta { font-size: var(--fs-xs); color: var(--ink-3); }`
10. `.anam-head > span { font-size: 12px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-3); }` → `.anam-head > span { font-size: var(--fs-sm); color: var(--ink-3); }`
11. `.sospetto-eti { font-size: .8rem; opacity: .7; text-transform: uppercase; letter-spacing: .04em; }` → `.sospetto-eti { font-size: var(--fs-sm); color: var(--ink-3); }`
12. `.pal-come small { display: block; margin-top: 2px; font-family: var(--mono); font-size: var(--fs-xs); opacity: .8; }` → `.pal-come small { display: block; margin-top: 2px; font-size: var(--fs-xs); opacity: .8; }`
13. `.pal-mis span { font-family: var(--mono); font-size: var(--fs-xs); color: var(--ink-3); }` → `.pal-mis span { font-size: var(--fs-xs); color: var(--ink-3); }`

Verifica: `grep -n "uppercase\|var(--mono)\|var(--disp)" assets/css/*.css` → nessun risultato.

- [ ] **Step 5: `mobile.css` resta col tocco**

Sostituire l'intero `assets/css/mobile.css` con:

```css
/* =====================================================================
   MOBILE — il tocco, per tutte le pagine.
   Va caricato per ultimo. Restano qui le regole che valgono dappertutto:
   bersagli grandi da toccare, niente gesti rubati allo scorrimento, i
   campi che non fanno ingrandire Safari, i titoli un gradino più
   piccoli sul telefono. Dalla 2.0.0 gli scostamenti di ogni modulo per
   il telefono stanno nel foglio del modulo, accanto alle regole che
   scostano: chi cerca perché il corpo è quadrato sul telefono lo trova
   in manuale.css, non qui.
   ===================================================================== */

/* ------------------- comportamento del tocco (tutti) ---------------- */
button, a, input, select, textarea, .chip, .opt, .vit, .sq, summary {
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
}

@media (pointer: coarse) {
  /* Sotto i 16px Safari su iPhone e iPad ingrandisce la pagina appena
     tocchi un campo di testo — e non la rimpicciolisce più da sola: resti
     con l'interfaccia sformata finché non pizzichi per tornare indietro.
     I campi del progetto stavano a 13 e 15px, quindi capitava con la
     ricerca del manuale, quella delle azioni e il selettore del sospetto.
     Il `max` tiene il disegno dove il font è già più grande. */
  input, textarea, select { font-size: max(16px, 1em); }

  /* 44 punti: la misura di un polpastrello (WCAG 2.5.5, guida
     form-factor-adaptation). I bottoni piccoli restano un po' sotto
     perché stanno in righe dove 44 li manderebbe a capo. */
  .btn { min-height: 44px; }
  .btn.sm { min-height: 40px; }
  .chip { min-height: 40px; padding: 8px 14px; }
  .iconbtn { min-height: 44px; min-width: 44px; }
  .segmentato label, .sottonav a, .scelte label, .cod-filtro { min-height: 44px; }
  .kbd { display: none; }
  .opt { padding: 14px 16px 14px 46px; }
  .sq { padding: 12px 14px; }
  .palette-item { padding: 12px; }
}

@media (max-width: 900px) {
  /* i titoli un gradino più piccoli: su 390 punti un 32 va a capo subito */
  :root { --fs-2xl: 1.75rem; --fs-xl: 1.4375rem; --fs-lg: 1.1875rem; }

  .view-head { margin-bottom: var(--sp-4); }
  .card { padding: var(--sp-4); }
  .card.tight { padding: var(--sp-3); }
}
```

- [ ] **Step 6: Suite**

Run: `node --test tests/*.test.mjs`
Expected: PASS — 463 test, 0 fail (in particolare `sw.test.mjs`: `modules.css` non è più in cache né nella pagina, `turno.css` sì).

---

### Task 16: Via i nomi vecchi dei caratteri

Adesso nessun foglio usa più `var(--mono)` né `var(--disp)`: i due nomi escono dai token, e il test della faccia vale per tutti i fogli e per gli stili scritti nel JavaScript.

**Files:**
- Modify: `tests/faccia.test.mjs`, `assets/css/tokens.css`, `assets/js/modules/*.js` (solo se il test trova stili in linea)

- [ ] **Step 1: Il test, più largo**

In `tests/faccia.test.mjs` sostituire il test
```js
test('niente maiuscoletto e niente monospazio decorativo nel guscio', () => {
  ['base.css', 'app.css'].forEach((f) => {
    const css = testo(`assets/css/${f}`);
    assert.doesNotMatch(css, /text-transform:\s*uppercase/, `${f}: maiuscoletto`);
    assert.doesNotMatch(css, /var\(--mono\)|var\(--disp\)/, `${f}: usa ancora i caratteri di prima`);
  });
});
```
con
```js
test('niente maiuscoletto e niente monospazio decorativo, in nessun foglio', () => {
  /* Le scritte del LIFEPAK e del cartellino sono in maiuscolo perché
     così sono scritte nel testo, come sullo schermo vero: nessuna regola
     le trasforma. */
  FOGLI.forEach((f) => {
    const css = testo(`assets/css/${f}`);
    assert.doesNotMatch(css, /text-transform:\s*uppercase/, `${f}: maiuscoletto`);
    assert.doesNotMatch(css, /var\(--mono\)|var\(--disp\)/, `${f}: usa ancora i caratteri di prima`);
  });
  assert.doesNotMatch(TOKENS, /--mono:|--disp:/, 'i nomi dei caratteri di prima sono ancora definiti');
});

test('nemmeno negli stili scritti nel JavaScript', () => {
  const cartella = new URL('../assets/js/modules/', import.meta.url);
  readdirSync(cartella).filter((f) => f.endsWith('.js')).forEach((f) => {
    assert.doesNotMatch(testo(`assets/js/modules/${f}`), /textTransform|var\(--mono\)|var\(--disp\)/, f);
  });
});
```

- [ ] **Step 2: Farlo fallire**

Run: `node --test tests/faccia.test.mjs`
Expected: FAIL — `i nomi dei caratteri di prima sono ancora definiti`.

- [ ] **Step 3: `tokens.css`**

Togliere le righe
```css
  /* Il condensato dei titoli e il monospazio delle etichette non ci sono
     più. I due nomi restano perché i fogli dei moduli li usano ancora
     (li ripassa la fase 2 del rinnovo): puntano al carattere di sistema. */
  --disp: var(--body);
  --mono: var(--body);
```

- [ ] **Step 4: Suite**

Run: `node --test tests/*.test.mjs`
Expected: PASS — 464 test, 0 fail. Se «nemmeno negli stili scritti nel JavaScript» fallisce, il file che nomina ha uno `style: { … textTransform … }` o un `var(--mono)` in linea: togliere la proprietà dallo stile in linea.

---

### Task 17: La 2.0.0

Le fasi 1 e 2 escono insieme (specifica, «In che ordine»). Il numero tocca due punti qui; il terzo — commit e push — lo decide l'autore.

**Files:**
- Modify: `assets/js/versione.js`, `sw.js`

- [ ] **Step 1: `versione.js`**

```js
export const VERSIONE = '2.0.0';
export const DATA_VERSIONE = '12 dicembre 2026';
```
e in testa a `NOVITA`:
```js
  { v: '2.0.0', t: 'La console cambia faccia e si riordina. Al posto del nero e del verde c\'è la carta: di giorno si legge meglio, di notte si scurisce da sola insieme al telefono, e dalle impostazioni puoi fissare giorno o notte. Le sezioni sono quattro. Il Turno, da dove si esce in missione. Bordo, con gli strumenti veri: il tablet col cartellino della Centrale e come si legge il giudizio di sintesi, il LIFEPAK da accendere e collegare, e il foglio dei codici della scheda con la ricerca — scrivi «Tivoli» o «93593» e lo trovi. Il Manuale, che ha un indice suo e un carattere da libro, e in fondo ai capitoli ti dice quale missione li mette alla prova. Gli Esercizi: le carte, il riconoscimento dei ritmi e gli scenari a domande. I progressi non si salvano più: Safari li cancellava da solo dopo una settimana senza visite, e un conto che sparisce senza avvisare è peggio di nessun conto.' },
```

- [ ] **Step 2: `sw.js`**

`const CACHE = 'consoletssa-1.16.0';` → `const CACHE = 'consoletssa-2.0.0';`

- [ ] **Step 3: Suite**

Run: `node --test tests/*.test.mjs`
Expected: PASS — 464 test, 0 fail (`sw.test.mjs` controlla che la cache porti il numero nuovo).

---

### Task 18: La prova sul telefono

I test leggono il CSS come testo: se le pagine si vedono bene lo dice solo il browser. Si prova a 390 punti (iPhone), 834 (iPad in verticale) e 1280 (computer), di giorno e di notte.

**Files:**
- Create (fuori dal repository): `/private/tmp/claude-502/s/964905235760/scratchpad/cattura.mjs`

- [ ] **Step 1: Avviare il server locale**

Run (in background): `python3 servi.py`

- [ ] **Step 2: Lo script che fotografa la console**

Chrome senza interfaccia pilotato col DevTools Protocol: un profilo nuovo a ogni foto (niente service worker vecchio in mezzo), il telefono emulato col tocco, lo schema dei colori emulato. Riporta eccezioni, errori in console, errori di rete e del registro; spegne Chrome anche quando cade a metà.

`/private/tmp/claude-502/s/964905235760/scratchpad/cattura.mjs`:

```js
// Fotografa la console a una larghezza, di giorno o di notte.
// uso: node cattura.mjs <url> <larghezza> <altezza> <light|dark> <file.png>
// facoltativi, in variabili d'ambiente:
//   PRIMA  JS da eseguire dopo il primo caricamento; poi la pagina si ricarica
//   CLIC   JS da eseguire prima della foto (aprire un foglio, toccare un bottone)
//   DOPO   JS da valutare alla fine: il risultato si stampa
//   PIENA  se c'è, la foto prende tutta la pagina e non solo lo schermo
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const [url, w, h, schema, uscita] = process.argv.slice(2);
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORTA = 9300 + Math.floor(Math.random() * 600);
const profilo = mkdtempSync(join(process.env.TMPDIR || '/tmp', 'cattura-'));
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORTA}`,
  `--user-data-dir=${profilo}`, '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: 'ignore' });
const attendi = (ms) => new Promise((r) => setTimeout(r, ms));
const spegni = () => { try { chrome.kill(); } catch { /* già spento */ } rmSync(profilo, { recursive: true, force: true }); };
process.on('exit', spegni);

async function indirizzoPagina() {
  for (let i = 0; i < 80; i += 1) {
    try {
      const lista = await (await fetch(`http://127.0.0.1:${PORTA}/json/list`)).json();
      const pagina = lista.find((t) => t.type === 'page');
      if (pagina) return pagina.webSocketDebuggerUrl;
    } catch { /* Chrome non è ancora su */ }
    await attendi(100);
  }
  throw new Error('Chrome non risponde');
}

try {
  const ws = new WebSocket(await indirizzoPagina());
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let id = 0;
  const attese = new Map();
  const errori = [];
  const richieste = new Map();
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (m.id && attese.has(m.id)) { attese.get(m.id)(m.result); attese.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') errori.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errori.push(m.params.args.map((a) => a.value ?? a.description).join(' '));
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errori.push(`registro: ${m.params.entry.text} ${m.params.entry.url || ''}`);
    if (m.method === 'Network.requestWillBeSent') richieste.set(m.params.requestId, m.params.request.url);
    if (m.method === 'Network.loadingFailed' && !m.params.canceled) errori.push(`rete: ${m.params.errorText} ${richieste.get(m.params.requestId) || ''}`);
  });
  const cdp = (method, params = {}) => new Promise((r) => { id += 1; attese.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
  const valuta = async (expression) => (await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }))?.result?.value;

  const telefono = Number(w) < 1000;
  await cdp('Runtime.enable');
  await cdp('Log.enable');
  await cdp('Network.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: Number(w), height: Number(h), deviceScaleFactor: 2, mobile: telefono });
  await cdp('Emulation.setTouchEmulationEnabled', { enabled: telefono });
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: schema }] });
  await cdp('Page.enable');
  await cdp('Page.navigate', { url });
  await attendi(2500);
  if (process.env.PRIMA) { await valuta(process.env.PRIMA); await cdp('Page.reload'); await attendi(2500); }
  if (process.env.CLIC) { await valuta(process.env.CLIC); await attendi(1200); }
  const foto = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: Boolean(process.env.PIENA) });
  writeFileSync(uscita, Buffer.from(foto.data, 'base64'));
  if (process.env.DOPO) console.log('DOPO →', JSON.stringify(await valuta(process.env.DOPO)));
  console.log(errori.length ? `ERRORI:\n${errori.join('\n')}` : 'nessun errore in console');
  ws.close();
} finally {
  spegni();
  await attendi(300);
}
```

- [ ] **Step 3: Fotografare**

```bash
S=/private/tmp/claude-502/s/964905235760/scratchpad
B=http://127.0.0.1:8925
cd "$S"
node cattura.mjs "$B/#/studio"              390 844  light tel-indice.png
node cattura.mjs "$B/#/studio/cap-8"        390 844  light tel-capitolo.png
PIENA=1 node cattura.mjs "$B/#/studio/cap-27" 390 844 light tel-capitolo-fondo.png
node cattura.mjs "$B/#/studio/cap-8"        390 844  dark  tel-capitolo-notte.png
node cattura.mjs "$B/#/corpo"               390 844  light tel-corpo.png
node cattura.mjs "$B/#/tablet"              390 844  light tel-tablet.png
CLIC="document.querySelector('.tablet-apri').click()" \
  node cattura.mjs "$B/#/tablet"            390 844  light tel-tablet-aperto.png
CLIC="const i=document.querySelector('#tab-codice'); i.value='sc01g'; i.dispatchEvent(new Event('input')); i.scrollIntoView()" \
  node cattura.mjs "$B/#/tablet"            390 844  light tel-tablet-leggi.png
CLIC="document.querySelector('.lp-comandi .btn').click(); document.querySelectorAll('.lp-comandi .btn')[1].click()" \
  node cattura.mjs "$B/#/monitor"           390 844  light tel-lifepak.png
CLIC="document.querySelector('.lp-comandi .btn').click(); document.querySelector('input[value=fv]').click()" \
  node cattura.mjs "$B/#/monitor"           390 844  dark  tel-lifepak-fv-notte.png
node cattura.mjs "$B/#/codici"              390 844  light tel-codici.png
node cattura.mjs "$B/#/codici/93593"        390 844  light tel-codici-cifre.png
CLIC="document.querySelector('input[value=strutture]').click(); window.scrollTo(0, 600)" \
  node cattura.mjs "$B/#/codici"            390 844  dark  tel-codici-strutture-notte.png
node cattura.mjs "$B/#/ripasso"             390 844  light tel-carte.png
node cattura.mjs "$B/#/ritmi"               390 844  light tel-ritmi.png
CLIC="document.querySelector('.rit-scelta').click()" \
  node cattura.mjs "$B/#/ritmi"             390 844  light tel-ritmi-risposta.png
node cattura.mjs "$B/#/scenari"             390 844  light tel-scenari.png
node cattura.mjs "$B/#/scenari/bpco"        390 844  light tel-scenario.png
node cattura.mjs "$B/#/turno"               390 844  light tel-turno.png
node cattura.mjs "$B/#/intervento/shock-v3" 390 844  light tel-intervento.png
CLIC="const b=[...document.querySelectorAll('button')].find((x)=>x.textContent.includes('Consegna')); b.click(); b.click()" \
  PIENA=1 node cattura.mjs "$B/#/intervento/shock-v3" 390 844 light tel-debriefing.png
node cattura.mjs "$B/#/tablet"              834 1194 light ipad-tablet.png
node cattura.mjs "$B/#/monitor"             834 1194 light ipad-lifepak.png
node cattura.mjs "$B/#/studio/cap-8"        834 1194 light ipad-capitolo.png
node cattura.mjs "$B/#/studio/cap-8"        1280 800 light pc-capitolo.png
node cattura.mjs "$B/#/tablet"              1280 800 light pc-tablet.png
node cattura.mjs "$B/#/monitor"             1280 800 dark  pc-lifepak-notte.png
node cattura.mjs "$B/#/codici"              1280 800 light pc-codici.png
node cattura.mjs "$B/#/ritmi"               1280 800 light pc-ritmi.png
```

Expected: ogni comando stampa `nessun errore in console`. (Lo scenario `bpco` è uno dei sei del motore vecchio; se l'id non esiste, prendere il primo di `SCENARI` in `data/scenari.js`.)

- [ ] **Step 4: Guardare le foto (Read tool) contro questa lista**

- **niente maiuscoletto** e niente monospazio fuori dagli schermi (LIFEPAK e cartellino hanno le loro scritte in maiuscolo nel testo, come sul vero);
- **manuale**: l'indice diviso in «Parte 1 · Approccio al paziente» e «Parte 2 · …», la casella «Cerca nei capitoli»; il capitolo con «‹ Indice» a sinistra e «Parte 1 · capitolo 8 di 36» a destra, il titolo grande, il testo in serif; in fondo al 27 il riquadro «Mettiti alla prova» con le missioni e i due bottoni dei capitoli vicini (quello avanti scuro); sul computer l'indice di fianco con il capitolo corrente evidenziato; il capitolo 17 che **non** finisce con «Valutazione, segni d'allarme…»;
- **corpo**: i punti rossi con etichette normali, le tre schede coi titoli;
- **tablet** a 390: dentro la cornice nessuna riga del cartellino, solo il giudizio SC01G in giallo e «Apri il cartellino»; aperto, il `<dialog>` col cartellino intero, le tre caselle Luogo S, Patologia C01, Criticità G gialla, lo SCENARIO con SC01G; la casella «Leggi un giudizio di sintesi» che con «sc01g» mostra Strada, Traumatica, Giallo; a 834 e 1280 il cartellino leggibile dentro la cornice;
- **LIFEPAK**: lo schermo nero anche di giorno, non deborda a 390; dopo «Collega gli elettrodi» la traccia e la frequenza; col saturimetro la SpO2; in FV la frequenza a trattini, il badge «Defibrillabile» e il cursore della scarica;
- **codici**: la barra in alto con la ricerca e la fila delle sezioni, il conto, i codici in blu; «93593» trova 93.59.3; di notte i codici leggibili;
- **carte**: il selettore a tre segmenti, la carta senza filetto rosso, la risposta in serif dopo il tocco;
- **ritmi**: la traccia verde, gli otto bottoni; dopo la risposta il giusto verde, lo sbagliato rosso e la spiegazione; sotto, il respiro;
- **scenari a domande**: nessun «banco vecchio»; la chiamata in un riquadro azzurro pieno;
- **turno**: niente dado, «In partenza»;
- **intervento**: il monitor a tessere e la palette senza maiuscoletto (il resto del disegno è la fase 3: non si corregge qui);
- **debriefing**: «Debriefing» in alto, i riquadri coi titoli normali («Quello che serviva», «La trappola»…), i capitoli da rileggere col loro titolo;
- la barra in basso a quattro voci, e le sottovoci in testa a Bordo (Tablet · LIFEPAK · Codici) ed Esercizi (Carte · Ritmi · Scenari);
- il numero di versione **v2.0.0** visibile in fondo.

Quello che non va si corregge nel foglio o nel modulo giusto e si rifotografa; ogni correzione rifà passare `node --test tests/*.test.mjs`. Le correzioni si annotano in fondo a questo piano, in «Scostamenti dal piano».

- [ ] **Step 5: La ricerca globale e i rimandi**

```bash
cd /private/tmp/claude-502/s/964905235760/scratchpad
CLIC="document.querySelector('[aria-label=Cerca]').click(); const i=document.querySelector('.palette input'); i.value='tivoli'; i.dispatchEvent(new Event('input'))" \
  node cattura.mjs "http://127.0.0.1:8925/#/turno" 390 844 light tel-cerca-tivoli.png
DOPO="location.hash + ' | ' + document.title" \
  node cattura.mjs "http://127.0.0.1:8925/#/bordo" 390 844 light tel-rimando-bordo.png
```
Expected: nella foto della ricerca c'è «120053 · Osp. San Giovanni Evangelista» nel gruppo dei codici; il rimando stampa `DOPO → "#/tablet | Tablet · Bordo · Console TSSA"`.

- [ ] **Step 6: Fermare il server**

Fermare il processo `python3 servi.py` avviato allo Step 1 (per id, non altri).

---

### Task 19: CLAUDE.md e memoria

**Files:**
- Modify: `CLAUDE.md`
- Modify: `/Users/ox02/.claude/projects/-Users-ox02-Documents-VisualStudio-Workspace-personal-croce-rossa/memory/console-tssa-stato-lavori.md`, `MEMORY.md`

- [ ] **Step 1: `CLAUDE.md` — la struttura**

Nel blocco «Come è fatta»:
- sotto `    mazzo.js          …` aggiungere:
  ```
      capitoli.js       l'indice del manuale, le parti, le missioni di un capitolo. Pura
      ricerca-codici.js cercare sul foglio dei codici, per parola o per cifre. Pura
      sintesi.js        leggere il giudizio di sintesi del cartellino (SC01G). Pura
      quiz-ritmi.js     il ritmo dopo e il conto della visita. Pura
  ```
- `    cartellino.js     replica del cartellino di CO118, dentro il tablet di bordo` → `    cartellino.js     il cartellino di CO118 col giudizio di sintesi, dentro il tablet`
- sotto `    codici-soccorso.js …` aggiungere:
  ```
      luoghi-evento.js  le sette lettere del luogo della scheda ARES
      guida-cartellino.js  il cartellino d'esempio del tablet e come si legge
  ```
- la riga `    studio corpo monitor intervento debriefing ripasso` diventa:
  ```
      studio corpo intervento debriefing ripasso
      monitor.js        il LIFEPAK da toccare (Bordo); toni ed ECG in monitor-schede.js
      tablet.js codici.js  il tablet col cartellino; il foglio dei codici (Bordo)
      ritmi.js          riconoscere i ritmi e il respiro (Esercizi)
  ```
- dopo la riga `content/manuale.md    il manuale che il modulo Studio legge` aggiungere:
  ```
  assets/css/           un foglio per sezione: manuale bordo esercizi debriefing turno,
                        più lifepak e intervento; mobile.css tiene solo il tocco
  ```

- [ ] **Step 2: `CLAUDE.md` — le trappole**

- La trappola «**Nel guscio niente maiuscoletto né `var(--mono)`/`var(--disp)`** …» diventa:
  ```markdown
  - **Niente maiuscoletto in nessun foglio, e niente `--mono`/`--disp`**: i
    due nomi non esistono più. Le scritte del LIFEPAK e del cartellino sono
    in maiuscolo nel testo, come sullo schermo vero, non per una regola.
    `tests/faccia.test.mjs` legge tutti i fogli della cartella e gli stili
    in linea dei moduli.
  ```
- In fondo alla lista aggiungere:
  ```markdown
  - **Ogni file JS o CSS nuovo va nella cache di `sw.js`, e ogni foglio
    nuovo in `index.html`.** `tests/sw.test.mjs` lo controlla: senza, il
    modulo arriva solo dalla rete, e offline la pagina si rompe.
  - **Il cartellino parla coi codici della scheda.** In `data/cartellini.js`
    ogni caso dichiara `luogo` (la lettera, `data/luoghi-evento.js`) e
    `classe` (C01…C20): il giudizio di sintesi si compone da lì, e il test
    lo rilegge con `leggiSintesi`. Il `motivo` è la nota della centrale in
    stampatello, che sul tablet sta nelle note dello SCENARIO.
  - **Il cartellino d'esempio del tablet non è una missione**, e non deve
    diventarlo: chi legge la guida conoscerebbe la chiamata prima di
    partire. `tests/cartellini.test.mjs` lo controlla.
  - **Sotto gli 820 punti, dentro la cornice, il cartellino non si vede**:
    c'è il bottone che lo apre, col giudizio di sintesi sopra. Il
    cartellino a schermo pieno è un `<dialog>` aperto con `showModal()`.
  - **Gli scostamenti per il telefono stanno nel foglio del modulo**, non
    in `mobile.css`, che tiene solo le regole del tocco.
  ```
- Nella trappola sul buco dello schermo del tablet («Le quattro percentuali del buco sono misurate sul file e stanno nel CSS su `.tablet-schermo`…») non c'è il nome del file: resta com'è.

- [ ] **Step 3: `CLAUDE.md` — lo stato**

Sostituire il paragrafo «**Fatta la fase 1 (12 dicembre 2026), non ancora pubblicata.** …» (fino a `- docs/superpowers/plans/2026-12-12-guscio-e-faccia.md`) con:

```markdown
**Fatte le fasi 1 e 2 (12 dicembre 2026): sono la 2.0.0.** La faccia nuova
sui token e il guscio a quattro sezioni (fase 1), poi i moduli uno a uno
(fase 2): il manuale a due pagine con l'indice per parti e il rimando alle
missioni; Bordo con il tablet e la guida al giudizio di sintesi, il LIFEPAK
da toccare e il foglio dei codici con la ricerca; Esercizi con le carte, i
ritmi e gli scenari a domande; il debriefing coi titoli veri. `modules.css`
non c'è più. Piani, con gli scostamenti trovati provando:

- `docs/superpowers/plans/2026-12-12-guscio-e-faccia.md`
- `docs/superpowers/plans/2026-12-12-moduli-faccia-nuova.md`

Prossimo: la fase 3, l'intervento da telefono (foglio bloccante, striscia
del monitor). Il primo dei tre difetti di agosto — il cartellino monco
nella cornice — è già sistemato in questa fase.
```

- [ ] **Step 4: La memoria**

In `console-tssa-stato-lavori.md`: descrizione → `Console TSSA — fasi 1 e 2 del rinnovo fatte il 12 dic (2.0.0, non pubblicata finché l'autore non lo chiede); prossimo fase 3`; e il paragrafo sulla fase 1 si chiude con: `**Fase 2 (i moduli) fatta il 12 dicembre**: piano docs/superpowers/plans/2026-12-12-moduli-faccia-nuova.md, versione portata a 2.0.0 in versione.js e sw.js. Commit e push solo su richiesta. Prossimo: fase 3, l'intervento da telefono.` Aggiornare la riga di `MEMORY.md`. In `console-tssa-telefono-da-sistemare.md`, il punto 1 (cartellino monco) si chiude con `**Sistemato nella 2.0.0**: sotto gli 820 dentro la cornice c'è solo il bottone, col giudizio di sintesi sopra.`

- [ ] **Step 5: Ultima suite**

Run: `node --test tests/*.test.mjs`
Expected: PASS — 464 test (più quelli eventualmente aggiunti durante la prova), 0 fail.

---

## Scostamenti dal piano (12 dicembre 2026, durante l'esecuzione)

Eseguito con un implementatore per gruppo di task (1–5, 6–9, 10–12,
13–17) e una revisione indipendente per gruppo; le correzioni delle
revisioni e della prova nel browser sono qui sotto. La suite finale è a
**471** test, sette più del previsto.

- **Il piano stesso aveva una collisione di nomi**: `.lp-riga` delle schede
  sotto il LIFEPAK era già una classe di `lifepak.css` (la riga dentro i
  riquadri), che carica dopo e vince: le righe delle schede diventavano
  una griglia da 10 px e ogni LIFEPAK prendeva 12 px di margine. Le schede
  usano `sch-*`; un test nuovo in `stili.test.mjs` vieta il riuso, un altro
  le righe di backtick incollate nei fogli (ne era finita una in
  `bordo.css` copiando il piano).
- **I rimandi fra capitoli del manuale (`#10`) portavano al Turno**: erano
  rotti da prima, ma stanno nella pagina riscritta. `renderMarkdown` li
  trasforma in `#/studio/cap-10`, con un test.
- **Titoli**: il capitolo è `h1` e le sezioni salgono di un livello
  (`renderMarkdown(…, { alza: 1 })`, `.prose.capitolo` ne tiene la misura);
  nel binario l'indice non usa più `h2`; nel corpo il titolo dell'organo è
  `h2`. L'indice filtrato dice quanti capitoli restano (regione viva), e il
  fuoco da tastiera nelle liste non viene più tagliato.
- **L'indice di fianco si centra sul capitolo aperto** con un
  `ResizeObserver`: il timer a zero della prima correzione arrivava prima
  che il router inserisse la pagina (visto nel browser, `scrollTop` 0).
- **Le etichette scritte minuscole perché il CSS le alzava** («prima di
  toccarlo», «succede adesso», i tipi dei casi, «codice verde dalla
  centrale», i *kicker* del corpo, «modulo corpo») sono state riscritte;
  i tipi dei casi passano da `TIPO_CASO` in `data/scenari.js`.
- **Cartellino**: «Chiudi» in testa al `<dialog>` (in fondo, `showModal()`
  apriva il foglio già scorso alla fine); il dialogo si chiude a ogni cambio
  d'indirizzo (su iOS il gesto indietro è la cronologia); «Vede accaduto»
  non mostra più il testo della chiamata ma `vede` (SI/NO/trattino), e
  `accaduto` e `codiceEsteso` sono spariti; il decodificatore aspetta cinque
  segni prima di dare errore, e non è più un `<output>` con dentro dei
  blocchi.
- **Ricerca dei codici**: ogni parola cerca anche nel codice («C04 ictus»),
  il codice identico viene per primo, e dalla ricerca globale si arriva al
  foglio già sulla sezione giusta (`#/codici/<codice>/<sezione>`: «06» è sia
  una dinamica sia un reparto). Un indirizzo scritto male non rompe più la
  pagina.
- **LIFEPAK**: la pagina non scorre più di lato sul telefono (la scheda
  dell'ECG a 12 la allargava a 768 punti, difetto di prima); il tracciato
  sul telefono è alto 96 px e la pletismografia si vede; via il secondo
  interruttore dell'audio, e i bottoni dei toni si riallineano a ogni
  secondo con l'allarme e il metronomo veri.
- **Ritmi**: a ogni domanda il tracciato riparte da zero (prima per due-tre
  secondi si vedevano due ritmi insieme) e il fuoco non fa più scorrere via
  il monitor. **Carte**: «1 risposta», e il fuoco segue i bottoni che si
  nascondono.
- **CSS morto**: `.pmon*` e `.dispatch` non li crea più nessun modulo da
  molte versioni, e sono stati tolti; il suggerimento sotto le tessere non
  è più illeggibile di notte; `.dbox > .t` invece di `.dbox .t`.
- **Novità della 2.0.0**: due frasi promettevano più di quello che c'è
  (il LIFEPAK «da accendere», il rimando alle missioni «in fondo ai
  capitoli» — sono otto su trentasei) e sono state corrette.
- **Lasciato all'autore**: FV e asistolia sul LIFEPAK di Bordo non fanno
  suonare l'allarme (frequenza a trattini). È una domanda sul dispositivo
  vero, scritta in CLAUDE.md.
- Lo script delle foto ha imparato a non cadere quando Chrome scrive
  ancora nel profilo mentre si spegne; una foto su trenta usciva bianca
  (pagina presa a metà della transizione) e rifatta era a posto.
