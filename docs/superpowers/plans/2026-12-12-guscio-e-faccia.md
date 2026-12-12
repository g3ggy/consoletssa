# Fase 1 del rinnovo: guscio e faccia — piano di implementazione

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dare alla console la faccia approvata (carta, inchiostro, un rosso solo, font di sistema, tema che segue il telefono) e il guscio nuovo a quattro sezioni — Turno, Bordo, Manuale, Esercizi — togliendo i progressi salvati.

**Architecture:** Tre moduli puri e collaudati reggono le decisioni: `core/preferenze.js` (cosa si salva: solo preferenze), `core/sezioni.js` (quali pagine stanno in quale sezione, e i rimandi dagli indirizzi vecchi), `core/mazzo.js` (il giro di carte senza memoria). Il DOM del guscio sta in `core/guscio.js`, il foglio delle impostazioni in `core/impostazioni.js`, il tema in `core/tema.js`; `main.js` resta solo l'avvio. I colori sono token `light-dark()` in `tokens.css`, il tema è il `<meta name="color-scheme">` (guide Modern Web Guidance `dark-mode` e `dark-mode-toggle`). I fogli dei moduli si toccano solo dove i token nuovi li romperebbero: il loro restyling è la fase 2.

**Tech Stack:** ES modules nativi, nessun bundler, nessuna dipendenza. Test con `node --test`, solo logica pura e controlli testuali su CSS e HTML. Verifica nel browser con Chrome senza interfaccia pilotato via DevTools Protocol (script in scratchpad, fuori dal repository).

**Specifica:** `docs/superpowers/specs/2026-12-12-rinnovo-design.md` — decisioni 1, 1b, 2, 3 (solo il guscio), 9 (zone sicure); «In che ordine», punto 1.

---

## Come si lavora qui

```bash
python3 -m http.server 8925          # i moduli ES non partono da file://
node --test tests/*.test.mjs         # tutta la suite — atteso all'inizio: 386 pass
node --test tests/sezioni.test.mjs   # un file solo
```

- **Niente commit.** L'autore non ha chiesto di committare (regola globale: si committa solo su richiesta). Ogni task finisce con la suite verde, non con un commit.
- **Niente rilascio a fine fase.** La specifica fa uscire le fasi 1 e 2 insieme come **2.0.0**: `versione.js` e `sw.js` restano a 1.16.0, il numero si alza alla fine della fase 2.
- **Il sito nel browser è rotto fra il Task 4 e il Task 7**: il Task 4 toglie dallo store funzioni che il vecchio `main.js` importa, e il `main.js` nuovo arriva nel Task 7. I test in node restano verdi a ogni task; la prova nel browser è il Task 9.
- Ogni commento nel codice spiega **perché**, in italiano. Nomi in italiano.

## Mappa dei file

| File | Cosa | Stato |
|---|---|---|
| `assets/js/core/preferenze.js` | cosa si salva: tema, suoni, assetto. Migrazione dalla chiave vecchia. Puro | nuovo |
| `assets/js/core/mazzo.js` | un giro di carte: chi sbagli torna in fondo. Puro | nuovo |
| `assets/js/core/sezioni.js` | le quattro sezioni, le loro pagine, i rimandi, i titoli. Puro | nuovo |
| `assets/js/core/tema.js` | scrive il tema nel `<meta name="color-scheme">` e nei `theme-color` | nuovo |
| `assets/js/core/guscio.js` | binario/barra in basso, testata, sottovoci; segna la pagina corrente | nuovo |
| `assets/js/core/impostazioni.js` | il `<dialog>`: aspetto (automatico, giorno, notte) e versione | nuovo |
| `assets/js/core/store.js` | riscritto: solo preferenze, chiave nuova | riscritto |
| `assets/js/core/router.js` | rimandi (`defineAlias`), rotta iniziale, transizione e fuoco | riscritto |
| `assets/js/main.js` | rotte, ricerca, scorciatoie, avvio | riscritto |
| `assets/js/core/ui.js` | icone nuove, `coloreDi()` | modificato |
| `assets/js/modules/studio.js` | senza «segna come letto» né barra d'avanzamento | riscritto |
| `assets/js/modules/ripasso.js` | senza Leitner: un giro mescolato | riscritto |
| `assets/js/modules/monitor.js`, `debriefing.js`, `scenari.js`, `intervento.js`, `simulazioni.js` | via `saveRun`, `setRibbonRhythm`, contatori salvati; parole del guscio | modificati |
| `assets/js/modules/progressi.js`, `assets/js/core/ribbon.js` | — | **cancellati** |
| `assets/css/tokens.css`, `base.css`, `app.css`, `mobile.css` | la faccia e il guscio | riscritti |
| `assets/css/modules.css`, `intervento.css`, `lifepak.css` | solo le righe che i token nuovi romperebbero, e le regole morte dei progressi | modificati |
| `index.html`, `manifest.webmanifest`, `assets/icons/icon-*.png`, `sw.js` | font di sistema, tema senza lampeggio, colori nuovi, cache completa | modificati |
| `tests/preferenze.test.mjs`, `tests/mazzo.test.mjs`, `tests/sezioni.test.mjs`, `tests/faccia.test.mjs` | — | nuovi |
| `tests/stili.test.mjs` | zone sicure, foglio delle impostazioni | modificato |
| `CLAUDE.md` | struttura, trappole, stato | modificato |

---

### Task 1: Le preferenze

**Files:**
- Create: `assets/js/core/preferenze.js`
- Test: `tests/preferenze.test.mjs`

- [x] **Step 1: Scrivere il test che fallisce**

`tests/preferenze.test.mjs`:

```js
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
```

- [x] **Step 2: Lanciarlo e vederlo fallire**

Run: `node --test tests/preferenze.test.mjs`
Expected: FAIL — `Cannot find module '.../assets/js/core/preferenze.js'`

- [x] **Step 3: Scrivere `assets/js/core/preferenze.js`**

```js
/* =====================================================================
   preferenze.js — cosa la console si ricorda di te. Puro.

   Solo preferenze: il tema, se i suoni del monitor sono spenti, e con
   che equipaggio esci. Fino alla 1.16 qui c'erano anche i progressi —
   capitoli letti, scatole del ripasso, storico dei punteggi — e sono
   spariti con la specifica del rinnovo (decisione 1b): Safari cancella i
   dati di un sito dopo sette giorni senza visite, e un avanzamento che si
   azzera senza avvisare è peggio di nessun avanzamento.

   Niente DOM e niente localStorage qui: chi legge e scrive è store.js.
   Così le regole si collaudano in node.
   ===================================================================== */

export const CHIAVE = 'consoletssa.preferenze';
/* La chiave della 1.x, con dentro i progressi. Al primo avvio della 2.0
   se ne salva quello che è una preferenza e poi si cancella. */
export const CHIAVE_VECCHIA = 'consoletssa.v1';

export const TEMI = Object.freeze(['auto', 'giorno', 'notte']);

/* Il valore del <meta name="color-scheme"> per ogni tema: «light dark»
   vuol dire «come il telefono» (guida dark-mode-toggle). */
const SCHEMI = Object.freeze({ auto: 'light dark', giorno: 'light', notte: 'dark' });

export const PREFERENZE_INIZIALI = Object.freeze({
  tema: 'auto',
  audio: Object.freeze({ muto: false }),
  assetto: null,
});

const oggetto = (x) => Boolean(x) && typeof x === 'object' && !Array.isArray(x);

/** Preferenze sempre valide e congelate, qualunque cosa ci fosse salvata. */
export function normalizza(grezze) {
  const g = oggetto(grezze) ? grezze : {};
  return Object.freeze({
    tema: TEMI.includes(g.tema) ? g.tema : PREFERENZE_INIZIALI.tema,
    audio: Object.freeze({ muto: oggetto(g.audio) ? Boolean(g.audio.muto) : false }),
    /* l'assetto lo convalida core/lobby.js, che sa com'è fatto */
    assetto: oggetto(g.assetto) ? g.assetto : null,
  });
}

/** Dalla chiave vecchia si tengono i suoni e l'assetto. Il tema no:
    «monitor» era quello di partenza di tutti, non una scelta. */
export function migraDaVecchie(vecchie) {
  if (!oggetto(vecchie)) return PREFERENZE_INIZIALI;
  return normalizza({ audio: vecchie.audio, assetto: vecchie.assetto });
}

export const schemaColore = (tema) => SCHEMI[tema] || SCHEMI.auto;
```

- [x] **Step 4: Lanciarlo e vederlo passare**

Run: `node --test tests/preferenze.test.mjs`
Expected: PASS, 8 test.

---

### Task 2: Il giro di carte

**Files:**
- Create: `assets/js/core/mazzo.js`
- Test: `tests/mazzo.test.mjs`

- [x] **Step 1: Scrivere il test che fallisce**

`tests/mazzo.test.mjs`:

```js
/* =====================================================================
   Collaudo del giro di carte. Senza scatole né scadenze — le carte non
   si ricordano più di te fra una visita e l'altra — ma dentro il giro la
   regola buona resta: quella che non sai torna in fondo, e la rivedi
   prima di finire.
   ===================================================================== */

import test from 'node:test';
import assert from 'node:assert/strict';

import { nuovoMazzo, rispondi, cartaCorrente, finito } from '../assets/js/core/mazzo.js';

const IDS = ['a', 'b', 'c'];

test('un mazzo nuovo parte dalla prima carta, nell\'ordine della mescolata', () => {
  const m = nuovoMazzo(IDS, (x) => [...x].reverse());
  assert.equal(cartaCorrente(m), 'c');
  assert.equal(m.carte, 3);
  assert.equal(finito(m), false);
});

test('la carta che sai va via', () => {
  const m = rispondi(nuovoMazzo(IDS), 'si');
  assert.equal(cartaCorrente(m), 'b');
  assert.equal(m.fatte, 1);
  assert.equal(m.sbagliate, 0);
});

test('quella che non sai torna in fondo e la rivedi prima della fine', () => {
  let m = nuovoMazzo(IDS);
  m = rispondi(m, 'no');
  m = rispondi(m, 'si');
  m = rispondi(m, 'si');
  assert.equal(cartaCorrente(m), 'a');
  m = rispondi(m, 'si');
  assert.equal(finito(m), true);
  assert.equal(m.fatte, 4);
  assert.equal(m.sbagliate, 1);
  assert.equal(m.carte, 3);
});

test('un mazzo finito non va oltre', () => {
  const m = rispondi(nuovoMazzo(['a']), 'si');
  assert.equal(cartaCorrente(m), null);
  assert.equal(rispondi(m, 'si'), m);
});

test('rispondere non tocca il mazzo di prima', () => {
  const m = nuovoMazzo(IDS);
  const dopo = rispondi(m, 'no');
  assert.equal(m.i, 0);
  assert.deepEqual([...m.coda], IDS);
  assert.notEqual(dopo, m);
  assert.ok(Object.isFrozen(dopo));
  assert.ok(Object.isFrozen(dopo.coda));
});

test('la mescolata riceve una copia, non l\'elenco originale', () => {
  const ids = [...IDS];
  nuovoMazzo(ids, (x) => x.reverse());
  assert.deepEqual(ids, IDS);
});

test('un mazzo vuoto è già finito', () => {
  const m = nuovoMazzo([]);
  assert.equal(finito(m), true);
  assert.equal(cartaCorrente(m), null);
});
```

- [x] **Step 2: Lanciarlo e vederlo fallire**

Run: `node --test tests/mazzo.test.mjs`
Expected: FAIL — `Cannot find module '.../assets/js/core/mazzo.js'`

- [x] **Step 3: Scrivere `assets/js/core/mazzo.js`**

```js
/* =====================================================================
   mazzo.js — un giro di carte, dall'inizio alla fine. Puro.

   Non ricorda niente fra una visita e l'altra: le scatole di Leitner e
   le scadenze sono sparite insieme ai progressi (specifica del rinnovo,
   decisione 1b). Dentro il giro però la regola resta quella buona: la
   carta che non sai torna in fondo al mazzo, e la rivedi prima di finire.

   Ogni risposta restituisce un mazzo nuovo: quello di prima non cambia.
   ===================================================================== */

/**
 * @param {string[]} ids                       le carte del giro
 * @param {(ids: string[]) => string[]} mescola riceve una copia
 */
export function nuovoMazzo(ids, mescola = (x) => x) {
  return Object.freeze({
    coda: Object.freeze(mescola([...ids])),
    i: 0,
    carte: ids.length,  // quante carte diverse: la coda si allunga, queste no
    fatte: 0,           // quante risposte date
    sbagliate: 0,       // quante volte «non la sapevo»
  });
}

export const cartaCorrente = (m) => (m.i < m.coda.length ? m.coda[m.i] : null);

export const finito = (m) => m.i >= m.coda.length;

/** esito: 'si' (la sapevo) oppure 'no' (non la sapevo: torna in fondo). */
export function rispondi(m, esito) {
  if (finito(m)) return m;
  const sbagliata = esito === 'no';
  return Object.freeze({
    ...m,
    coda: Object.freeze(sbagliata ? [...m.coda, cartaCorrente(m)] : m.coda),
    i: m.i + 1,
    fatte: m.fatte + 1,
    sbagliate: m.sbagliate + (sbagliata ? 1 : 0),
  });
}
```

- [x] **Step 4: Lanciarlo e vederlo passare**

Run: `node --test tests/mazzo.test.mjs`
Expected: PASS, 7 test.

---

### Task 3: Le quattro sezioni

**Files:**
- Create: `assets/js/core/sezioni.js`
- Test: `tests/sezioni.test.mjs`

- [x] **Step 1: Scrivere il test che fallisce**

`tests/sezioni.test.mjs` (il Task 7 ci aggiunge i controlli su `main.js` e sui file cancellati, che adesso fallirebbero):

```js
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
  assert.equal(sezioneDi('corpo').chiave, 'manuale');
  assert.equal(sezioneDi('studio').chiave, 'manuale');
  assert.equal(sezioneDi('monitor').chiave, 'bordo');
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
});

test('le sezioni non si possono modificare per sbaglio', () => {
  assert.ok(Object.isFrozen(SEZIONI));
  assert.ok(SEZIONI.every((s) => Object.isFrozen(s) && Object.isFrozen(s.voci)));
});
```

- [x] **Step 2: Lanciarlo e vederlo fallire**

Run: `node --test tests/sezioni.test.mjs`
Expected: FAIL — `Cannot find module '.../assets/js/core/sezioni.js'`

- [x] **Step 3: Scrivere `assets/js/core/sezioni.js`**

```js
/* =====================================================================
   sezioni.js — le quattro sezioni della console e le pagine dentro
   ognuna. Puro.

   Il turno sta al centro (specifica del rinnovo, decisione 1): si apre
   lì. Intorno, Bordo con gli strumenti veri, il Manuale, gli Esercizi.
   Da qui escono la barra in basso, il binario a sinistra con le
   sottovoci, il selettore delle sottovoci sul telefono e il titolo della
   scheda: una tabella sola, così le quattro cose non si contraddicono.

   `voci` sono le pagine che si raggiungono dalla barra; `figlie` quelle
   che stanno nella sezione ma ci si arriva da dentro (l'intervento parte
   dal turno, non dalla barra).
   ===================================================================== */

const congela = (sezione) => Object.freeze({
  ...sezione,
  voci: Object.freeze(sezione.voci.map((v) => Object.freeze(v))),
  figlie: Object.freeze((sezione.figlie || []).map((f) => Object.freeze(f))),
});

export const SEZIONI = Object.freeze([
  {
    chiave: 'turno', etichetta: 'Turno', icona: 'turno',
    voci: [{ rotta: 'turno', etichetta: 'Turno' }],
    figlie: [{ rotta: 'intervento', etichetta: 'Intervento' }],
  },
  {
    /* Il foglio dei codici e la guida al cartellino arrivano nella fase 2 */
    chiave: 'bordo', etichetta: 'Bordo', icona: 'monitor',
    voci: [{ rotta: 'monitor', etichetta: 'LIFEPAK' }],
  },
  {
    chiave: 'manuale', etichetta: 'Manuale', icona: 'manuale',
    voci: [{ rotta: 'studio', etichetta: 'Capitoli' }, { rotta: 'corpo', etichetta: 'Corpo' }],
  },
  {
    chiave: 'esercizi', etichetta: 'Esercizi', icona: 'esercizi',
    voci: [{ rotta: 'ripasso', etichetta: 'Carte' }, { rotta: 'scenari', etichetta: 'Scenari a domande' }],
  },
].map(congela));

/* Gli indirizzi che non sono pagine: quelli vecchi, che i colleghi
   possono avere nei preferiti, e i nomi delle sezioni. Il router li
   riscrive al posto, senza lasciare un passo in più nella cronologia. */
export const ALIAS = Object.freeze({
  simulazioni: 'turno',
  progressi: 'turno',
  bordo: 'monitor',
  manuale: 'studio',
  esercizi: 'ripasso',
});

export const ROTTA_INIZIALE = 'turno';

export const risolviAlias = (rotta) => ALIAS[rotta] || rotta;

const pagineDi = (s) => [...s.voci, ...s.figlie];

/** Tutte le pagine che stanno in una sezione, voci e figlie. */
export const rotteDelleSezioni = () => SEZIONI.flatMap((s) => pagineDi(s).map((p) => p.rotta));

/** La sezione di una pagina. Quella che non c'è finisce nel turno. */
export function sezioneDi(rotta) {
  const r = risolviAlias(rotta);
  return SEZIONI.find((s) => pagineDi(s).some((p) => p.rotta === r)) || SEZIONI[0];
}

/** «Corpo · Manuale»: la pagina e la sezione, o la sezione sola quando coincidono. */
export function titoloDi(rotta) {
  const r = risolviAlias(rotta);
  const sezione = SEZIONI.find((s) => pagineDi(s).some((p) => p.rotta === r));
  if (!sezione) return 'Console TSSA';
  const pagina = pagineDi(sezione).find((p) => p.rotta === r);
  return pagina.etichetta === sezione.etichetta
    ? sezione.etichetta
    : `${pagina.etichetta} · ${sezione.etichetta}`;
}
```

- [x] **Step 4: Lanciarlo e vederlo passare**

Run: `node --test tests/sezioni.test.mjs`
Expected: PASS, 9 test.

---

### Task 4: Via i progressi

Lo store si riduce alle preferenze; i moduli smettono di salvare letture, carte, punteggi e risposte ai ritmi; spariscono la pagina Progressi e la striscia ECG in testata («niente tracciato in testa», decisione 2). **Dopo questo task il sito nel browser non parte** finché il Task 7 non riscrive `main.js`.

**Files:**
- Rewrite: `assets/js/core/store.js`
- Rewrite: `assets/js/modules/studio.js`, `assets/js/modules/ripasso.js`
- Modify: `assets/js/core/ui.js`, `assets/js/modules/monitor.js`, `assets/js/modules/debriefing.js`, `assets/js/modules/scenari.js`, `assets/js/modules/intervento.js`
- Delete: `assets/js/modules/progressi.js`, `assets/js/core/ribbon.js`

- [x] **Step 1: Riscrivere `assets/js/core/store.js`**

```js
/* =====================================================================
   store.js — le preferenze in localStorage, immutabili in lettura.
   Ogni scrittura produce un nuovo oggetto: niente mutazioni in-place.

   Solo preferenze (tema, suoni, assetto): le regole stanno in
   preferenze.js, che è puro. I progressi della 1.x non ci sono più —
   la chiave vecchia si legge una volta, se ne salvano suoni e assetto,
   e si cancella, così non restano dati fantasma.
   ===================================================================== */

import {
  CHIAVE, CHIAVE_VECCHIA, PREFERENZE_INIZIALI, normalizza, migraDaVecchie,
} from './preferenze.js';

const listeners = new Set();
let state = carica();

function leggiJson(chiave) {
  const grezzo = localStorage.getItem(chiave);
  return grezzo ? JSON.parse(grezzo) : null;
}

function persist(next) {
  try {
    localStorage.setItem(CHIAVE, JSON.stringify(next));
  } catch (err) {
    // archivio pieno o bloccato (navigazione privata): si va avanti in
    // memoria, ma va detto
    console.warn('[store] salvataggio non riuscito', err);
    return false;
  }
  return true;
}

/* Al primo avvio della 2.0: dai progressi vecchi si tengono le due cose
   che sono preferenze, il resto si butta. La chiave vecchia si cancella
   anche se era illeggibile: tenerla non servirebbe a nessuno. */
function migra() {
  let vecchie = null;
  try {
    vecchie = leggiJson(CHIAVE_VECCHIA);
  } catch (err) {
    console.warn('[store] progressi vecchi illeggibili, li cancello', err);
  }
  const preferenze = migraDaVecchie(vecchie);
  try {
    localStorage.removeItem(CHIAVE_VECCHIA);
  } catch (err) {
    console.warn('[store] non riesco a cancellare i progressi vecchi', err);
  }
  if (vecchie) persist(preferenze);
  return preferenze;
}

function carica() {
  try {
    const salvate = leggiJson(CHIAVE);
    return salvate ? normalizza(salvate) : migra();
  } catch (err) {
    console.warn('[store] preferenze illeggibili, riparto da quelle iniziali', err);
    return PREFERENZE_INIZIALI;
  }
}

function notifica() {
  listeners.forEach((fn) => {
    try { fn(state); } catch (err) { console.error('[store] listener in errore', err); }
  });
}

/** Le preferenze correnti (congelate: non si modificano direttamente). */
export const getState = () => state;

/** Aggiornamento immutabile: si salva e si avvisano gli iscritti. */
export function update(patch) {
  const delta = typeof patch === 'function' ? patch(state) : patch;
  state = normalizza({ ...state, ...delta });
  persist(state);
  notifica();
  return state;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Un'altra scheda ha cambiato le preferenze: si rileggono. */
export function ricarica() {
  state = carica();
  notifica();
}
```

- [x] **Step 2: Aggiungere a `assets/js/core/ui.js` le icone nuove e `coloreDi()`**

Nella tabella `PATHS`, togliere la riga `progressi: ...` e aggiungere, prima di `search:`:

```js
  turno: '<path d="M2.5 16.5V7.5a1 1 0 0 1 1-1h11v10"/><path d="M14.5 10h3.6l3.4 3.6v2.9h-2.5"/><path d="M2.5 16.5h3M9.5 16.5h5.5"/><circle cx="7.5" cy="16.5" r="2"/><circle cx="17" cy="16.5" r="2"/><path d="M8.5 9v4M6.5 11h4"/>',
  manuale: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM13 4h5.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H13z"/>',
  esercizi: '<rect x="3" y="6" width="14" height="13" rx="2"/><path d="M7 3h11a2 2 0 0 1 2 2v11"/><path d="M7 11h6M7 15h4"/>',
  impostazioni: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
```

E in fondo al file, dopo `scoreRing`:

```js
/* --------------------------- colori dei token ----------------------- */
/**
 * Il colore vero di un token, da dare a un canvas.
 * Con `light-dark()` getPropertyValue('--phos') restituisce la formula,
 * non il colore, e un canvas non la capisce: tiene il colore di prima
 * senza dire niente. Una sonda nel documento la fa risolvere al browser.
 */
export function coloreDi(token) {
  const sonda = el('span', { hidden: true, style: { color: `var(${token})` } });
  document.body.append(sonda);
  const colore = getComputedStyle(sonda).color;
  sonda.remove();
  return colore;
}
```

- [x] **Step 3: Riscrivere `assets/js/modules/studio.js`**

```js
/* =====================================================================
   studio.js — il manuale: indice e capitolo.

   Fino alla 1.16 c'erano il «segna come letto» e la barra
   dell'avanzamento. Sono spariti con i progressi (specifica del rinnovo,
   decisione 1b): Safari cancella i dati di un sito dopo sette giorni
   senza visite, e un avanzamento che si azzera da solo mente. La faccia
   nuova del manuale arriva con la fase 2.
   ===================================================================== */

import { el, $, fold } from '../core/dom.js';
import { renderMarkdown } from '../core/markdown.js';
import { loadManual } from '../core/manual.js';
import { icon } from '../core/ui.js';
import { navigate } from '../core/router.js';

let manual = null;
/* Il capitolo aperto per ultimo, solo per questa visita: se dal Turno
   torni al Manuale ritrovi il segno. Non si salva. */
let ultimoCapitolo = null;

/* ------------------------------ indice ------------------------------ */
function buildToc(chapters, activeSlug, filter) {
  const term = fold(filter || '');
  const wrap = el('div.toc-body');
  let lastPart = null;

  const visible = term
    ? chapters.filter((c) => fold(c.title).includes(term) || c.plain.includes(term))
    : chapters;

  if (!visible.length) {
    wrap.append(el('p', { class: 'study-empty', text: 'Nessun capitolo trovato.' }));
    return wrap;
  }

  visible.forEach((c) => {
    if (c.part !== lastPart) {
      lastPart = c.part;
      wrap.append(el('p.toc-part', { text: c.part }));
    }
    wrap.append(el('a', {
      href: `#/studio/${c.slug}`,
      class: c.slug === activeSlug ? 'active' : '',
    }, [
      el('span.n', { text: String(c.n) }),
      el('span', { text: c.title }),
    ]));
  });
  return wrap;
}

/* ----------------------------- capitolo ----------------------------- */
function chapterView(chapter) {
  const body = el('article.prose');
  body.innerHTML = renderMarkdown(chapter.markdown);

  const idx = manual.chapters.indexOf(chapter);
  const prev = manual.chapters[idx - 1];
  const next = manual.chapters[idx + 1];

  const nav = el('div.chapter-nav', {}, [
    prev
      ? el('button.btn', { type: 'button', onclick: () => navigate('studio', prev.slug) },
        [icon('prev'), `${prev.n}. ${prev.title}`])
      : el('span', { style: { flex: '1' } }),
    next
      ? el('button.btn.pri', { type: 'button', onclick: () => navigate('studio', next.slug) },
        [`${next.n}. ${next.title}`, icon('next')])
      : el('button.btn.pri', { type: 'button', onclick: () => navigate('ripasso') },
        ['Vai alle carte', icon('next')]),
  ]);

  return el('div.chapter', {}, [
    el('p.lbl', { text: `${chapter.part} · capitolo ${chapter.n}` }),
    el('h2', { text: chapter.title }),
    body,
    nav,
  ]);
}

/* ------------------------------ vista ------------------------------- */
export async function render(params) {
  manual = await loadManual();

  const slug = params?.[0] || ultimoCapitolo || manual.chapters[0].slug;
  const chapter = manual.chapters.find((c) => c.slug === slug) || manual.chapters[0];
  ultimoCapitolo = chapter.slug;

  const search = el('input.toc-search', {
    type: 'search', placeholder: 'Filtra i capitoli…', 'aria-label': 'Filtra i capitoli',
  });
  // Su schermo stretto l'indice parte chiuso: senza questo pulsante
  // resterebbe irraggiungibile.
  const tocToggle = el('button.btn.sm.toc-toggle', {
    type: 'button', 'aria-expanded': 'false',
  }, ['Indice dei capitoli', icon('next')]);
  const tocHost = el('nav.toc', { 'aria-label': 'Indice del manuale' }, [
    tocToggle, search, buildToc(manual.chapters, chapter.slug, ''),
  ]);
  tocToggle.addEventListener('click', () => {
    const open = tocHost.classList.toggle('open');
    tocToggle.setAttribute('aria-expanded', String(open));
  });
  search.addEventListener('input', () => {
    $('.toc-body', tocHost).replaceWith(buildToc(manual.chapters, chapter.slug, search.value));
  });

  return el('div.view', {}, [
    el('div.study', {}, [tocHost, el('div.study-main', {}, [chapterView(chapter)])]),
  ]);
}
```

- [x] **Step 4: Riscrivere `assets/js/modules/ripasso.js`**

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
    el('span', { text: `carta ${mazzo.i + 1} di ${mazzo.coda.length}` }));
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
    el('p.meta', {}, [el('span', { text: 'giro finito' })]),
    el('p.q', { text: `${mazzo.carte} carte ripassate.` }),
    el('p.a', { text: bilancio }),
  ]));
  mount(nodi.actions,
    el('button.btn.pri', { type: 'button', onclick: avvia }, [icon('refresh'), 'Un altro giro']),
    el('button.btn', { type: 'button', onclick: () => navigate('turno') }, ['Vai al turno']));
}

function avvia() {
  mazzo = nuovoMazzo(carteDelGruppo().map((c) => c.id), shuffle);
  nodi.count.textContent = '0 risposte';
  mount(nodi.cardHost, nodi.card);
  mount(nodi.actions, nodi.showBtn, nodi.grade, nodi.capBtn);
  renderCarta();
}

function chipGruppi() {
  const chips = GRUPPI.map((g) => el('button.chip', {
    type: 'button', 'aria-pressed': String(gruppo === g.id), 'data-g': g.id,
    onclick: () => {
      gruppo = g.id;
      chips.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.g === g.id)));
      avvia();
    },
  }, [`${g.label} · ${CARTE.filter(g.filtro).length}`]));
  return chips;
}

export function render() {
  const meta = el('p.meta');
  const q = el('p.q', { text: '—' });
  const a = el('p.a', { hidden: true });
  const card = el('div.fcard', {}, [meta, q, a]);
  const showBtn = el('button.btn.pri', { type: 'button' }, [icon('info'), 'Mostra la risposta']);
  const grade = el('div.grade', { hidden: true }, [
    el('button.btn.g1', { type: 'button', onclick: () => valuta('no') }, ['Non la sapevo']),
    el('button.btn.g3', { type: 'button', onclick: () => valuta('si') }, ['La sapevo']),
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
    count: el('span', { class: 'lbl', style: { margin: '0' }, text: '0 risposte' }),
  };

  const view = el('div.view', {}, [
    el('div.view-head', {}, [
      el('h2', { text: 'Carte' }),
      el('p', { text: 'Domande secche sui punti che vengono chiesti. Rispondi a mente, poi guarda la risposta: quella che non sapevi torna in fondo al mazzo, e la rivedi prima di finire.' }),
    ]),
    el('div.card.tight', { style: { marginBottom: '16px' } }, [
      el('div.row', {}, [
        el('span.lbl', { style: { margin: '0' }, text: `${CARTE.length} carte, mescolate a ogni giro` }),
        el('span.spacer'),
        nodi.count,
        el('button.btn.sm', { type: 'button', onclick: avvia }, [icon('refresh'), 'Rimescola']),
      ]),
      el('div.row', { style: { marginTop: '10px' } }, chipGruppi()),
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

- [x] **Step 5: `assets/js/modules/monitor.js` — il quiz conta solo per questa visita, niente striscia**

Togliere le due importazioni:

```js
import { recordRhythmAnswer, getState } from '../core/store.js';
```
```js
import { setRibbonRhythm } from '../core/ribbon.js';
```

In `setRhythm`, sostituire

```js
    scope.setRhythm(key);
    setRibbonRhythm(key);
    syncButtons(key);
```
con
```js
    scope.setRhythm(key);
    syncButtons(key);
```

Sotto `let quiz = null;   // {key} quando la modalità quiz è attiva` aggiungere:

```js
  /* Il conto del quiz vale per questa visita e basta: non si salva più
     (specifica del rinnovo, decisione 1b). */
  let conto = { viste: 0, giuste: 0 };
```

In `renderQuizIdle`, sostituire

```js
    const { seen, ok } = getState().rhythmQuiz;
    mount(quizBar,
      el('span.q', { text: 'Riconosci il ritmo' }),
      el('span', { class: 'lbl', style: { margin: '0', textTransform: 'none', letterSpacing: '0', fontFamily: 'var(--body)' },
        text: seen ? `${ok}/${seen} corretti finora` : 'Il monitor mostra un ritmo a caso: dillo tu.' }),
```
con
```js
    mount(quizBar,
      el('span.q', { text: 'Riconosci il ritmo' }),
      el('span', { class: 'lbl', style: { margin: '0', textTransform: 'none', letterSpacing: '0', fontFamily: 'var(--body)' },
        text: conto.viste ? `${conto.giuste}/${conto.viste} corretti finora` : 'Il monitor mostra un ritmo a caso: dillo tu.' }),
```

In `startQuiz`, sostituire

```js
    scope.setRhythm(quiz.key, '#34D399');
    setRibbonRhythm(quiz.key);
```
con
```js
    scope.setRhythm(quiz.key, '#34D399');
```

In `answerQuiz`, sostituire `    recordRhythmAnswer(correct, right);` con

```js
    conto = { viste: conto.viste + 1, giuste: conto.giuste + (correct ? 1 : 0) };
```

e, più sotto nella stessa funzione,

```js
    const { seen, ok } = getState().rhythmQuiz;
    mount(quizBar,
      el('span.q', { text: `${ok}/${seen} corretti` }),
```
con
```js
    mount(quizBar,
      el('span.q', { text: `${conto.giuste}/${conto.viste} corretti` }),
```

- [x] **Step 6: `assets/js/modules/debriefing.js` — niente storico, colori risolti**

Sostituire le importazioni

```js
import { icon, scoreRing } from '../core/ui.js';
import { navigate } from '../core/router.js';
import { setRibbonRhythm } from '../core/ribbon.js';
import { saveRun } from '../core/store.js';
```
con
```js
import { icon, scoreRing, coloreDi } from '../core/ui.js';
import { navigate } from '../core/router.js';
```

Nel grafico dei parametri, sostituire

```js
      const stile = getComputedStyle(document.documentElement);
      const inchiostro = stile.getPropertyValue('--ink-3').trim() || '#7B8D9B';
      const linea = stile.getPropertyValue('--phos').trim() || '#34D399';
      const bordo = stile.getPropertyValue('--line').trim() || '#24313B';
```
con
```js
      /* I token sono light-dark(): il canvas vuole il colore risolto */
      const inchiostro = coloreDi('--ink-3');
      const linea = coloreDi('--phos');
      const bordo = coloreDi('--line');
```

In `mostraDebriefing`, sostituire

```js
  n?.mon?.lp?.distruggi();
  setRibbonRhythm('sinusale');

  saveRun({
    id: caso.id,
    titolo: caso.titolo,
    tipo: caso.tipo,
    score: Math.round(p.punti),
    max: p.max,
    seconds: p.secondi,
    errori: [
      ...p.necessarie.filter((r) => !r.fatta).map((r) => r.id),
      ...p.dannose.map((r) => r.id),
    ],
  });

```
con
```js
  n?.mon?.lp?.distruggi();

```

e il bottone

```js
          el('button.btn', { type: 'button', onclick: () => navigate('simulazioni') }, ['Altri scenari']),
```
con
```js
          el('button.btn', { type: 'button', onclick: () => navigate('turno') }, ['Torna al turno']),
```

- [x] **Step 7: `assets/js/modules/scenari.js` — niente storico, niente striscia**

Togliere le importazioni

```js
import { setRibbonRhythm } from '../core/ribbon.js';
import { saveRun } from '../core/store.js';
```

Sostituire

```js
  setRibbonRhythm(caso.ritmo);
  log('Monitor applicato');
```
con
```js
  log('Monitor applicato');
```

Sostituire

```js
  host.lp.setMessaggio('COLLEGARE GLI ELETTRODI');
  setRibbonRhythm('sinusale');
```
con
```js
  host.lp.setMessaggio('COLLEGARE GLI ELETTRODI');
```

In `debrief()`, togliere il blocco intero

```js
  if (!S.salvato) {
    S.salvato = true;
    saveRun({
      id: caso.id,
      titolo: caso.titolo,
      tipo: caso.tipo,
      score: ok,
      max: PUNTI_MAX,
      seconds: S.tPrimaria,
      errori: S.punti.filter((p) => !p.ok).map((p) => p.passo),
    });
  }

```

Nell'oggetto di stato `S`, togliere la riga `    salvato: false,`.

In `vistaElenco()`, togliere il paragrafo col bottone di ritorno — sul telefono le sottovoci in testa fanno già da ritorno, sul computer il binario:

```js
    el('p', { style: { marginTop: 'var(--sp-4)' } }, [
      el('button.btn.sm', { type: 'button', onclick: () => navigate('simulazioni') },
        ['← Torna agli interventi']),
    ]),
```

(la parentesi che chiude l'array di `el('div.view', ...)` resta: dopo la cancellazione l'ultimo elemento è `el('div.pickgrid', ...)`).

- [x] **Step 8: `assets/js/modules/intervento.js` — niente striscia**

Togliere `import { setRibbonRhythm } from '../core/ribbon.js';` e la riga `    setRibbonRhythm(s.ritmo);` nel blocco `if (collegato) { ... }`.

- [x] **Step 9: Cancellare la pagina Progressi e la striscia**

```bash
rm assets/js/modules/progressi.js assets/js/core/ribbon.js
```

- [x] **Step 10: Controllare che i riferimenti restino solo in `main.js`**

Run: `grep -rn "ribbon\|saveRun\|gradeCard\|dueCards\|boxCounts\|markRead\|isRead\|touchStreak\|recordRhythmAnswer\|rhythmQuiz\|setTheme\|modules/progressi" assets/js`
Expected: righe solo in `assets/js/main.js`, che il Task 7 riscrive.

Run: `node --test tests/*.test.mjs`
Expected: PASS — 386 di prima + 24 dei Task 1-3 = 410.

---

### Task 5: La faccia — token e tipografia

**Files:**
- Rewrite: `assets/css/tokens.css`, `assets/css/base.css`
- Test: `tests/faccia.test.mjs` (nuovo; i Task 7 e 8 ci aggiungono i controlli su `index.html` e sul manifest)

- [x] **Step 1: Scrivere il test che fallisce**

`tests/faccia.test.mjs`:

```js
/* =====================================================================
   Collaudo della faccia: carta, inchiostro, un rosso solo.

   Si legge il CSS come testo, come in stili.test.mjs. Quello che si
   controlla sono le promesse della specifica del rinnovo (decisione 2)
   che si rompono senza che nessuno se ne accorga: un grigio che scende
   sotto il 4,5:1 di notte, un font che torna a scaricarsi da Google, un
   maiuscoletto che rientra dalla finestra.
   ===================================================================== */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const testo = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const TOKENS = testo('assets/css/tokens.css');
const FOGLI = ['tokens.css', 'base.css', 'app.css', 'modules.css', 'lifepak.css', 'intervento.css', 'mobile.css'];

/** [giorno, notte] di un token scritto come light-dark(#xxxxxx, #yyyyyy). */
function coppia(nome) {
  const m = new RegExp(`--${nome}:\\s*light-dark\\((#[0-9A-Fa-f]{6}),\\s*(#[0-9A-Fa-f]{6})\\)`).exec(TOKENS);
  assert.ok(m, `--${nome} non è una coppia light-dark() di esadecimali`);
  return [m[1].toUpperCase(), m[2].toUpperCase()];
}

/** Un token che non cambia fra giorno e notte. */
function fisso(nome) {
  const m = new RegExp(`--${nome}:\\s*(#[0-9A-Fa-f]{6})\\s*;`).exec(TOKENS);
  assert.ok(m, `--${nome} non è un esadecimale fisso`);
  return m[1].toUpperCase();
}

/* Contrasto WCAG 2: luminanza relativa delle due tinte. */
function luminanza(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrasto(a, b) {
  const [chiaro, scuro] = [luminanza(a), luminanza(b)].sort((x, y) => y - x);
  return (chiaro + 0.05) / (scuro + 0.05);
}

test('i testi si leggono sul fondo e sulle superfici, di giorno e di notte', () => {
  const TESTI = ['ink', 'ink-2', 'ink-3', 'cri', 'blue', 'phos', 'amber', 'violet'];
  const FONDI = ['bg', 'surface'];
  [0, 1].forEach((tema) => TESTI.forEach((t) => FONDI.forEach((f) => {
    const c = contrasto(coppia(t)[tema], coppia(f)[tema]);
    assert.ok(c >= 4.5, `${tema ? 'notte' : 'giorno'}: --${t} su --${f} fa ${c.toFixed(2)}:1`);
  })));
});

test('il bianco si legge sul rosso pieno e sulle criticità piene', () => {
  assert.ok(contrasto('#FFFFFF', fisso('cri-pieno')) >= 4.5, 'bianco sul rosso pieno');
  assert.ok(contrasto('#FFFFFF', fisso('cod-rosso')) >= 4.5, 'bianco sul codice rosso');
  assert.ok(contrasto('#FFFFFF', fisso('cod-verde')) >= 4.5, 'bianco sul codice verde');
  assert.ok(contrasto(coppia('ink')[0], fisso('cod-giallo')) >= 4.5, 'inchiostro sul codice giallo');
});

test('è la faccia approvata: carta, inchiostro, rosso CRI, blu cartellino', () => {
  assert.equal(coppia('bg')[0], '#F6F4EF');
  assert.equal(coppia('ink')[0], '#1B1E22');
  assert.equal(coppia('line')[0], '#E4E0D8');
  assert.equal(fisso('cri-pieno'), '#C8202F');
  assert.equal(coppia('blue')[0], '#1F4FA0');
  assert.equal(fisso('cod-giallo'), '#F4D03F');
});

test('lo schermo del monitor resta scuro in tutti e due i temi', () => {
  assert.equal(fisso('scope-bg'), '#0B0F12');
  assert.match(testo('assets/css/lifepak.css'), /\.lp15 \{[^}]*background:\s*#000/);
});

test('nessun carattere da scaricare', () => {
  FOGLI.forEach((f) => assert.doesNotMatch(testo(`assets/css/${f}`),
    /Barlow|IBM Plex|'Inter'|@font-face|@import/, f));
  assert.match(TOKENS, /--body:\s*-apple-system, system-ui/);
});

test('il manuale si legge in serif, a 18 px', () => {
  assert.match(TOKENS, /--serif:\s*ui-serif/);
  assert.match(TOKENS, /--fs-prosa:\s*1\.125rem/);
  const prosa = /\.prose \{([^}]*)\}/.exec(testo('assets/css/base.css'))[1];
  assert.match(prosa, /font-family:\s*var\(--serif\)/);
  assert.match(prosa, /font-size:\s*var\(--fs-prosa\)/);
});

test('niente maiuscoletto e niente monospazio decorativo nel guscio', () => {
  ['base.css', 'app.css'].forEach((f) => {
    const css = testo(`assets/css/${f}`);
    assert.doesNotMatch(css, /text-transform:\s*uppercase/, `${f}: maiuscoletto`);
    assert.doesNotMatch(css, /var\(--mono\)|var\(--disp\)/, `${f}: usa ancora i caratteri di prima`);
  });
});

test('il testo segue la dimensione scelta nel telefono', () => {
  [...TOKENS.matchAll(/--fs-[\w-]+:\s*([^;]+);/g)]
    .forEach(([riga, v]) => assert.match(v.trim(), /rem$/, riga));
  FOGLI.forEach((f) => {
    [...testo(`assets/css/${f}`).matchAll(/(?:^|\})\s*(:root|html)\s*\{([^}]*)\}/gm)]
      .forEach(([, sel, corpo]) => assert.doesNotMatch(corpo, /(?:^|[;\s])font-size\s*:/,
        `${f}: ${sel} fissa la dimensione del testo, e il telefono non la può più cambiare`));
  });
});

test('il tema segue il telefono, e le impostazioni lo possono fissare', () => {
  assert.match(TOKENS, /:root \{\s*color-scheme:\s*light dark;/);
  assert.match(TOKENS, /meta\[name="color-scheme"\]\[content="light"\]\)\s*\{\s*color-scheme:\s*light;/);
  assert.match(TOKENS, /meta\[name="color-scheme"\]\[content="dark"\]\)\s*\{\s*color-scheme:\s*dark;/);
  FOGLI.forEach((f) => assert.doesNotMatch(testo(`assets/css/${f}`), /data-theme/, f));
});

test('nessuna barra di scorrimento sottile: il pollice deve poterla prendere', () => {
  FOGLI.forEach((f) => assert.doesNotMatch(testo(`assets/css/${f}`), /scrollbar-width:\s*thin/, f));
});
```

- [x] **Step 2: Lanciarlo e vederlo fallire**

Run: `node --test tests/faccia.test.mjs`
Expected: FAIL — fra gli altri «--ink non è una coppia light-dark() di esadecimali», «Barlow», «maiuscoletto».

- [x] **Step 3: Riscrivere `assets/css/tokens.css`**

```css
/* =====================================================================
   TOKENS — la faccia della console: carta, inchiostro, un rosso solo.

   Un foglio di colori per due temi. Ogni colore che cambia fra giorno e
   notte si scrive una volta sola con `light-dark()`, che sceglie in base
   a `color-scheme`: il tema segue il telefono, e se dalle impostazioni ne
   fissi uno, lo script in testa a index.html riscrive il
   <meta name="color-scheme"> prima che la pagina si disegni (guide
   dark-mode e dark-mode-toggle di Modern Web Guidance).

   Le coppie di testo e fondo stanno sopra il 4,5:1 in tutti e due i temi:
   `tests/faccia.test.mjs` le ricalcola a ogni collaudo.

   Lo scuro del LIFEPAK e dei tracciati non dipende dal tema: è uno
   schermo, e uno schermo resta nero anche di giorno.
   ===================================================================== */

:root {
  color-scheme: light dark;

  /* --- carta e inchiostro --- */
  --bg: light-dark(#F6F4EF, #141619);
  --surface: light-dark(#FFFFFF, #1D2024);
  --surface-2: light-dark(#FBFAF7, #23272C);
  --surface-3: light-dark(#ECE8E0, #2B2F35);
  --line: light-dark(#E4E0D8, #30353B);
  --line-2: light-dark(#EFECE6, #262A2F);
  --line-forte: light-dark(#D5D0C6, #454B52);
  --ink: light-dark(#1B1E22, #ECEAE6);
  --ink-2: light-dark(#4B5259, #B9BEC4);
  --ink-3: light-dark(#646A71, #979DA4);

  /* --- il rosso della Croce: l'azione principale e gli allarmi, basta --- */
  --cri: light-dark(#C8202F, #FF6B76);   /* come testo e come segno */
  /* Come fondo, col bianco sopra. Di notte il rosso chiaro dei testi
     col bianco sopra non si legge: il fondo resta questo. */
  --cri-pieno: #C8202F;
  --cri-scuro: #A51A27;                   /* il bottone sotto il dito */
  --cri-soft: light-dark(rgba(200, 32, 47, .09), rgba(255, 107, 118, .16));

  /* --- il blu del cartellino: i link e i dati da leggere --- */
  --blue: light-dark(#1F4FA0, #8DB6F5);
  --blue-soft: light-dark(#EAF0F8, rgba(141, 182, 245, .14));

  /* --- gli esiti: andato bene, attenzione --- */
  --phos: light-dark(#1D7A46, #5CC98B);
  --phos-soft: light-dark(rgba(29, 122, 70, .10), rgba(92, 201, 139, .15));
  --amber: light-dark(#8A5A00, #F2B441);
  --amber-soft: light-dark(rgba(138, 90, 0, .10), rgba(242, 180, 65, .15));
  --violet: light-dark(#6B4FB0, #B9A0EA);

  /* --- la criticità, come sul cartellino vero: uguale giorno e notte --- */
  --cod-rosso: #C8202F;
  --cod-giallo: #F4D03F;
  --cod-verde: #2E7D32;
  --cod-bianco: #FFFFFF;

  /* --- gli schermi: monitor, tracciati, corpo --- */
  --scope-bg: #0B0F12;
  --grid-line: rgba(52, 211, 153, .06);
  --stage-luce: light-dark(#FFFFFF, #1E2A33);
  --stage-ombra: light-dark(#E7E1D5, #0B1014);

  --sel: light-dark(rgba(31, 79, 160, .18), rgba(141, 182, 245, .28));
  --shadow-1: 0 1px 2px light-dark(rgba(27, 30, 34, .06), rgba(0, 0, 0, .45));
  --shadow-2: 0 14px 34px -16px light-dark(rgba(27, 30, 34, .28), rgba(0, 0, 0, .8));

  /* --- tipografia: quella del telefono, niente da scaricare --- */
  --body: -apple-system, system-ui, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  --serif: ui-serif, 'New York', Georgia, 'Times New Roman', serif;
  --codice: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
  /* Il condensato dei titoli e il monospazio delle etichette non ci sono
     più. I due nomi restano perché i fogli dei moduli li usano ancora
     (li ripassa la fase 2 del rinnovo): puntano al carattere di sistema. */
  --disp: var(--body);
  --mono: var(--body);

  /* In rem: se nelle impostazioni del telefono il testo è più grande,
     cresce anche qui (guida respect-os-text-scale). */
  --fs-xs: .75rem;       /* 12 */
  --fs-sm: .8125rem;     /* 13 */
  --fs-base: .9375rem;   /* 15 */
  --fs-md: 1.0625rem;    /* 17 */
  --fs-lg: 1.3125rem;    /* 21 */
  --fs-xl: 1.625rem;     /* 26 */
  --fs-2xl: 2rem;        /* 32 */
  --fs-prosa: 1.125rem;  /* 18: il testo del manuale */

  /* --- geometria --- */
  --r-sm: 6px;
  --r-md: 10px;
  --r-lg: 16px;
  --r-full: 999px;

  --sp-1: 4px;
  --sp-2: 8px;
  --sp-3: 12px;
  --sp-4: 16px;
  --sp-5: 22px;
  --sp-6: 30px;
  --sp-7: 42px;

  --rail-w: 248px;
  --max-w: 1420px;

  --ease: cubic-bezier(.22, .61, .36, 1);
}

/* Il tema fissato dalle impostazioni. Lo script in testa a index.html
   scrive «light» o «dark» nel meta, e qui il foglio gli dà retta. Senza
   script il meta resta «light dark» e si segue il telefono: non si rompe
   niente. */
:root:has(> head > meta[name="color-scheme"][content="light"]) { color-scheme: light; }
:root:has(> head > meta[name="color-scheme"][content="dark"]) { color-scheme: dark; }

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: .001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .001ms !important;
    scroll-behavior: auto !important;
  }
  ::view-transition-group(*),
  ::view-transition-old(*),
  ::view-transition-new(*) { animation: none !important; }
}
```

- [x] **Step 4: Riscrivere `assets/css/base.css`**

```css
/* =====================================================================
   BASE — reset, tipografia, elementi comuni, e la prosa del manuale.
   ===================================================================== */

*,
*::before,
*::after { box-sizing: border-box; }

html, body { margin: 0; padding: 0; }

/* Niente font-size qui né su :root: la base la decide il telefono, e le
   misure in rem le vanno dietro (guida respect-os-text-scale). */
html {
  scroll-behavior: smooth;
  /* la testata fissa non deve coprire quello che ha il fuoco */
  scroll-padding-top: 64px;
}

body {
  background: var(--bg);
  color: var(--ink);
  font-family: var(--body);
  font-size: var(--fs-base);
  line-height: 1.5;
  /* Le cifre in colonna: frequenze, orari e pressioni non ballano mentre
     cambiano. La prosa del manuale torna proporzionale. */
  font-variant-numeric: tabular-nums;
  min-height: 100dvh;
  overflow-wrap: break-word;
  -webkit-font-smoothing: antialiased;
  overscroll-behavior-y: none;
}

::selection { background: var(--sel); }

h1, h2, h3, h4 { font-family: var(--body); color: var(--ink); text-wrap: balance; }
h1 { font-size: var(--fs-2xl); line-height: 1.1; font-weight: 700; letter-spacing: -.01em; margin: 0; }
h2 { font-size: var(--fs-xl); line-height: 1.2; font-weight: 700; margin: 0 0 var(--sp-3); }
h3 { font-size: var(--fs-lg); line-height: 1.25; font-weight: 650; margin: 0 0 var(--sp-2); }
h4 { font-size: var(--fs-md); line-height: 1.3; font-weight: 650; margin: 0 0 var(--sp-2); }
.disp { font-family: var(--body); font-weight: 650; }
p { margin: 0 0 var(--sp-3); }
p, li { text-wrap: pretty; }
a { color: var(--blue); text-decoration-thickness: 1px; text-underline-offset: 2px; }
a:hover { color: var(--ink); }
:where(a, code) { overflow-wrap: anywhere; }
small { font-size: var(--fs-sm); color: var(--ink-3); }
code, kbd { font-family: var(--codice); font-size: .9em; }
.num { font-variant-numeric: tabular-nums; }
hr { border: 0; border-top: 1px solid var(--line); margin: var(--sp-5) 0; }
img { max-width: 100%; height: auto; }

:focus-visible {
  outline: 2px solid var(--blue);
  outline-offset: 2px;
  border-radius: 3px;
}

[hidden] { display: none !important; }

.sr-only {
  position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
  overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0;
}

.skip-link {
  position: absolute; left: 8px; top: -60px; z-index: 999;
  background: var(--cri-pieno); color: #fff; padding: 10px 16px;
  border-radius: var(--r-md); font-weight: 600; text-decoration: none;
  transition: top .18s var(--ease);
}
.skip-link:focus { top: 8px; color: #fff; }

/* Il passaggio fra le pagine: una dissolvenza breve. Il binario e la
   testata hanno un nome loro e restano fermi (guida
   same-document-transitions). */
::view-transition-old(root),
::view-transition-new(root) { animation-duration: .16s; }

/* =====================================================================
   PROSA — il manuale. Si legge in serif a 18 px, come un libro: è il
   posto dove si sta di più, e un carattere da lettura stanca meno.
   I titoli restano nel carattere dell'interfaccia, per orientarsi.
   ===================================================================== */
.prose {
  font-family: var(--serif);
  font-size: var(--fs-prosa);
  line-height: 1.6;
  color: var(--ink);
  max-width: 68ch;
  font-variant-numeric: normal;
}
.prose > *:first-child { margin-top: 0; }
.prose :is(h1, h2, h3, h4, th) { font-family: var(--body); }

.prose h1 { font-size: var(--fs-2xl); margin: var(--sp-7) 0 var(--sp-3); }
.prose h2 { font-size: var(--fs-lg); margin: var(--sp-6) 0 var(--sp-2); scroll-margin-top: 96px; }
.prose h3 { font-size: var(--fs-md); margin: var(--sp-5) 0 var(--sp-2); scroll-margin-top: 96px; }
.prose h4 { font-size: var(--fs-base); margin: var(--sp-4) 0 var(--sp-2); color: var(--ink-2); }
.prose p { margin: 0 0 var(--sp-4); }
.prose strong { font-weight: 700; }

.prose ul, .prose ol { margin: 0 0 var(--sp-4); padding-left: 1.35em; }
.prose li { margin: var(--sp-2) 0; }
.prose li::marker { color: var(--ink-3); }

/* «Un caso reale» e i richiami: riquadri pieni, senza filetto a lato */
.prose blockquote {
  margin: var(--sp-4) 0;
  padding: 14px 16px;
  background: var(--blue-soft);
  border-radius: 14px;
  font-size: 1.0625rem;
  color: var(--ink);
  text-wrap: pretty;
}
.prose blockquote p:last-child { margin-bottom: 0; }
.prose blockquote strong:first-child { font-family: var(--body); color: var(--blue); }
.prose blockquote.is-warn { background: var(--cri-soft); }
.prose blockquote.is-warn strong:first-child { color: var(--cri); }
.prose blockquote.is-tip { background: var(--phos-soft); }
.prose blockquote.is-tip strong:first-child { color: var(--phos); }

.prose code {
  background: var(--surface-3); padding: .1em .35em; border-radius: var(--r-sm); color: var(--ink);
}
.prose pre {
  background: var(--surface-3); color: var(--ink); padding: var(--sp-4);
  border-radius: var(--r-md); overflow-x: auto; font-size: var(--fs-sm); line-height: 1.5;
}
.prose pre code { background: none; padding: 0; }

.prose .table-wrap { overflow-x: auto; margin: 0 0 var(--sp-4); border-radius: var(--r-md); }
.prose table {
  border-collapse: collapse; width: 100%; min-width: 460px;
  font-family: var(--body); font-size: var(--fs-sm); font-variant-numeric: tabular-nums;
  background: var(--surface); border: 1px solid var(--line);
}
.prose th, .prose td {
  text-align: left; padding: 10px 12px; border-bottom: 1px solid var(--line);
  vertical-align: top;
}
.prose th { background: var(--surface-3); font-weight: 650; color: var(--ink); text-wrap: balance; }
.prose tbody tr:last-child td { border-bottom: 0; }

.prose hr { margin: var(--sp-6) 0; }

.prose mark {
  background: color-mix(in srgb, var(--cod-giallo) 45%, transparent);
  color: inherit; padding: .05em .15em; border-radius: 3px;
}
```

- [x] **Step 5: Lanciarlo**

Run: `node --test tests/faccia.test.mjs`
Expected: FAIL solo su due test, tutti e due del Task 6: «niente maiuscoletto … nel guscio» per `app.css` (maiuscoletto e `var(--mono)`), e «il tema segue il telefono» per il `:root[data-theme="carta"] #stage` di `modules.css`. Gli altri otto passano.

---

### Task 6: Il guscio nei fogli di stile

**Files:**
- Rewrite: `assets/css/app.css`, `assets/css/mobile.css`
- Modify: `assets/css/modules.css`, `assets/css/intervento.css`, `assets/css/lifepak.css`
- Test: `tests/stili.test.mjs`

- [x] **Step 1: Aggiungere i test che falliscono a `tests/stili.test.mjs`**

In fondo al file:

```js
test('le barre fisse lasciano lo spazio del sistema', () => {
  /* La barra in basso sta sopra la barra della home dell'iPhone, la
     testata sotto la tacca quando la console è aperta dalla schermata
     Home: senza i margini di sicurezza le voci finiscono sotto le dita
     del sistema (guida form-factor-adaptation). */
  const testo = css('app.css');
  const telefono = blocchiMedia(testo)
    .find((b) => /max-width:\s*900px/.test(b.condizione) && /\.rail\s*\{/.test(b.corpo));
  assert.ok(telefono, 'manca la barra in basso per il telefono');
  assert.match(/\.rail\s*\{([^}]*)\}/.exec(telefono.corpo)[1], /env\(safe-area-inset-bottom/);
  assert.match(/\.topbar\s*\{([^}]*)\}/.exec(testo)[1], /env\(safe-area-inset-top/);
});

test('il foglio delle impostazioni non fa scorrere la pagina sotto', () => {
  /* Un <dialog> modale rende inerte la pagina ma non ne ferma lo
     scorrimento: servono tutte e due le regole (guida
     prevent-page-scroll-under-modal-dialog). */
  const testo = css('app.css');
  assert.match(testo, /\.foglio:modal\s*\{[^}]*overscroll-behavior:\s*contain/);
  assert.match(testo, /\.foglio::backdrop\s*\{[^}]*overflow:\s*hidden[^}]*overscroll-behavior:\s*contain/);
});

test('la sezione accesa non si riconosce dal solo colore', () => {
  /* Chi non distingue il rosso dal grigio deve vedere lo stesso dove
     si trova: dietro alla voce accesa c'è un fondo (WCAG 1.4.1). */
  const testo = css('app.css');
  assert.match(testo, /\.sez-link\[aria-current\]\s*\{[^}]*background:/);
  const telefono = blocchiMedia(testo).find((b) => /max-width:\s*900px/.test(b.condizione));
  assert.match(telefono.corpo, /\.sez-link\[aria-current\] svg\s*\{[^}]*background:/);
});
```

- [x] **Step 2: Lanciarli e vederli fallire**

Run: `node --test tests/stili.test.mjs`
Expected: FAIL — «manca la barra in basso per il telefono», `.foglio:modal`, `.sez-link`.

- [x] **Step 3: Riscrivere `assets/css/app.css`**

```css
/* =====================================================================
   APP — il guscio (binario, barra in basso, testata, sottovoci) e i
   mattoncini che tutti i moduli usano: card, bottoni, etichette, chip,
   badge, toast, ricerca, il foglio delle impostazioni.

   Fino alla 1.16 qui c'era lo stile «cruscotto»: maiuscoletto spaziato,
   monospazio, verde fosforo. Adesso è carta e inchiostro (specifica del
   rinnovo, decisione 2): le etichette sono frasi normali, il rosso è
   solo per l'azione principale e per gli allarmi.
   ===================================================================== */

/* ------------------------------ guscio ----------------------------- */
.app {
  display: grid;
  grid-template-columns: var(--rail-w) minmax(0, 1fr);
  min-height: 100dvh;
}
.colonna { min-width: 0; }

/* ------------------------- binario (computer) ---------------------- */
.rail {
  position: sticky; top: 0; align-self: start;
  height: 100dvh; overflow-y: auto;
  display: flex; flex-direction: column;
  background: var(--surface);
  border-right: 1px solid var(--line);
  padding-left: env(safe-area-inset-left, 0px);
  z-index: 30;
  /* resta fermo mentre la pagina accanto cambia */
  view-transition-name: binario;
}

.brand, .topbar-marchio {
  display: flex; align-items: center; gap: 10px;
  color: var(--ink); font-weight: 650; text-decoration: none;
}
.brand:hover, .topbar-marchio:hover { color: var(--ink); }
.brand { padding: var(--sp-5) var(--sp-5) var(--sp-4); font-size: var(--fs-md); }

/* la croce: due rettangoli pieni, come sul mezzo */
.cross { width: 22px; height: 22px; position: relative; flex: none; }
.cross::before, .cross::after {
  content: ''; position: absolute; background: var(--cri-pieno); border-radius: 1px;
}
.cross::before { left: 7px; top: 0; width: 8px; height: 22px; }
.cross::after { top: 7px; left: 0; width: 22px; height: 8px; }

.rail-nav ul { list-style: none; margin: 0; padding: 0; }
.rail-nav > ul { display: grid; gap: 2px; padding: 0 var(--sp-3); }

.sez-link {
  display: flex; align-items: center; gap: 12px;
  padding: 10px 12px; border-radius: var(--r-md);
  color: var(--ink-2); text-decoration: none;
  font-size: var(--fs-base); font-weight: 600;
}
.sez-link svg { width: 22px; height: 22px; flex: none; stroke-width: 1.8; }
.sez-link:hover { background: var(--surface-3); color: var(--ink); }
/* la sezione accesa: un fondo oltre al colore, non il colore da solo */
.sez-link[aria-current] { background: var(--cri-soft); color: var(--cri); }

.sez-voci { display: grid; gap: 1px; margin: 2px 0 var(--sp-2); padding-left: 46px; }
.sez-voci a {
  display: block; padding: 6px 10px; border-radius: 8px;
  color: var(--ink-2); text-decoration: none;
  font-size: var(--fs-sm); font-weight: 500;
}
.sez-voci a:hover { background: var(--surface-3); color: var(--ink); }
.sez-voci a[aria-current="page"] { background: var(--surface-3); color: var(--ink); font-weight: 650; }

.rail-foot { margin-top: auto; padding: var(--sp-3); }

/* Il numero di versione: è il modo in cui un collega capisce se ha la
   copia aggiornata o una vecchia rimasta nella cache. Si vede a ogni
   larghezza (tests/stili.test.mjs). */
.versione {
  display: flex; align-items: baseline; gap: 6px; width: 100%;
  padding: 6px 12px; background: none; border: 0; border-radius: var(--r-sm);
  color: var(--ink-3); font: inherit; font-size: var(--fs-xs);
  text-align: left; cursor: pointer;
}
.versione:hover { color: var(--ink-2); background: var(--surface-3); }
.versione b { color: var(--ink-2); font-weight: 650; }

/* ------------------------------ testata ---------------------------- */
.topbar {
  position: sticky; top: 0; z-index: 25;
  display: flex; align-items: center; gap: var(--sp-3);
  min-height: 52px;
  padding: env(safe-area-inset-top, 0px) var(--sp-4) 0;
  background: var(--bg);
  border-bottom: 1px solid var(--line);
  view-transition-name: testata;
}
.topbar-marchio { display: none; font-size: var(--fs-base); }
.topbar-actions { display: flex; align-items: center; gap: 4px; margin-left: auto; }

.iconbtn {
  display: inline-flex; align-items: center; justify-content: center;
  min-width: 40px; min-height: 40px; padding: 0 8px;
  background: transparent; border: 0; border-radius: var(--r-md);
  color: var(--ink-2); font: inherit; cursor: pointer;
}
.iconbtn svg { width: 22px; height: 22px; stroke-width: 1.8; }
.iconbtn:hover { background: var(--surface-3); color: var(--ink); }

/* ---------------------- selettore a segmenti ----------------------- */
/* Due usi: le sottovoci della sezione sul telefono (navigazione: link
   con aria-current, non un tablist — guida tabs) e le scelte a due o
   tre voci (radio dentro le etichette). La voce scelta ha un fondo e un
   bordo, non solo un colore. */
.sottonav { display: none; }

.segmentato, .sottonav {
  grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr);
  gap: 2px; padding: 3px;
  background: var(--surface-3); border-radius: var(--r-md);
}
.segmentato { display: grid; }
.segmentato label, .sottonav a {
  position: relative;
  display: flex; align-items: center; justify-content: center;
  min-height: 36px; padding: 6px 10px;
  border: 1px solid transparent; border-radius: 8px;
  color: var(--ink-2); font-size: var(--fs-sm); font-weight: 600;
  text-align: center; text-decoration: none; cursor: pointer;
}
.segmentato label:has(:checked), .sottonav a[aria-current="page"] {
  background: var(--surface); border-color: var(--line-forte); color: var(--ink);
}
/* il pallino della radio non si vede, ma resta raggiungibile da tastiera */
.segmentato input { position: absolute; opacity: 0; width: 1px; height: 1px; margin: 0; }
.segmentato label:has(:focus-visible) { outline: 2px solid var(--blue); outline-offset: 1px; }

/* ------------------------------ OUTLET ----------------------------- */
.outlet { padding: var(--sp-5) var(--sp-5) var(--sp-7); max-width: var(--max-w); }
/* Riceve il fuoco a ogni cambio di pagina, perché chi naviga da tastiera
   o col lettore di schermo sappia che la pagina è cambiata. È un
   contenitore, non un controllo: niente anello. */
.outlet:focus { outline: none; }

/* usata dai moduli che entrano con una dissolvenza */
@keyframes fade { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }

.view-head { margin-bottom: var(--sp-5); }
.view-head h2 { font-size: var(--fs-2xl); letter-spacing: -.01em; margin-bottom: var(--sp-2); }
.view-head p { color: var(--ink-2); max-width: 68ch; margin: 0; }

/* ---------------------------- COMPONENTI --------------------------- */
.card {
  background: var(--surface); border: 1px solid var(--line);
  border-radius: var(--r-lg); padding: var(--sp-4) var(--sp-5);
}
.card.tight { padding: var(--sp-3) var(--sp-4); }
.card.flush { padding: 0; overflow: hidden; }

/* le etichette sono frasi: niente maiuscoletto, niente spaziatura */
.lbl { font-size: var(--fs-sm); font-weight: 500; color: var(--ink-3); margin: 0 0 var(--sp-2); }

.grid { display: grid; gap: var(--sp-4); align-items: start; }
.g-2 { grid-template-columns: 1fr; }
.g-3 { grid-template-columns: 1fr; }
@media (min-width: 1000px) {
  .g-2 { grid-template-columns: minmax(0, 1.25fr) minmax(0, .75fr); }
  .g-2even { grid-template-columns: 1fr 1fr; }
  .g-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}

.row { display: flex; gap: var(--sp-2); flex-wrap: wrap; align-items: center; }
.spacer { flex: 1; }

.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  min-height: 40px; padding: 8px 16px;
  background: var(--surface); border: 1px solid var(--line-forte); color: var(--ink);
  border-radius: var(--r-md); cursor: pointer;
  font: inherit; font-size: var(--fs-base); font-weight: 600; line-height: 1.25;
  transition: background-color .15s var(--ease), border-color .15s var(--ease);
}
.btn svg { width: 16px; height: 16px; stroke-width: 1.8; flex: none; }
.btn:hover { border-color: var(--ink-3); }
.btn.pri { background: var(--cri-pieno); border-color: var(--cri-pieno); color: #fff; }
.btn.pri:hover { background: var(--cri-scuro); border-color: var(--cri-scuro); color: #fff; }
.btn.ghost { background: transparent; border-color: transparent; }
.btn.ghost:hover { background: var(--surface-3); }
.btn.sm { min-height: 32px; padding: 5px 11px; font-size: var(--fs-sm); }
.btn[disabled] { opacity: .45; cursor: not-allowed; pointer-events: none; }
.btn[aria-pressed="true"] { background: var(--ink); border-color: var(--ink); color: var(--bg); }

.chip {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 6px 12px; border-radius: var(--r-md);
  background: var(--surface); border: 1px solid var(--line-forte); color: var(--ink-2);
  font: inherit; font-size: var(--fs-sm); font-weight: 600; cursor: pointer;
}
.chip:hover { color: var(--ink); border-color: var(--ink-3); }
.chip[aria-pressed="true"], .chip.on { background: var(--ink); border-color: var(--ink); color: var(--bg); }
.chip .dot { width: 8px; height: 8px; border-radius: 50%; background: currentColor; }

.badge {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 3px 9px; border-radius: var(--r-sm);
  font-size: var(--fs-sm); font-weight: 650; line-height: 1.3; white-space: nowrap;
}
.b-shock { background: var(--cri-pieno); color: #fff; }
.b-no { background: var(--surface-3); color: var(--ink-2); }
.b-ok { background: var(--phos-soft); color: var(--phos); }
.b-warn { background: var(--amber-soft); color: var(--amber); }
/* la criticità come sul cartellino: etichetta piena, la lettera dentro */
.b-rosso { background: var(--cod-rosso); color: #fff; }
.b-giallo { background: var(--cod-giallo); color: #1B1E22; }
.b-verde { background: var(--cod-verde); color: #fff; }
.b-bianco { background: var(--cod-bianco); color: #1B1E22; box-shadow: inset 0 0 0 1px var(--line-forte); }

.meter { height: 6px; background: var(--surface-3); border-radius: var(--r-full); overflow: hidden; }
.meter > i {
  display: block; height: 100%; border-radius: var(--r-full);
  background: var(--blue); transition: width .3s var(--ease);
}
.meter.solid > i { background: var(--phos); }

.kv { display: grid; grid-template-columns: auto 1fr; gap: 4px var(--sp-3); font-size: var(--fs-sm); }
.kv dt { color: var(--ink-3); }
.kv dd { margin: 0; }

.kbd {
  font-family: var(--codice); font-size: 11px; padding: 1px 5px;
  border: 1px solid var(--line-forte); border-radius: 4px; color: var(--ink-3);
}

/* ------------------------------ toast ------------------------------ */
.toasts {
  position: fixed; z-index: 90;
  right: max(var(--sp-4), env(safe-area-inset-right, 0px));
  bottom: calc(var(--sp-4) + env(safe-area-inset-bottom, 0px));
  display: grid; gap: var(--sp-2); max-width: min(380px, calc(100vw - 32px));
}
.toast {
  background: var(--surface); border: 1px solid var(--line); border-left: 3px solid var(--phos);
  border-radius: var(--r-md); padding: 11px 14px; font-size: var(--fs-sm);
  box-shadow: var(--shadow-2); animation: toastin .22s var(--ease);
}
.toast.err { border-left-color: var(--cri); }
.toast.warn { border-left-color: var(--amber); }
.toast b { display: block; font-weight: 650; }
@keyframes toastin { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: none; } }

/* --------------------------- ricerca globale ----------------------- */
.palette-back {
  position: fixed; inset: 0; z-index: 80;
  background: rgb(20 22 25 / .45);
  display: flex; justify-content: center;
  padding: 10vh var(--sp-4) var(--sp-4); animation: fade .16s var(--ease);
}
/* ATTENZIONE: `.palette` e `.palette input` valgono anche per la palette
   delle azioni dell'intervento, che le scavalca in intervento.css
   (trappola in CLAUDE.md). Qui si cambiano solo i colori. */
.palette {
  width: min(680px, 100%); max-height: 72vh; display: flex; flex-direction: column;
  background: var(--surface); border: 1px solid var(--line); border-radius: var(--r-lg);
  box-shadow: var(--shadow-2); overflow: hidden;
}
.palette input {
  border: 0; border-bottom: 1px solid var(--line); background: var(--surface);
  color: var(--ink); font-family: var(--body); font-size: var(--fs-md);
  padding: 15px 18px; outline: none; width: 100%;
}
.palette-list { overflow-y: auto; padding: var(--sp-2); }
.palette-item {
  display: block; width: 100%; text-align: left; background: none; border: 0;
  color: var(--ink); padding: 9px 12px; border-radius: var(--r-md); cursor: pointer;
  font: inherit; font-size: var(--fs-sm); line-height: 1.4;
}
.palette-item .k { display: block; font-size: var(--fs-xs); font-weight: 600; color: var(--ink-3); }
.palette-item em { color: var(--ink-3); font-style: normal; }
.palette-item mark { background: color-mix(in srgb, var(--cod-giallo) 50%, transparent); color: inherit; }
.palette-item.sel, .palette-item:hover { background: var(--surface-3); }
.palette-empty { padding: var(--sp-5); text-align: center; color: var(--ink-3); font-size: var(--fs-sm); }

/* ---------------------- il foglio delle impostazioni ---------------- */
/* Un <dialog> vero aperto con showModal(): il fuoco dentro, la pagina
   inerte, Esc e il gesto indietro li dà il browser (guida dialog). */
.foglio {
  width: min(34rem, calc(100% - 24px));
  max-height: min(86dvh, 46rem);
  padding: var(--sp-5);
  background: var(--surface); color: var(--ink);
  border: 1px solid var(--line); border-radius: var(--r-lg);
  box-shadow: var(--shadow-2);
}
.foglio:modal { overscroll-behavior: contain; }
.foglio::backdrop {
  background: rgb(20 22 25 / .45);
  overflow: hidden;
  overscroll-behavior: contain;
}
.foglio h1 { font-size: var(--fs-lg); margin: 0 0 var(--sp-4); }
.imp-gruppo { border: 0; padding: 0; margin: 0 0 var(--sp-5); min-width: 0; }
.imp-gruppo legend, .imp-gruppo h2 {
  font-size: var(--fs-md); font-weight: 650; margin: 0 0 var(--sp-2); padding: 0;
}
.imp-nota { font-size: var(--fs-sm); color: var(--ink-3); margin: var(--sp-2) 0 0; }
.foglio-azioni { display: flex; gap: var(--sp-2); justify-content: flex-end; flex-wrap: wrap; }

.novita { display: grid; gap: var(--sp-2); margin-top: var(--sp-3); }
.novita-riga {
  display: grid; grid-template-columns: 3.5em 1fr; gap: var(--sp-3);
  font-size: var(--fs-sm); color: var(--ink-2);
  padding-bottom: var(--sp-2); border-bottom: 1px solid var(--line-2);
}
.novita-riga b { color: var(--ink); font-weight: 650; }

/* ------------------------------ telefono --------------------------- */
/* Fino a 900 punti, iPad in verticale compreso (834): la barra in basso
   a quattro voci, la testata col marchio, le sottovoci in testa alla
   pagina. */
@media (max-width: 900px) {
  .app { grid-template-columns: minmax(0, 1fr); }

  /* il binario diventa la barra in basso: le quattro voci, il numero di
     versione sopra, lo spazio della barra della home sotto */
  .rail {
    position: fixed; top: auto; bottom: 0; left: 0; right: 0;
    height: auto; overflow: visible;
    border-right: 0; border-top: 1px solid var(--line);
    padding: 0 env(safe-area-inset-right, 0px) max(6px, env(safe-area-inset-bottom, 0px)) env(safe-area-inset-left, 0px);
  }
  .rail .brand, .sez-voci { display: none; }
  .rail-nav > ul { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0; padding: 0 4px; }
  .sez-link {
    flex-direction: column; justify-content: center; gap: 2px;
    min-height: 52px; padding: 4px 2px;
    font-size: var(--fs-xs); text-align: center;
  }
  /* la voce accesa: una pillola dietro l'icona, oltre al colore. La
     pillola c'è sempre, cambia solo il fondo: niente salti di misura. */
  .sez-link svg { width: 56px; height: 30px; padding: 4px 17px; border-radius: var(--r-full); }
  .sez-link:hover, .sez-link[aria-current] { background: none; }
  .sez-link[aria-current] svg { background: var(--cri-soft); }

  .rail-foot {
    order: -1; margin-top: 0; padding: 2px var(--sp-3) 0;
    display: flex; justify-content: flex-end;
  }
  .rail-foot .versione { width: auto; padding: 2px 4px; }
  .rail-foot .versione span { display: none; }

  .topbar {
    min-height: 44px;
    padding-left: max(var(--sp-3), env(safe-area-inset-left, 0px));
    padding-right: max(var(--sp-2), env(safe-area-inset-right, 0px));
  }
  .topbar-marchio { display: flex; }

  .sottonav {
    display: grid;
    margin: var(--sp-3) max(var(--sp-3), env(safe-area-inset-right, 0px)) 0 max(var(--sp-3), env(safe-area-inset-left, 0px));
  }

  .outlet {
    padding: var(--sp-4) max(var(--sp-3), env(safe-area-inset-right, 0px))
      calc(96px + env(safe-area-inset-bottom, 0px)) max(var(--sp-3), env(safe-area-inset-left, 0px));
  }
  html {
    scroll-padding-top: 56px;
    scroll-padding-bottom: calc(96px + env(safe-area-inset-bottom, 0px));
  }
  .toasts { bottom: calc(96px + env(safe-area-inset-bottom, 0px)); }
  .palette-back { padding: 6vh var(--sp-3) var(--sp-3); }
  .palette { max-height: 80vh; }
}
```

- [x] **Step 4: Riscrivere `assets/css/mobile.css`**

Il guscio da telefono adesso sta in `app.css`: qui restano i moduli. Via le regole di `.outlet`, `.rail-nav`, `.navlink`, `.study-bar`, `.stats`, la prosa a 16,5 px (la specifica la vuole a 18 anche sul telefono) e la `.grade` a colonna (due bottoni stanno su una riga).

```css
/* =====================================================================
   MOBILE — adattamenti dei moduli per il telefono.
   Va caricato per ultimo: contiene solo scostamenti dalle regole base.
   Il pubblico principale legge da telefono, quindi qui si guarda a tre
   cose: bersagli grandi da toccare, niente gesti rubati allo scorrimento
   della pagina, e il monitor del paziente sempre sott'occhio.
   La barra in basso, la testata e le sottovoci stanno in app.css, col
   resto del guscio.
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
  .segmentato label, .sottonav a { min-height: 44px; }
  .kbd { display: none; }
  .opt { padding: 14px 16px 14px 46px; }
  .sq { padding: 12px 14px; }
  .toc a { padding: 10px 9px; }
  .palette-item { padding: 12px; }
}

@media (max-width: 900px) {
  /* i titoli un gradino più piccoli: su 390 punti un 32 va a capo subito */
  :root { --fs-2xl: 1.75rem; --fs-xl: 1.4375rem; --fs-lg: 1.1875rem; }

  .view-head { margin-bottom: var(--sp-4); }
  .card { padding: var(--sp-4); }
  .card.tight { padding: var(--sp-3); }

  /* ------------------------------ studio --------------------------- */
  .prose h2, .prose h3 { scroll-margin-top: 108px; }
  .prose table { min-width: 380px; font-size: var(--fs-sm); }
  .chapter-nav { flex-direction: column; }

  /* ------------------------------ corpo ---------------------------- */
  #stage {
    aspect-ratio: 1 / 1;
    max-height: 62vh;
    /* pan-y: lo scorrimento verticale della pagina resta al browser,
       il trascinamento orizzontale ruota il modello */
    touch-action: pan-y;
  }
  .stage-hint { font-size: 9px; }
  .hotlabel { font-size: 11.5px; padding: 3px 8px 3px 4px; }
  .hotlabel .pip { width: 8px; height: 8px; }

  /* ----------------------------- monitor --------------------------- */
  .scope { height: 158px; }
  .scope.sm { height: 110px; }
  .rhythm-pick .btn, .breath-pick .btn { flex: 1 1 auto; justify-content: center; }
  .decay .big { font-size: var(--fs-lg); }

  /* --------------------------- simulazioni ------------------------- */
  .simbar { display: block; }
  .simbar-head { display: flex; margin-left: 0; }
  .simbar-head .btn { flex: 1; justify-content: center; }
  .filtri-toggle { display: inline-flex; }
  .simbar .sim-filters { display: none; }
  .simbar.open .sim-filters { display: flex; margin-top: var(--sp-3); }

  /* colonna unica in flex: così l'ordine si può cambiare e il monitor
     può restare appiccicato in alto mentre si scorre */
  .sim { display: flex; flex-direction: column; align-items: stretch; }
  .sim-panel { display: contents; }
  .sim > .card { order: 1; }
  .sim-panel > .card.tight { order: 2; }

  .pmon {
    order: -1;
    position: sticky; top: 44px; z-index: 14;
    box-shadow: 0 10px 20px -14px rgba(0, 0, 0, .7);
  }
  .pmon canvas { height: 48px; }
  .pmon-head { padding: 6px 10px; }
  .vit { padding: 7px 7px 8px; }
  .vit .v { font-size: 19px; }
  .vit .ref { display: none; }
  .pmon-foot { padding: 7px 10px; }

  .simlog { max-height: 170px; }
  .obs { gap: var(--sp-2); }
  .dispatch { padding: var(--sp-3); font-size: 12.5px; }

  .timeline .tl { grid-template-columns: 42px 14px 1fr auto; gap: var(--sp-2); }
  .score-hero { padding: var(--sp-4); gap: var(--sp-4); }
  .score-ring, .score-ring svg { width: 92px; height: 92px; }
  .score-ring .val b { font-size: 25px; }

  /* ------------------------------ ripasso -------------------------- */
  .fcard { padding: var(--sp-5) var(--sp-4); min-height: 200px; }
  .fcard .q { font-size: var(--fs-md); }
}

/* schermi molto stretti (iPhone SE e simili) */
@media (max-width: 380px) {
  .vitals { grid-template-columns: repeat(2, 1fr); }
}

/* telefono in orizzontale: poca altezza, si recupera spazio */
@media (max-height: 480px) and (orientation: landscape) {
  #stage { max-height: 78vh; aspect-ratio: 16 / 10; }
  .pmon { position: static; }
  .fcard { min-height: 150px; }
}
```

- [x] **Step 5: `assets/css/modules.css` — via le regole morte e i colori che il tema nuovo rompe**

Nell'intestazione, sostituire `   MODULI — studio, corpo 3D, monitor, simulazioni, ripasso, cruscotto` con `   MODULI — studio, corpo 3D, monitor, simulazioni, ripasso`.

Togliere la riga `.toc a.done .n::after { content: '✓'; color: var(--phos); margin-left: 2px; }`.

Togliere il blocco della barra dell'avanzamento:

```css
.study-bar {
  display: flex; align-items: center; gap: var(--sp-3); flex-wrap: wrap;
  padding: var(--sp-3) var(--sp-4); margin-bottom: var(--sp-4);
  background: var(--surface); border: 1px solid var(--line); border-radius: var(--r-lg);
  position: sticky; top: 60px; z-index: 12;
  backdrop-filter: blur(10px);
}
.study-bar .prog { flex: 1; min-width: 140px; }
.study-bar .prog .meter { margin-top: 5px; }
.study-bar .num { color: var(--phos); }

```

Il fondo del corpo 3D: sostituire

```css
  background: radial-gradient(ellipse at 50% 34%, #16232C 0%, #0A1014 72%);
```
con
```css
  background: radial-gradient(ellipse at 50% 34%, var(--stage-luce) 0%, var(--stage-ombra) 74%);
```
e togliere la riga
```css
:root[data-theme="carta"] #stage { background: radial-gradient(ellipse at 50% 34%, #FFFFFF 0%, #E7E1D5 74%); }
```

Il ripasso ha due risposte, non tre. Sostituire

```css
.grade { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--sp-2); }
```
con
```css
.grade { display: grid; grid-template-columns: repeat(2, 1fr); gap: var(--sp-2); }
```
e togliere le due righe `.grade .btn.g2 ...` e `.grade .btn.g2:hover ...`, poi il blocco delle scatole:

```css
.boxes { display: flex; gap: var(--sp-2); flex-wrap: wrap; }
.boxpill {
  font-family: var(--mono); font-size: var(--fs-xs); padding: 5px 10px;
  border: 1px solid var(--line); border-radius: var(--r-full); color: var(--ink-3);
}
.boxpill b { color: var(--ink); }

```

Togliere tutto il blocco `/* ========================== 6. CRUSCOTTO ============================ */`, da quella riga fino alla regola `.emptybox { ... }` compresa (`.stats`, `.stat`, `.bars`, `.bar`, `.heat`, `.emptybox`: le usava solo `progressi.js`). Il blocco successivo, `/* riquadri di contesto dentro i passi degli scenari a domande */`, resta.

- [x] **Step 6: `assets/css/intervento.css` — il bianco sul rosso anche di notte**

Sostituire

```css
.pcat[aria-pressed="true"] { background: var(--cri); border-color: var(--cri); color: #fff; }
```
con
```css
/* --cri di notte è un rosso chiaro da testo: col bianco sopra non si legge */
.pcat[aria-pressed="true"] { background: var(--cri-pieno); border-color: var(--cri-pieno); color: #fff; }
```

- [x] **Step 7: `assets/css/lifepak.css` — l'anello del fuoco sullo schermo nero**

Sostituire

```css
.lp-toccabile:focus-visible { outline: 2px solid var(--phos); outline-offset: -2px; }
```
con
```css
/* di giorno --phos è un verde scuro da carta: sul nero non si vedrebbe */
.lp-toccabile:focus-visible { outline: 2px solid var(--lp-spo2); outline-offset: -2px; }
```

- [x] **Step 8: Lanciare la suite**

Run: `node --test tests/*.test.mjs`
Expected: PASS — 410 + 10 di `faccia.test.mjs` + 3 nuovi di `stili.test.mjs` = 423.

---

### Task 7: Il guscio in JavaScript e la pagina

**Files:**
- Create: `assets/js/core/tema.js`, `assets/js/core/guscio.js`, `assets/js/core/impostazioni.js`
- Rewrite: `assets/js/core/router.js`, `assets/js/main.js`, `index.html`
- Modify: `assets/js/modules/simulazioni.js`
- Test: `tests/sezioni.test.mjs`, `tests/faccia.test.mjs`

- [x] **Step 1: Aggiungere i test che falliscono**

In fondo a `tests/sezioni.test.mjs` (aggiungere `import { readFileSync, existsSync, readdirSync } from 'node:fs';` fra le importazioni):

```js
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
```

In fondo a `tests/faccia.test.mjs` (aggiungere `import { CHIAVE } from '../assets/js/core/preferenze.js';` fra le importazioni):

```js
test('la pagina nasce col tema giusto, senza lampeggiare', () => {
  /* Il tema fissato si legge PRIMA dei fogli di stile, in uno script
     normale (non un modulo, che arriverebbe dopo il primo disegno). */
  const html = testo('index.html');
  assert.match(html, /<meta name="color-scheme" content="light dark">/);
  const script = html.indexOf(`'${CHIAVE}'`);
  assert.ok(script > 0, 'lo script in testa non legge le preferenze');
  assert.ok(script < html.indexOf('rel="stylesheet"'), 'lo script deve stare prima dei fogli di stile');
  assert.doesNotMatch(html, /data-theme|type="module">[^<]*consoletssa\.preferenze/);
});

test('la pagina non scarica caratteri e segue il testo del telefono', () => {
  const html = testo('index.html');
  assert.doesNotMatch(html, /fonts\.googleapis|fonts\.gstatic/);
  assert.match(html, /<meta name="text-scale" content="scale">/);
});

test('su iPhone l\'orologio di sistema resta leggibile sulla carta', () => {
  /* «black-translucent» mette l'orologio bianco sopra la pagina: sulla
     carta non si leggerebbe. */
  assert.match(testo('index.html'), /apple-mobile-web-app-status-bar-style" content="default"/);
});
```

- [x] **Step 2: Lanciarli e vederli fallire**

Run: `node --test tests/sezioni.test.mjs tests/faccia.test.mjs`
Expected: FAIL — `manca la rotta turno`, riferimenti a `ribbon.js` in `main.js`, lo script in testa che manca.

- [x] **Step 3: Scrivere `assets/js/core/tema.js`**

```js
/* =====================================================================
   tema.js — giorno, notte, o come il telefono.

   Il tema non è una classe sulla pagina: è il <meta name="color-scheme">,
   che tokens.css legge con `light-dark()` e che dice anche al browser di
   che colore fare barre di scorrimento e campi (guida dark-mode-toggle).
   Lo script in testa a index.html fa la stessa cosa al caricamento,
   prima di disegnare; qui la si rifà quando cambi idea dalle
   impostazioni o da un'altra scheda.

   I due colori sono il --bg di tokens.css: tests/faccia.test.mjs
   controlla che restino uguali.
   ===================================================================== */

import { schemaColore } from './preferenze.js';

const FONDO = Object.freeze({ light: '#F6F4EF', dark: '#141619' });

export function applicaTema(tema) {
  const schema = schemaColore(tema);
  document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', schema);
  /* La barra del browser. Col tema che segue il telefono ogni meta tiene
     il suo colore e decide la sua media query; con un tema fissato tutte
     e due prendono quello. */
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
    m.setAttribute('content', FONDO[schema] || FONDO[m.dataset.schema]);
  });
}
```

- [x] **Step 4: Scrivere `assets/js/core/guscio.js`**

```js
/* =====================================================================
   guscio.js — quello che sta intorno a ogni pagina: le quattro sezioni,
   la testata, le sottovoci della sezione aperta.

   Una sola barra di navigazione per tutte le larghezze (guida navbar):
   sul computer è il binario a sinistra con le sottovoci aperte, sul
   telefono le stesse quattro voci stanno in basso e le sottovoci salgono
   in testa alla pagina come selettore. Cosa sta dove lo decide
   `core/sezioni.js`, che è puro e collaudato; qui si disegna e basta.
   ===================================================================== */

import { el, $$ } from './dom.js';
import { icon } from './ui.js';
import { SEZIONI, sezioneDi } from './sezioni.js';
import { VERSIONE, DATA_VERSIONE } from '../versione.js';

/* L'ultima pagina aperta in ogni sezione, solo per questa visita: se
   stavi guardando il corpo, toccare «Manuale» ti riporta lì. Non si
   salva — è una comodità, non un progresso (decisione 1b). */
const ultimaVoce = new Map();

const hrefDi = (rotta) => `#/${rotta}`;

function marchio(classe) {
  return el(`a.${classe}`, { href: hrefDi(SEZIONI[0].voci[0].rotta) }, [
    el('span.cross', { 'aria-hidden': 'true' }),
    el('span', { text: 'Console TSSA' }),
  ]);
}

function vociDi(sezione) {
  if (sezione.voci.length < 2) return null;
  return el('ul.sez-voci', {}, sezione.voci.map((v) => el('li', {}, [
    el('a', { href: hrefDi(v.rotta), 'data-rotta': v.rotta, text: v.etichetta }),
  ])));
}

/** Il binario sul computer, la barra in basso sul telefono. */
export function creaBinario({ apriImpostazioni }) {
  const nav = el('nav.rail-nav', { 'aria-label': 'Sezioni' }, [
    el('ul', {}, SEZIONI.map((s) => el('li', {}, [
      el('a.sez-link', { href: hrefDi(s.voci[0].rotta), 'data-sez': s.chiave }, [
        icon(s.icona), el('span', { text: s.etichetta }),
      ]),
      vociDi(s),
    ]))),
  ]);
  const versione = el('button.versione', {
    type: 'button', onclick: apriImpostazioni,
    'aria-label': `Versione ${VERSIONE}: impostazioni e novità`,
  }, [el('b', { text: `v${VERSIONE}` }), el('span', { text: DATA_VERSIONE })]);

  return el('aside.rail', {}, [marchio('brand'), nav, el('div.rail-foot', {}, [versione])]);
}

/** La testata: il marchio sul telefono, la ricerca e le impostazioni. */
export function creaTestata({ apriRicerca, apriImpostazioni }) {
  return el('header.topbar', {}, [
    marchio('topbar-marchio'),
    el('div.topbar-actions', {}, [
      el('button.iconbtn', {
        type: 'button', 'aria-label': 'Cerca', title: 'Cerca (/)', onclick: apriRicerca,
      }, [icon('search')]),
      el('button.iconbtn', {
        type: 'button', 'aria-label': 'Impostazioni', title: 'Impostazioni', onclick: apriImpostazioni,
      }, [icon('impostazioni')]),
    ]),
  ]);
}

/** Le sottovoci sul telefono: vuote finché una sezione non ne ha due. */
export const creaSottonav = () => el('nav.sottonav', { hidden: true });

function disegnaSottonav(nav, sezione, rotta) {
  if (sezione.voci.length < 2) {
    nav.hidden = true;
    nav.replaceChildren();
    return;
  }
  nav.hidden = false;
  nav.setAttribute('aria-label', sezione.etichetta);
  nav.replaceChildren(...sezione.voci.map((v) => el('a', {
    href: hrefDi(v.rotta), 'aria-current': v.rotta === rotta ? 'page' : null, text: v.etichetta,
  })));
}

/** Dopo ogni cambio di pagina: la sezione accesa, la voce corrente, le sottovoci. */
export function segnaRotta(rotta, sottonav) {
  const sezione = sezioneDi(rotta);
  if (sezione.voci.some((v) => v.rotta === rotta)) ultimaVoce.set(sezione.chiave, rotta);

  $$('.sez-link').forEach((a) => {
    const s = SEZIONI.find((x) => x.chiave === a.dataset.sez);
    const destinazione = ultimaVoce.get(s.chiave) || s.voci[0].rotta;
    a.setAttribute('href', hrefDi(destinazione));
    if (s.chiave !== sezione.chiave) a.removeAttribute('aria-current');
    else a.setAttribute('aria-current', destinazione === rotta ? 'page' : 'true');
  });
  $$('.sez-voci [data-rotta]').forEach((a) => {
    if (a.dataset.rotta === rotta) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  disegnaSottonav(sottonav, sezione, rotta);
}
```

- [x] **Step 5: Scrivere `assets/js/core/impostazioni.js`**

```js
/* =====================================================================
   impostazioni.js — il foglio delle impostazioni: l'aspetto, e quale
   versione hai in mano.

   Il tema non sta più in testata come un bottone sempre in vista: fissare
   giorno o notte contro il telefono è una scelta rara, e le scelte rare
   stanno in un foglio a parte, con tutte e tre le voci spiegate (guida
   dark-mode-toggle). Il foglio è un <dialog> vero: il fuoco, la pagina
   inerte, Esc e il gesto indietro li dà il browser (guida dialog).
   ===================================================================== */

import { el } from './dom.js';
import { getState, update } from './store.js';
import { applicaTema } from './tema.js';
import { VERSIONE, DATA_VERSIONE, NOVITA } from '../versione.js';

const VOCI_TEMA = [
  { v: 'auto', l: 'Automatico' },
  { v: 'giorno', l: 'Giorno' },
  { v: 'notte', l: 'Notte' },
];

const scuro = window.matchMedia('(prefers-color-scheme: dark)');
let foglio = null;

const notaAutomatico = () =>
  `Automatico segue il telefono: adesso è ${scuro.matches ? 'notte' : 'giorno'}.`;

function scegli(tema) {
  update({ tema });
  applicaTema(tema);
}

function gruppoAspetto() {
  const nota = el('p.imp-nota', { text: notaAutomatico() });
  /* il telefono può cambiare da solo al tramonto: la nota gli va dietro */
  scuro.addEventListener('change', () => { nota.textContent = notaAutomatico(); });
  return el('fieldset.imp-gruppo', {}, [
    el('legend', { text: 'Aspetto' }),
    el('div.segmentato', {}, VOCI_TEMA.map((t) => el('label', {}, [
      el('input', { type: 'radio', name: 'tema', value: t.v, onchange: () => scegli(t.v) }),
      el('span', { text: t.l }),
    ]))),
    nota,
  ]);
}

function gruppoVersione() {
  return el('section.imp-gruppo', { 'aria-labelledby': 'imp-versione' }, [
    el('h2', { id: 'imp-versione', text: `Versione ${VERSIONE}` }),
    el('p.imp-nota', { text: `Pubblicata il ${DATA_VERSIONE}. Se non è il numero che ti aspetti, ricarica: la console si aggiorna al caricamento successivo.` }),
    el('div.novita', {}, NOVITA.slice(0, 4).map((n) => el('div.novita-riga', {}, [
      el('b', { text: n.v }),
      el('span', { text: n.t }),
    ]))),
  ]);
}

function crea() {
  return el('dialog.foglio', { 'aria-labelledby': 'imp-titolo', closedby: 'any' }, [
    el('h1', { id: 'imp-titolo', text: 'Impostazioni' }),
    gruppoAspetto(),
    gruppoVersione(),
    el('form.foglio-azioni', { method: 'dialog' }, [
      el('button.btn', { type: 'button', onclick: () => window.location.reload() }, ['Ricarica adesso']),
      el('button.btn.pri', { value: 'chiudi', autofocus: true }, ['Chiudi']),
    ]),
  ]);
}

export function apriImpostazioni() {
  if (!foglio) {
    foglio = crea();
    document.body.append(foglio);
  }
  const { tema } = getState();
  foglio.querySelectorAll('input[name="tema"]').forEach((i) => { i.checked = i.value === tema; });
  foglio.showModal();
}
```

- [x] **Step 6: Riscrivere `assets/js/core/router.js`**

```js
/* =====================================================================
   router.js — routing su hash, un modulo alla volta.
   Ogni modulo espone { render(params) -> Node, destroy?(), update?() }.
   Il modulo precedente viene sempre distrutto: niente loop di
   animazione orfani che continuano a girare in sottofondo.

   I rimandi: gli indirizzi vecchi (#/simulazioni, #/progressi) e i nomi
   delle sezioni (#/bordo) portano a una pagina vera, e l'indirizzo si
   corregge al posto, senza un passo in più nella cronologia — il tasto
   indietro non deve rimbalzare sul rimando.
   ===================================================================== */

const routes = new Map();
const alias = new Map();
let outlet = null;
let current = null;      // { name, mod, node }
let onChange = () => {};
let iniziale = 'studio';
let primaVolta = true;

export function defineRoute(name, loader) {
  routes.set(name, loader);
}

export function defineAlias(da, a) {
  alias.set(da, a);
}

export function parseHash(hash = location.hash) {
  const clean = hash.replace(/^#\/?/, '');
  const [name, ...rest] = clean.split('/').filter(Boolean);
  return { name: name || iniziale, params: rest };
}

export const currentRoute = () => parseHash();

export function navigate(name, ...params) {
  const target = `#/${[name, ...params].filter(Boolean).join('/')}`;
  if (location.hash === target) { resolve(); return; }
  location.hash = target;
}

function seguiRimando({ name, params }) {
  if (!alias.has(name)) return { name, params };
  const vero = alias.get(name);
  history.replaceState(null, '', `#/${[vero, ...params].join('/')}`);
  return { name: vero, params };
}

/* La pagina nuova entra con una dissolvenza breve dove il browser sa
   farla (View Transitions: Safari 18, Chrome 111, Firefox 144) e al volo
   dove no. In una scheda nascosta il browser salta la dissolvenza ma
   esegue lo stesso il cambio: `ready` allora fallisce, e va ignorato. */
async function sostituisci(node) {
  const cambia = () => outlet.replaceChildren(node);
  if (!document.startViewTransition) { cambia(); return; }
  const transizione = document.startViewTransition(cambia);
  transizione.ready.catch(() => {});
  await transizione.updateCallbackDone;
}

/* Il fuoco va sul contenuto, perché chi naviga da tastiera o col
   lettore di schermo sappia che la pagina è cambiata. Non al primo
   caricamento, e non se il modulo ha già messo il fuoco dove serve. */
function spostaFuoco() {
  if (!primaVolta && !outlet.contains(document.activeElement)) outlet.focus({ preventScroll: true });
  primaVolta = false;
}

async function resolve() {
  const { name, params } = seguiRimando(parseHash());
  const loader = routes.get(name) || routes.get(iniziale);
  if (!loader) return;

  if (current && current.name !== name) {
    try { current.mod.destroy?.(); } catch (err) { console.error('[router] destroy fallito', err); }
    current = null;
  }

  try {
    if (current && current.name === name) {
      // stessa vista, parametri diversi: lasciamo aggiornare il modulo
      if (current.mod.update) { current.mod.update(params); onChange(name, params); return; }
      current.mod.destroy?.();
      current = null;
    }
    const mod = await loader();
    const node = await mod.render(params);
    await sostituisci(node);
    outlet.scrollTop = 0;
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    spostaFuoco();
    current = { name, mod, node };
    onChange(name, params);
  } catch (err) {
    console.error('[router] impossibile aprire la vista', name, err);
    outlet.replaceChildren(errorView(name, err));
  }
}

function errorView(name, err) {
  const messaggio = String(err && err.message ? err.message : err);
  /* Un errore di import quasi sempre significa che il browser tiene in
     cache un file vecchio accanto a uno nuovo: ricaricare risolve. */
  const versioniMescolate = /does not provide an export|failed to fetch|Importing a module|MIME/i.test(messaggio);

  const div = document.createElement('div');
  div.className = 'card';
  div.innerHTML = `<p class="lbl">Errore</p>
    <p>La sezione <b>${name}</b> non si è caricata.</p>
    ${versioniMescolate
    ? `<p>Il browser sta tenendo in memoria una versione precedente della console accanto a
       quella nuova. <b>Ricarica la pagina</b> e si sistema.</p>
       <p><button class="btn pri" id="ricarica-ora" type="button">Ricarica adesso</button></p>`
    : `<p><small>Se stai aprendo il file con doppio clic (protocollo <code>file://</code>) il browser
       blocca il caricamento dei moduli e dei contenuti: serve un piccolo server locale
       (<code>python3 -m http.server</code>) oppure la versione pubblicata su GitHub Pages.</small></p>`}
    <p><small>${messaggio}</small></p>`;
  div.querySelector('#ricarica-ora')?.addEventListener('click', () => {
    // svuota le cache prima di ricaricare, così non si ripresenta
    if ('caches' in window) {
      caches.keys().then((k) => Promise.all(k.map((x) => caches.delete(x))))
        .finally(() => window.location.reload(true));
    } else window.location.reload(true);
  });
  return div;
}

/** @param {{ iniziale?: string }} opzioni  la pagina di un indirizzo vuoto */
export function startRouter(outletEl, changeHandler, opzioni = {}) {
  outlet = outletEl;
  onChange = changeHandler || onChange;
  if (opzioni.iniziale) iniziale = opzioni.iniziale;
  window.addEventListener('hashchange', resolve);
  resolve();
}
```

- [x] **Step 7: Riscrivere `assets/js/main.js`**

```js
/* =====================================================================
   main.js — l'avvio: le rotte, la ricerca, le scorciatoie.
   Il guscio (barra, testata, sottovoci) sta in core/guscio.js; quale
   pagina sta in quale sezione lo dice core/sezioni.js.
   ===================================================================== */

import { el, fold, on, $$ } from './core/dom.js';
import { createPalette } from './core/ui.js';
import { defineRoute, defineAlias, startRouter, navigate } from './core/router.js';
import { getState, ricarica } from './core/store.js';
import { CHIAVE } from './core/preferenze.js';
import { applicaTema } from './core/tema.js';
import { apriImpostazioni } from './core/impostazioni.js';
import { creaBinario, creaTestata, creaSottonav, segnaRotta } from './core/guscio.js';
import { SEZIONI, ALIAS, ROTTA_INIZIALE, titoloDi } from './core/sezioni.js';
import { loadManual, manualCache } from './core/manual.js';
import { CARTE } from './data/carte.js';
import { SCENARI } from './data/scenari.js';
import { CASI } from './data/casi.js';
import { RHYTHMS } from './core/waveform.js';
import { snippet } from './core/markdown.js';

/* ------------------------------ rotte ------------------------------- */
/* Il turno, per ora, è la lobby: la catena delle missioni arriva con la
   fase 4 del rinnovo. */
defineRoute('turno', () => import('./modules/simulazioni.js'));
defineRoute('intervento', () => import('./modules/intervento.js'));
defineRoute('monitor', () => import('./modules/monitor.js'));
defineRoute('studio', () => import('./modules/studio.js'));
defineRoute('corpo', () => import('./modules/corpo.js'));
defineRoute('ripasso', () => import('./modules/ripasso.js'));
defineRoute('scenari', () => import('./modules/scenari.js'));
Object.entries(ALIAS).forEach(([da, a]) => defineAlias(da, a));

/* --------------------------- ricerca globale ------------------------ */
const VOCI = SEZIONI.flatMap((s) => s.voci.map((v) => ({ ...v, sezione: s.etichetta })));

const vaiA = (v) => ({
  group: 'vai a', title: v.etichetta, subtitle: v.sezione, run: () => navigate(v.rotta),
});

function cercaNelManuale(t) {
  const manuale = manualCache();
  if (!manuale) return [];
  return manuale.chapters
    .filter((c) => fold(c.title).includes(t) || c.plain.includes(t))
    .map((c) => ({
      group: `capitolo ${c.n}`,
      title: c.title,
      subtitle: fold(c.title).includes(t) ? c.part : snippet(c.plain, t, 90),
      run: () => navigate('studio', c.slug),
    }));
}

function cercaNeiCasi(t) {
  const trovati = (elenco) => elenco.filter((c) => fold(`${c.titolo} ${c.dispatch.testo} ${c.chiave}`).includes(t));
  return [
    ...trovati(CASI).map((c) => ({
      group: 'intervento', title: c.titolo, subtitle: c.dispatch.testo, run: () => navigate('intervento', c.id),
    })),
    ...trovati(SCENARI).map((c) => ({
      group: 'scenario a domande', title: c.titolo, subtitle: c.dispatch.testo, run: () => navigate('scenari', c.id),
    })),
  ];
}

function searchProvider(term) {
  const t = fold(term || '');
  if (!t) return VOCI.map(vaiA);
  return [
    ...cercaNelManuale(t),
    ...CARTE.filter((c) => fold(`${c.tema} ${c.q} ${c.a}`).includes(t))
      .map((c) => ({ group: 'carta', title: c.tema, subtitle: c.q, run: () => navigate('ripasso') })),
    ...cercaNeiCasi(t),
    ...Object.values(RHYTHMS).filter((r) => fold(`${r.label} ${r.desc}`).includes(t))
      .map((r) => ({ group: 'ritmo', title: r.label, subtitle: r.desc.slice(0, 90), run: () => navigate('monitor') })),
    ...VOCI.filter((v) => fold(`${v.etichetta} ${v.sezione}`).includes(t)).map(vaiA),
  ];
}

/* ---------------------------- scorciatoie --------------------------- */
function scorciatoie(palette) {
  on(document, 'keydown', (e) => {
    if (palette.isOpen || document.querySelector('dialog[open]')) return;
    const inCampo = e.target.matches('input, textarea, select, [contenteditable]');
    if ((e.key === '/' || (e.key === 'k' && (e.metaKey || e.ctrlKey))) && !inCampo) {
      e.preventDefault();
      palette.open();
      return;
    }
    if (inCampo || e.metaKey || e.ctrlKey || e.altKey) return;
    // 1-4: le sezioni, nell'ordine della barra
    const n = Number(e.key);
    if (n >= 1 && n <= SEZIONI.length) $$('.sez-link')[n - 1]?.click();
  });
}

/* ------------------------------- avvio ------------------------------ */
function boot() {
  applicaTema(getState().tema);

  const palette = createPalette(searchProvider);
  const outlet = el('main.outlet', { id: 'contenuto', tabindex: '-1' });
  const sottonav = creaSottonav();
  const azioni = { apriRicerca: () => palette.open(), apriImpostazioni };

  /* Il salto al contenuto non può essere un'ancora: col routing su hash
     «#contenuto» verrebbe preso per il nome di una pagina. */
  const salta = el('a.skip-link', {
    href: '#contenuto', text: 'Salta al contenuto',
    onclick: (e) => { e.preventDefault(); outlet.focus(); },
  });

  document.body.append(salta, el('div.app', {}, [
    creaBinario(azioni),
    el('div.colonna', {}, [creaTestata(azioni), sottonav, outlet]),
  ]));

  startRouter(outlet, (rotta) => {
    segnaRotta(rotta, sottonav);
    document.title = `${titoloDi(rotta)} · Console TSSA`;
  }, { iniziale: ROTTA_INIZIALE });

  // il manuale serve alla ricerca globale: lo carichiamo comunque, senza bloccare
  loadManual().catch((err) => console.warn('[main] manuale non disponibile', err));
  scorciatoie(palette);

  /* le impostazioni cambiate in un'altra scheda valgono anche qui */
  on(window, 'storage', (e) => {
    if (e.key !== CHIAVE) return;
    ricarica();
    applicaTema(getState().tema);
  });

  /* service worker: rende il sito consultabile anche senza rete */
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register(new URL('../../sw.js', import.meta.url), { scope: './' })
        .catch((err) => console.warn('[main] service worker non registrato', err));
    });
  }
}

boot();
```

- [x] **Step 8: Riscrivere `index.html`**

```html
<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="text-scale" content="scale">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#F6F4EF" media="(prefers-color-scheme: light)" data-schema="light">
<meta name="theme-color" content="#141619" media="(prefers-color-scheme: dark)" data-schema="dark">
<script>
  /* Prima di disegnare: se dalle impostazioni hai fissato giorno o notte,
     la pagina nasce già così invece di lampeggiare nell'altro tema. È la
     stessa cosa che fa core/tema.js, che a questo punto non è ancora
     caricato. */
  try {
    const tema = (JSON.parse(localStorage.getItem('consoletssa.preferenze')) || {}).tema;
    const schema = { giorno: 'light', notte: 'dark' }[tema];
    if (schema) {
      document.querySelector('meta[name="color-scheme"]').content = schema;
      const fondo = { light: '#F6F4EF', dark: '#141619' }[schema];
      document.querySelectorAll('meta[name="theme-color"]').forEach((m) => { m.content = fondo; });
    }
  } catch (err) {
    /* preferenze illeggibili o archivio bloccato: si segue il telefono */
  }
</script>
<title>Console TSSA</title>
<meta name="description" content="Il turno in ambulanza, gli strumenti di bordo, il manuale e gli esercizi del soccorritore volontario CRI.">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="Console TSSA">
<meta name="format-detection" content="telephone=no">
<link rel="apple-touch-icon" href="./assets/icons/icon-192.png">
<link rel="manifest" href="./manifest.webmanifest">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%23F6F4EF'/%3E%3Cpath d='M13 6h6v7h7v6h-7v7h-6v-7H6v-6h7z' fill='%23C8202F'/%3E%3C/svg%3E">

<meta property="og:title" content="Console TSSA">
<meta property="og:description" content="Il turno in ambulanza, gli strumenti di bordo, il manuale e gli esercizi del soccorritore volontario CRI.">
<meta property="og:type" content="website">

<link rel="stylesheet" href="./assets/css/tokens.css">
<link rel="stylesheet" href="./assets/css/base.css">
<link rel="stylesheet" href="./assets/css/app.css">
<link rel="stylesheet" href="./assets/css/modules.css">
<link rel="stylesheet" href="./assets/css/lifepak.css">
<link rel="stylesheet" href="./assets/css/intervento.css">
<link rel="stylesheet" href="./assets/css/mobile.css">

<script type="importmap">
{
  "imports": {
    "three": "./vendor/three.module.js",
    "GLTFLoader": "./vendor/GLTFLoader.js"
  }
}
</script>
</head>
<body>

<noscript>
  <div style="max-width:620px;margin:60px auto;padding:24px;border:1px solid #E4E0D8;border-radius:16px;background:#fff;font-family:system-ui,sans-serif">
    <h1 style="font-size:22px">Console TSSA</h1>
    <p>Questa applicazione ha bisogno di JavaScript per funzionare: il manuale, il modello 3D e le
    simulazioni vengono costruiti nel browser.</p>
    <p>Il manuale resta comunque leggibile in formato testo:
    <a href="./content/manuale.md">manuale in markdown</a>.</p>
  </div>
</noscript>

<script type="module" src="./assets/js/main.js"></script>
</body>
</html>
```

- [x] **Step 9: `assets/js/modules/simulazioni.js` — la lobby è il Turno**

Sostituire

```js
      el('h2', { text: 'Simulazioni' }),
      el('p', { text: 'Un intervento per volta, dalla chiamata al ragguaglio. La chiamata non la scegli: prepari il mezzo e aspetti. Alla fine il debriefing dice dove hai sbagliato e perché.' }),
```
con
```js
      el('h2', { text: 'Turno' }),
      el('p', { text: 'Scegli con che equipaggio esci e aspetta la chiamata: quale arriva non lo decidi tu. Un intervento per volta, dalla chiamata al ragguaglio, e alla fine il debriefing dice dove hai sbagliato e perché.' }),
```

- [x] **Step 10: Lanciare la suite**

Run: `node --test tests/*.test.mjs`
Expected: PASS — 423 + 2 di `sezioni.test.mjs` + 3 di `faccia.test.mjs` = 428.

Run: `grep -rn "data-theme\|dataset.theme\|navlink\|railstat" assets index.html`
Expected: nessuna riga.

---

### Task 8: Manifest, icone, service worker

**Files:**
- Modify: `manifest.webmanifest`, `sw.js`
- Regenerate: `assets/icons/icon-192.png`, `assets/icons/icon-512.png`
- Test: `tests/faccia.test.mjs`, `tests/sezioni.test.mjs`

- [x] **Step 1: Aggiungere i test che falliscono**

In fondo a `tests/faccia.test.mjs`:

```js
test('la barra del browser e l\'icona installata hanno il colore del fondo', () => {
  const [giorno, notte] = coppia('bg');
  const html = testo('index.html');
  assert.match(html, new RegExp(`name="theme-color" content="${giorno}" media="\\(prefers-color-scheme: light\\)"`));
  assert.match(html, new RegExp(`name="theme-color" content="${notte}" media="\\(prefers-color-scheme: dark\\)"`));
  const manifest = JSON.parse(testo('manifest.webmanifest'));
  assert.equal(manifest.background_color, giorno);
  assert.equal(manifest.theme_color, giorno);
  const tema = testo('assets/js/core/tema.js');
  assert.ok(tema.includes(giorno) && tema.includes(notte), 'tema.js ha colori diversi da tokens.css');
});
```

In fondo a `tests/sezioni.test.mjs`:

```js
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
```

- [x] **Step 2: Lanciarli e vederli fallire**

Run: `node --test tests/faccia.test.mjs tests/sezioni.test.mjs`
Expected: FAIL — `background_color` è `#0A0E12`; `in cache ma non esiste: assets/js/core/ribbon.js`.

- [x] **Step 3: Riscrivere `manifest.webmanifest`**

```json
{
  "name": "Console TSSA",
  "short_name": "Console TSSA",
  "description": "Il turno in ambulanza, gli strumenti di bordo, il manuale e gli esercizi del soccorritore volontario CRI.",
  "start_url": "./",
  "scope": "./",
  "display": "standalone",
  "background_color": "#F6F4EF",
  "theme_color": "#F6F4EF",
  "lang": "it",
  "categories": ["education", "medical"],
  "icons": [
    {
      "src": "./assets/icons/icon-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "./assets/icons/icon-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    }
  ]
}
```

- [x] **Step 4: Rifare le icone sulla carta**

La croce sta nel 44% centrale: resta dentro la zona sicura delle icone mascherabili (il cerchio dell'80%), così Android non la taglia.

```bash
python3 -I - <<'EOF'
from PIL import Image, ImageDraw
for lato in (192, 512):
    img = Image.new('RGB', (lato, lato), '#F6F4EF')
    d = ImageDraw.Draw(img)
    braccio = round(lato * 0.44)
    spessore = round(braccio / 3)
    c = lato / 2
    d.rectangle([c - spessore / 2, c - braccio / 2, c + spessore / 2, c + braccio / 2], fill='#C8202F')
    d.rectangle([c - braccio / 2, c - spessore / 2, c + braccio / 2, c + spessore / 2], fill='#C8202F')
    img.save(f'assets/icons/icon-{lato}.png', optimize=True)
EOF
```

Controllare a occhio `assets/icons/icon-192.png` con il Read tool: croce rossa piena su fondo carta, centrata.

- [x] **Step 5: `sw.js` — l'elenco completo**

`CACHE` resta `'consoletssa-1.16.0'` (si alza a 2.0.0 col rilascio, fine fase 2). Sostituire tutto l'array `PRECACHE` con:

```js
const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/css/tokens.css',
  './assets/css/base.css',
  './assets/css/app.css',
  './assets/css/modules.css',
  './assets/css/lifepak.css',
  './assets/css/intervento.css',
  './assets/css/mobile.css',
  './assets/js/main.js',
  './assets/js/versione.js',
  './assets/js/core/anamnesi.js',
  './assets/js/core/bombola.js',
  './assets/js/core/cartellino.js',
  './assets/js/core/dom.js',
  './assets/js/core/ecg12.js',
  './assets/js/core/fisiologia.js',
  './assets/js/core/giudizio.js',
  './assets/js/core/guscio.js',
  './assets/js/core/impostazioni.js',
  './assets/js/core/letture.js',
  './assets/js/core/lifepak.js',
  './assets/js/core/lobby.js',
  './assets/js/core/manual.js',
  './assets/js/core/markdown.js',
  './assets/js/core/mazzo.js',
  './assets/js/core/pagella.js',
  './assets/js/core/preferenze.js',
  './assets/js/core/ragguaglio.js',
  './assets/js/core/router.js',
  './assets/js/core/sequenza.js',
  './assets/js/core/sezioni.js',
  './assets/js/core/sim-engine.js',
  './assets/js/core/squadra.js',
  './assets/js/core/store.js',
  './assets/js/core/suoni.js',
  './assets/js/core/tema.js',
  './assets/js/core/ui.js',
  './assets/js/core/waveform.js',
  './assets/js/data/anatomy.js',
  './assets/js/data/azioni.js',
  './assets/js/data/carte-autoverifica.js',
  './assets/js/data/carte.js',
  './assets/js/data/cartellini.js',
  './assets/js/data/casi.js',
  './assets/js/data/classi-patologia.js',
  './assets/js/data/codici-soccorso.js',
  './assets/js/data/domande.js',
  './assets/js/data/indicazioni.js',
  './assets/js/data/offese.js',
  './assets/js/data/presidi.js',
  './assets/js/data/scenari-arrivo.js',
  './assets/js/data/scenari.js',
  './assets/js/modules/corpo.js',
  './assets/js/modules/debriefing.js',
  './assets/js/modules/intervento-palette.js',
  './assets/js/modules/intervento.js',
  './assets/js/modules/monitor.js',
  './assets/js/modules/ripasso.js',
  './assets/js/modules/scenari.js',
  './assets/js/modules/simulazioni.js',
  './assets/js/modules/studio.js',
  './content/manuale.md',
  './vendor/three.module.js',
  './vendor/GLTFLoader.js',
  './vendor/BufferGeometryUtils.js',
  './assets/models/patient.glb',
  './assets/img/toughpad.webp',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
];
```

E nel gestore `fetch` la riga di commento `if (url.origin !== self.location.origin) return; // font e CDN esterni: al browser` diventa `if (url.origin !== self.location.origin) return; // risorse esterne: al browser` (font esterni non ce ne sono più).

- [x] **Step 6: Lanciare la suite**

Run: `node --test tests/*.test.mjs`
Expected: PASS — 428 + 2 = 430.

---

### Task 9: La prova sul telefono

I test leggono il CSS come testo: se la pagina si vede bene lo dice solo il browser. Si prova a 390 punti (iPhone), 834 (iPad in verticale) e 1280 (computer), di giorno e di notte.

**Files:**
- Create (fuori dal repository): `/private/tmp/claude-502/s/105304844500/scratchpad/cattura.mjs`

- [x] **Step 1: Avviare il server locale**

Run (in background): `python3 -m http.server 8925 --bind 127.0.0.1`

- [x] **Step 2: Scrivere lo script che fotografa la console**

Chrome senza interfaccia pilotato con il DevTools Protocol: un profilo nuovo a ogni foto (niente service worker vecchio in mezzo — trappola già pagata), il telefono emulato con il tocco, lo schema dei colori emulato. Node 25 ha `WebSocket` e `fetch` di serie: nessuna dipendenza.

`/private/tmp/claude-502/s/105304844500/scratchpad/cattura.mjs`:

```js
// Fotografa la console a una larghezza, di giorno o di notte.
// uso: node cattura.mjs <url> <larghezza> <altezza> <light|dark> <file.png>
// facoltativi, in variabili d'ambiente:
//   PRIMA  JS da eseguire dopo il primo caricamento; poi la pagina si ricarica
//   CLIC   JS da eseguire prima della foto (aprire un foglio, toccare un bottone)
//   DOPO   JS da valutare alla fine: il risultato si stampa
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

const ws = new WebSocket(await indirizzoPagina());
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0;
const attese = new Map();
const errori = [];
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && attese.has(m.id)) { attese.get(m.id)(m.result); attese.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') errori.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errori.push(m.params.args.map((a) => a.value ?? a.description).join(' '));
});
const cdp = (method, params = {}) => new Promise((r) => { id += 1; attese.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const valuta = async (expression) => (await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }))?.result?.value;

const telefono = Number(w) < 1000;
await cdp('Runtime.enable');
await cdp('Emulation.setDeviceMetricsOverride', { width: Number(w), height: Number(h), deviceScaleFactor: 2, mobile: telefono });
await cdp('Emulation.setTouchEmulationEnabled', { enabled: telefono });
await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: schema }] });
await cdp('Page.enable');
await cdp('Page.navigate', { url });
await attendi(2500);
if (process.env.PRIMA) { await valuta(process.env.PRIMA); await cdp('Page.reload'); await attendi(2500); }
if (process.env.CLIC) { await valuta(process.env.CLIC); await attendi(800); }
const foto = await cdp('Page.captureScreenshot', { format: 'png' });
writeFileSync(uscita, Buffer.from(foto.data, 'base64'));
if (process.env.DOPO) console.log('DOPO →', JSON.stringify(await valuta(process.env.DOPO)));
console.log(errori.length ? `ERRORI:\n${errori.join('\n')}` : 'nessun errore in console');
ws.close();
chrome.kill();
await attendi(300);
rmSync(profilo, { recursive: true, force: true });
```

- [x] **Step 3: Fotografare**

```bash
S=/private/tmp/claude-502/s/105304844500/scratchpad
B=http://127.0.0.1:8925
cd "$S"
node cattura.mjs "$B/#/turno"               390 844  light tel-turno.png
node cattura.mjs "$B/#/turno"               390 844  dark  tel-turno-notte.png
node cattura.mjs "$B/#/studio"              390 844  light tel-studio.png
node cattura.mjs "$B/#/studio"              390 844  dark  tel-studio-notte.png
node cattura.mjs "$B/#/corpo"               390 844  light tel-corpo.png
node cattura.mjs "$B/#/ripasso"             390 844  light tel-ripasso.png
node cattura.mjs "$B/#/monitor"             390 844  light tel-monitor.png
node cattura.mjs "$B/#/intervento/shock-v3" 390 844  light tel-intervento.png
CLIC="document.querySelector('[aria-label=Impostazioni]').click()" \
  node cattura.mjs "$B/#/turno"             390 844  light tel-impostazioni.png
node cattura.mjs "$B/#/studio"              834 1194 light ipad-studio.png
node cattura.mjs "$B/#/turno"               1280 800 light pc-turno.png
node cattura.mjs "$B/#/studio"              1280 800 dark  pc-studio-notte.png
```

Expected: ogni comando stampa `nessun errore in console`.

- [x] **Step 4: Guardare le foto (Read tool) contro questa lista**

- la barra in basso a quattro voci Turno · Bordo · Manuale · Esercizi, la voce accesa rossa con la pillola dietro l'icona, il numero di versione visibile sopra le voci (390 e 834);
- sul computer il binario a sinistra con le sottovoci di Manuale (Capitoli, Corpo) ed Esercizi (Carte, Scenari a domande) aperte, la voce corrente col fondo;
- su `#/corpo` e `#/ripasso` da telefono il selettore delle sottovoci in testa alla pagina, con la voce corrente in bianco col bordo;
- fondo carta `#F6F4EF` di giorno e quasi nero di notte; testi leggibili; niente verde fosforo né maiuscoletto nel guscio (nei moduli resta fino alla fase 2: è atteso);
- il manuale in serif, grande;
- il LIFEPAK nero anche di giorno;
- nessun contenuto sotto la barra in basso a fine pagina;
- il foglio delle impostazioni centrato, con «Automatico · Giorno · Notte», la nota «adesso è giorno», la versione e i bottoni.

Quello che non va si corregge nel foglio giusto e si rifotografa. Ogni correzione al CSS si rifà passare da `node --test tests/*.test.mjs`.

- [x] **Step 5: Il tema fissato e la migrazione dei progressi**

```bash
cd /private/tmp/claude-502/s/105304844500/scratchpad
PRIMA="localStorage.setItem('consoletssa.preferenze', JSON.stringify({ tema: 'notte' }))" \
DOPO="document.querySelector('meta[name=color-scheme]').content + ' ' + getComputedStyle(document.body).backgroundColor" \
  node cattura.mjs "http://127.0.0.1:8925/#/turno" 390 844 light tel-notte-fissata.png
```
Expected: `DOPO → "dark rgb(20, 22, 25)"` — il telefono dice giorno, la console resta notte.

```bash
PRIMA="localStorage.clear(); localStorage.setItem('consoletssa.v1', JSON.stringify({ theme: 'monitor', srs: { a: 1 }, runs: [1], audio: { muto: true }, assetto: { equipaggio: 'msb' } }))" \
DOPO="JSON.stringify({ vecchia: localStorage.getItem('consoletssa.v1'), nuova: JSON.parse(localStorage.getItem('consoletssa.preferenze')) })" \
  node cattura.mjs "http://127.0.0.1:8925/#/turno" 390 844 light tel-migrazione.png
```
Expected: `vecchia` è `null`, `nuova` è `{"tema":"auto","audio":{"muto":true},"assetto":{"equipaggio":"msb"}}`.

- [x] **Step 6: Gli indirizzi vecchi**

```bash
DOPO="location.hash + ' | ' + document.title" \
  node cattura.mjs "http://127.0.0.1:8925/#/simulazioni/msb" 390 844 light tel-rimando.png
DOPO="location.hash + ' | ' + document.title" \
  node cattura.mjs "http://127.0.0.1:8925/#/progressi" 390 844 light tel-rimando-2.png
```
Expected: `#/turno/msb | Turno · Console TSSA` e `#/turno | Turno · Console TSSA`.

- [x] **Step 7: Fermare il server**

Fermare il processo `python3 -m http.server` avviato allo Step 1 (per id, non altri).

---

### Task 10: CLAUDE.md e memoria

**Files:**
- Modify: `CLAUDE.md`
- Modify: `/Users/ox02/.claude/projects/-Users-ox02-Documents-VisualStudio-Workspace-personal-croce-rossa/memory/console-tssa-stato-lavori.md`

- [x] **Step 1: `CLAUDE.md` — la struttura**

Nel blocco «Come è fatta»:

- `index.html            import map + guscio; la barra dei moduli e il rail` → `index.html            import map, i fogli, e il tema scelto letto prima di disegnare`
- `    store.js          localStorage, aggiornamenti immutabili, Leitner` → `    store.js          le preferenze in localStorage, immutabili (niente progressi)`
- sotto `store.js`, aggiungere:
  ```
      preferenze.js     cosa si salva: tema, suoni, assetto; la migrazione. Pura
      sezioni.js        Turno, Bordo, Manuale, Esercizi: pagine, rimandi, titoli. Pura
      guscio.js         binario/barra in basso, testata, sottovoci della sezione
      impostazioni.js   il <dialog>: aspetto (automatico, giorno, notte) e versione
      tema.js           scrive il tema nel <meta name="color-scheme">
      mazzo.js          un giro di carte: quella che non sai torna in fondo. Pura
  ```
- `    manual.js markdown.js ribbon.js` → `    manual.js markdown.js`
- `    studio corpo monitor intervento debriefing ripasso progressi` → `    studio corpo monitor intervento debriefing ripasso`
- `    simulazioni.js    la lobby: assetto, sorteggio cieco, partenza` → `    simulazioni.js    la lobby: per ora è la pagina del Turno (#/turno)`

Nel paragrafo «Due motori di simulazione convivono», `**`modules/simulazioni.js`** — il vecchio, a 8 passi con domande` diventa `**`modules/scenari.js`** — il vecchio, a 8 passi con domande` (è traslocato lì in 1.16.0).

- [x] **Step 2: `CLAUDE.md` — le trappole nuove**

In fondo alla lista «Trappole già pagate»:

```markdown
- **Il tema è il `<meta name="color-scheme">`, non una classe.** `tokens.css`
  scrive i colori con `light-dark()` e mette `color-scheme: light dark` su
  `:root`; lo script in testa a `index.html` (prima dei fogli, e non un
  modulo) riscrive il meta in `light` o `dark` se dalle impostazioni hai
  fissato il tema, e `core/tema.js` fa lo stesso quando cambi idea. Un
  `[data-theme]` nei fogli non lo legge più nessuno.
- **Con `light-dark()` `getPropertyValue('--phos')` restituisce la formula**,
  non il colore: un canvas la ignora e tiene il colore di prima senza
  errori. Per dare un token a un canvas si passa da `coloreDi()` in
  `core/ui.js`.
- **`--cri` è un testo, `--cri-pieno` è un fondo.** Di notte `--cri` è un
  rosso chiaro che si legge sul nero ma non regge il bianco sopra: ogni
  fondo rosso con scritta bianca usa `--cri-pieno`.
- **Gli indirizzi vecchi sono rimandi** (`defineAlias` nel router, elenco in
  `core/sezioni.js`): `#/simulazioni`, `#/progressi`, `#/bordo`… si
  riscrivono al posto con `history.replaceState`, così il tasto indietro
  non rimbalza. Un rimando che ha lo stesso nome di una pagina la
  oscurerebbe: `tests/sezioni.test.mjs` lo impedisce.
- **Il «salta al contenuto» non è un'ancora**: col routing su hash
  `#contenuto` verrebbe preso per una pagina. Sposta il fuoco con uno
  script.
- **In `localStorage` solo preferenze**, sotto `consoletssa.preferenze`:
  tema, suoni, assetto. La chiave dei progressi della 1.x
  (`consoletssa.v1`) si legge una volta, se ne salvano suoni e assetto, e
  si cancella. Niente capitoli letti, carte, punteggi: finché non c'è
  un'app o un accesso (decisione 1b del rinnovo).
- **Le sottovoci sul telefono sono link con `aria-current`, non un
  tablist**: cambiano l'indirizzo, quindi sono navigazione (guida `tabs`).
- **Nel guscio niente maiuscoletto né `var(--mono)`/`var(--disp)`**: i due
  nomi esistono ancora solo perché i fogli dei moduli li usano, e puntano
  al carattere di sistema. `tests/faccia.test.mjs` presidia `base.css` e
  `app.css`; i moduli si ripassano nella fase 2.
```

- [x] **Step 3: `CLAUDE.md` — lo stato**

Dopo il paragrafo «**Il rinnovo (dicembre 2026)** …» (quello che finisce con `- docs/superpowers/specs/2026-12-12-rinnovo-design.md`), aggiungere:

```markdown
**Fatta la fase 1 (12 dicembre 2026), non ancora pubblicata.** La faccia
nuova sui token e il guscio a quattro sezioni: carta e inchiostro con
`light-dark()`, font di sistema e manuale in serif a 18 px, tema che segue
il telefono con giorno e notte fissabili dalle impostazioni, zone sicure,
manifest e icone sulla carta, progressi tolti. Esce insieme alla fase 2
come **2.0.0**: fino ad allora `versione.js` e `sw.js` restano a 1.16.0.
I moduli hanno ancora i loro fogli vecchi (maiuscoletto, pillole): è la
fase 2. Piano:

- `docs/superpowers/plans/2026-12-12-guscio-e-faccia.md`
```

- [x] **Step 4: La memoria del progetto**

In `console-tssa-stato-lavori.md`, aggiornare la descrizione in `fase 1 fatta 12 dic (non committata né pubblicata), prossimo fase 2` e sostituire la frase `Prossimo: fase 1 della specifica (guscio e faccia) appena approvato il prototipo.` con `Fase 1 (guscio e faccia) fatta il 12 dicembre, non committata né pubblicata: esce con la fase 2 come 2.0.0. Prossimo: fase 2, i moduli uno a uno.` Aggiornare la riga corrispondente in `MEMORY.md`.

- [x] **Step 5: Ultima suite**

Run: `node --test tests/*.test.mjs`
Expected: PASS — 430 test, 0 fail.

---

## Scostamenti dal piano (12 dicembre 2026, durante l'esecuzione)

Tutti trovati nella prova del Task 9, corretti e riprovati. La suite finale
è a **431** test, uno in più del previsto.

- **Le sottovoci del binario non rientravano.** `.rail-nav ul { padding: 0 }`
  batte `.sez-voci` per specificità. La regola è diventata
  `.rail-nav .sez-voci`, e la correzione ha aperto un secondo difetto: sul
  telefono `.sez-voci { display: none }` perdeva a sua volta, e le sottovoci
  entravano nella barra in basso, alta 280 punti. Il telefono ora le
  nasconde con lo stesso selettore, e un test nuovo in
  `tests/stili.test.mjs` («sul telefono le sottovoci non entrano nella
  barra in basso») lo presidia.
- **Il foglio delle impostazioni si apriva in fondo.** L'`autofocus` sul
  «Chiudi» faceva scorrere il `<dialog>` fino alle novità, col titolo e
  l'aspetto fuori vista. Il fuoco va sulla scelta del tema corrente, con
  `preventScroll`, e le novità mostrate sono tre come dice il commento di
  `versione.js`, non quattro.
- **`python3 -m http.server` lasciava la pagina bianca**: coda di
  connessioni a cinque, Chrome che chiede quindici moduli insieme, una
  connessione resettata (`tema.js`) e nessun errore in console. Per le
  prove si usa `servi.py` (nuovo, nella radice: la stessa cosa con la coda
  a 128, e `--rete` per il telefono); `CLAUDE.md` lo dice in «Lavorare
  qui» e fra le trappole.
- Lo script delle foto (`cattura.mjs`, nello scratchpad) ha imparato a
  spegnere Chrome anche quando cade a metà, e a riportare gli errori di
  rete e del registro oltre alle eccezioni: senza, il reset della
  connessione non si vedeva.
