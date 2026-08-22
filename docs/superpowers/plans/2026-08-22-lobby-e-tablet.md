# La lobby e il tablet di bordo — piano di implementazione

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trasformare `#/simulazioni` in una lobby — si sceglie come si esce, non quale chiamata arriva — spostare il motore a domande in una pagina sua, e far leggere il cartellino della centrale dentro la cornice del tablet di bordo.

**Architecture:** Un modulo puro nuovo, `core/lobby.js`, che sa filtrare, estrarre e scrivere l'assetto nell'indirizzo — logica testabile senza DOM. `modules/simulazioni.js` diventa la sola vista della lobby; il motore a domande trasloca in `modules/scenari.js` con una rotta sua (`git mv`, così la storia resta). `core/cartellino.js` impara a mettersi dentro una cornice PNG col buco trasparente.

**Tech Stack:** JavaScript ES modules nativi, nessun bundler, nessuna dipendenza. Test con `node --test`, solo logica pura.

**Specifica:** `docs/superpowers/specs/2026-08-22-lobby-e-tablet-design.md`

---

## Come si lavora qui

```bash
python3 -m http.server 8925          # i moduli ES non partono da file://
node --test tests/*.test.mjs         # tutta la suite — atteso all'inizio: 360 pass
node --test tests/lobby.test.mjs     # un file solo
```

Regole del progetto valide per ogni task:

- **tutto in italiano** — id, nomi, commenti, testi. I commenti dicono *perché*: chi legge è un volontario che studia.
- **niente mutazioni**: si creano oggetti nuovi.
- **file piccoli**: 200-400 righe tipiche, **800 il massimo**.
- **il contenuto clinico viene dai manuali**, e dove non c'è si scrive `ASSUNZIONE NOSTRA` nel commento.
- **si prova sul telefono**, non solo su desktop.

## Da leggere prima di cominciare

`CLAUDE.md`, sezione «Trappole già pagate». Quelle che mordono qui:

- **`replaceChildren(..., null)` stampa la stringa "null"**: filtrare con `.filter(Boolean)`.
- **I nomi di classe generici collidono fra moduli**: la lobby usa il prefisso `lob-`.
- **`window.confirm` blocca l'automazione del browser**: il cartellino a schermo pieno è un pannello dell'applicazione, non un dialogo di sistema.
- **Un iPad in verticale è largo 834 punti**: la soglia è 820, la stessa delle due colonne dell'intervento.
- **Il service worker serve la copia in cache**: provando il CSS nel browser, svuotarla prima di misurare.
- **A un canvas non si dà mai l'altezza in percentuale** (non tocca questo lavoro, ma `scenari.js` porta con sé il pannello monitor).

## I file

| file | cosa fa | task |
|---|---|---|
| `assets/js/core/lobby.js` | **nuovo** — filtro, estrazione, assetto. Puro | 1 |
| `tests/lobby.test.mjs` | **nuovo** | 1 |
| `tests/cartellini.test.mjs` | **nuovo** — ogni caso ha la sua scheda | 2 |
| `assets/js/data/cartellini.js` | le cinque schede che mancano | 2 |
| `assets/img/toughpad.webp` | **nuovo** — la cornice col buco | 3 |
| `assets/js/core/cartellino.js` | l'opzione `cornice` e lo schermo pieno | 4 |
| `assets/css/modules.css` | lo stile del tablet | 4 |
| `tests/stili.test.mjs` | le percentuali del buco non si toccano | 4 |
| `assets/js/modules/scenari.js` | **spostato** — il motore a domande | 5 |
| `assets/js/main.js` | la rotta nuova e la ricerca | 5 |
| `assets/js/modules/simulazioni.js` | **riscritto** — la lobby | 6 |
| `assets/js/core/store.js` | l'assetto che si ricorda | 6 |
| `assets/js/modules/intervento.js` | legge l'assetto dall'indirizzo | 7 |
| `assets/js/versione.js`, `sw.js`, `CLAUDE.md` | il rilascio | 8 |

---

## Task 1: `core/lobby.js` — filtro, estrazione, assetto

Logica pura, nessun DOM: è il pezzo che si può collaudare davvero.

**Files:**
- Create: `assets/js/core/lobby.js`
- Create: `tests/lobby.test.mjs`

- [ ] **Step 1: Scrivi i test che falliscono**

`tests/lobby.test.mjs`:

```js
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
```

- [ ] **Step 2: Esegui e verifica che falliscano**

Run: `node --test tests/lobby.test.mjs`
Expected: FAIL — `Cannot find module .../core/lobby.js`

- [ ] **Step 3: Scrivi il modulo**

`assets/js/core/lobby.js`:

```js
/* =====================================================================
   lobby.js — come si esce, e chi entra nel sorteggio.

   Logica pura: nessun DOM, nessun orologio, nessuno stato di modulo.

   L'idea che tiene tutto: **il casuale è cieco**. Chi vede la chiamata
   prima di partire sceglie il caso che si sente di fare, e il banco
   serve esattamente all'opposto. Per questo qui c'è `estrai` e non
   `anteprima`: il caso lo si conosce quando si è già partiti.
   ===================================================================== */

/** L'assetto di partenza: equipaggio del Lazio, nessun filtro, niente esame. */
export const ASSETTO_INIZIALE = Object.freeze({
  equipaggio: 'msa',   // 'msa' con infermiere · 'msb' soli soccorritori
  tipo: 'tutti',       // 'tutti' · 'medico' · 'trauma'
  livello: 0,          // 0 ogni livello · 1 base · 2 intermedio · 3 difficile
  esame: false,
});

const EQUIPAGGI = ['msa', 'msb'];
const TIPI = ['tutti', 'medico', 'trauma'];
const LIVELLI = [0, 1, 2, 3];

/** Ripulisce un assetto che arriva da fuori — da localStorage, o da una
    versione vecchia dell'applicazione. Quello che non riconosciamo torna
    al valore iniziale invece di propagarsi. */
export function normalizzaAssetto(x) {
  const a = x || {};
  return {
    equipaggio: EQUIPAGGI.includes(a.equipaggio) ? a.equipaggio : ASSETTO_INIZIALE.equipaggio,
    tipo: TIPI.includes(a.tipo) ? a.tipo : ASSETTO_INIZIALE.tipo,
    livello: LIVELLI.includes(a.livello) ? a.livello : ASSETTO_INIZIALE.livello,
    esame: Boolean(a.esame),
  };
}

/** I casi che rispettano tipo e livello. Equipaggio ed esame non
    restringono niente: cambiano come si gioca, non cosa capita. */
export function casiAmmessi(casi = [], assetto = ASSETTO_INIZIALE) {
  const a = normalizzaAssetto(assetto);
  return casi.filter((c) => (a.tipo === 'tutti' || c.tipo === a.tipo)
    && (!a.livello || c.difficolta === a.livello));
}

/** Uno a caso fra quelli ammessi, o `null` se non ne resta nessuno.

    `null` e non un ripiego: chi ha chiesto trauma difficile e non ce n'è
    deve vederselo dire. Ripiegare su un caso qualunque sarebbe mentirgli
    sul filtro.

    `sorteggio` si inietta per i test: un collaudo che dipende da
    `Math.random` non è un collaudo. */
export function estrai(casi = [], assetto = ASSETTO_INIZIALE, sorteggio = Math.random) {
  const mazzo = casiAmmessi(casi, assetto);
  if (!mazzo.length) return null;
  const i = Math.min(mazzo.length - 1, Math.floor(sorteggio() * mazzo.length));
  return mazzo[i];
}

/* ===================== l'assetto dentro l'indirizzo ================== */
/* Le etichette si uniscono col trattino, in ordine fisso. Solo quello
   che si scosta dal normale finisce scritto: l'assetto di tutti i giorni
   lascia l'indirizzo pulito.

   Tipo e livello NON entrano: servono a estrarre, e una volta estratto
   il caso non contano più. */

export function assettoInIndirizzo(assetto) {
  const a = normalizzaAssetto(assetto);
  const parti = [];
  if (a.equipaggio === 'msb') parti.push('msb');
  if (a.esame) parti.push('esame');
  return parti.join('-');
}

/** Legge il pezzo di indirizzo. Restituisce solo quello che l'indirizzo
    può portare — equipaggio ed esame — perché il resto lì non c'è. */
export function assettoDaIndirizzo(pezzo) {
  const parti = String(pezzo || '').split('-').filter(Boolean);
  return {
    equipaggio: parti.includes('msb') ? 'msb' : 'msa',
    esame: parti.includes('esame'),
  };
}
```

- [ ] **Step 4: Esegui i test**

Run: `node --test tests/lobby.test.mjs`
Expected: PASS, 13 test.

- [ ] **Step 5: Tutta la suite**

Run: `node --test tests/*.test.mjs`
Expected: 373 pass, 0 fail.

- [ ] **Step 6: Commit**

```bash
git add assets/js/core/lobby.js tests/lobby.test.mjs
git commit -m "feat(lobby): il filtro, l'estrazione cieca e l'assetto nell'indirizzo"
```

---

## Task 2: le cinque schede della centrale che mancano

**Files:**
- Create: `tests/cartellini.test.mjs`
- Modify: `assets/js/data/cartellini.js`

- [ ] **Step 1: Scrivi il test che fallisce**

`tests/cartellini.test.mjs`:

```js
/* =====================================================================
   Collaudo dei cartellini di CO118.

   Il test che ripaga è il primo: se domani qualcuno aggiunge un caso e
   si dimentica la scheda della centrale, il cartellino esce pieno di
   trattini e se ne accorge un volontario. Meglio accorgersene qui.
   ===================================================================== */

import test from 'node:test';
import assert from 'node:assert/strict';

import { CASI } from '../assets/js/data/casi.js';
import { cartellinoDi, CRITICITA_ESTESA } from '../assets/js/data/cartellini.js';

test('ogni caso del motore a tempo ha la sua scheda, senza campi a trattino', () => {
  for (const caso of CASI) {
    const c = cartellinoDi(caso);
    const vuoti = Object.entries(c)
      .filter(([, v]) => v === '-' || v === '')
      .map(([k]) => k);
    assert.deepEqual(vuoti, [], `${caso.id}: campi vuoti — ${vuoti.join(', ')}`);
  }
});

test('la criticità del cartellino è il codice del dispatch', () => {
  const atteso = { ROSSO: 'R', GIALLO: 'G', VERDE: 'V', BIANCO: 'B' };
  for (const caso of CASI) {
    const c = cartellinoDi(caso);
    assert.equal(c.criticita, atteso[caso.dispatch.codice.toUpperCase()],
      `${caso.id}: criticità e codice non combaciano`);
    assert.ok(CRITICITA_ESTESA[c.criticita], `${caso.id}: criticità sconosciuta`);
  }
});

test('l\'indirizzo dell\'intervento non è vuoto', () => {
  for (const caso of CASI) {
    assert.ok(cartellinoDi(caso).indirizzo.length > 3, `${caso.id}: indirizzo troppo corto`);
  }
});
```

- [ ] **Step 2: Esegui e verifica che fallisca**

Run: `node --test tests/cartellini.test.mjs`
Expected: FAIL sul primo test — cinque casi con sette campi vuoti ciascuno.

- [ ] **Step 3: Scrivi le cinque schede**

In `assets/js/data/cartellini.js`, dentro `DETTAGLI`, sotto le due voci `-v3` che ci sono già, aggiungi le cinque che mancano. Il contenuto **non si inventa**: viene dalla scena e dal colpo d'occhio che il caso già dichiara, ridetto come lo direbbe la centrale — maiuscolo, telegrafico, senza diagnosi.

```js
  'ipoglicemia-v3': {
    patologia: 'NEUROLOGICA', luogo: 'STRADA',
    giudizio: 'UOMO CONFUSO E AGGRESSIVO SU MARCIAPIEDE', collaborativo: 'NO',
    note: 'PASSANTI RIFERISCONO STATO DI EBBREZZA — VALUTARE FF.OO.',
    coordinate: '[41.9012 12.4877]', operatore: '50366',
    data: '18/08/2026 14:31:09', persone: 'SOLA',
  },
  'incidente-v3': {
    patologia: 'TRAUMATICA', luogo: 'STRADA',
    giudizio: 'INCIDENTE STRADALE AUTO CONTRO PALO', collaborativo: 'SI',
    note: 'UN OCCUPANTE ANCORA IN VETTURA — LIQUIDI A TERRA — VVF NON SUL POSTO',
    coordinate: '[41.9231 12.4402]', operatore: '50415',
    data: '18/08/2026 21:58:44', persone: 'SOLA',
  },
  'sincope-v3': {
    patologia: 'ALTRA PATOLOGIA', luogo: 'LUOGO PUBBLICO',
    giudizio: 'SVENUTA IN FILA — ORA COSCIENTE', collaborativo: 'SI',
    note: 'UFFICIO POSTALE — SALA AFFOLLATA E CALDA — CHIAMA IL PERSONALE',
    coordinate: '[41.8902 12.4823]', operatore: '50392',
    data: '18/08/2026 10:18:33', persone: 'SOLA',
  },
  'ictus-v3': {
    /* Nelle note NON si scrive che il marito sa dire l'ora di esordio:
       quello è il pezzo che il soccorritore deve andarsi a prendere, ed
       è la lezione del caso. La centrale dice chi c'è, non cosa sa. */
    patologia: 'NEUROLOGICA', luogo: 'ABITAZIONE',
    giudizio: 'NON PARLA BENE E NON MUOVE IL BRACCIO DESTRO', collaborativo: 'SI',
    note: 'CHIAMA IL MARITO — PRESENTE IN CASA — PIANO TERRA',
    coordinate: '[41.8798 12.5155]', operatore: '50384',
    data: '18/08/2026 08:26:52', persone: 'SOLA',
  },
  'cocaina-v3': {
    /* Stessa regola: «musica e più persone in casa» è quello che si
       sente al telefono. La sostanza la si scopre chiedendola, e in
       disparte. */
    patologia: 'CARDIOCIRCOLATORIA', luogo: 'ABITAZIONE',
    giudizio: 'BATTITO ACCELERATO — RIFERITO MALESSERE', collaborativo: 'SI',
    note: 'CHIAMA UN AMICO — MUSICA E PIU PERSONE IN CASA',
    coordinate: '[41.9134 12.4688]', operatore: '50399',
    data: '19/08/2026 03:47:15', persone: 'SOLA',
  },
```

- [ ] **Step 4: Esegui i test**

Run: `node --test tests/cartellini.test.mjs`
Expected: PASS, 3 test.

Se il primo fallisce ancora, guarda **quale** campo esce vuoto: `categoria` viene da un valore predefinito (`ORDINARIO`) e non va dichiarata, mentre `patologia`, `luogo`, `collaborativo`, `note`, `coordinate`, `operatore` e `data` sì.

- [ ] **Step 5: Commit**

```bash
git add assets/js/data/cartellini.js tests/cartellini.test.mjs
git commit -m "feat(cartellino): la centrale ha una scheda per tutti e sette i casi"
```

---

## Task 3: la cornice del Toughpad

**Files:**
- Create: `assets/img/toughpad.webp`

- [ ] **Step 1: Genera l'immagine**

L'originale è `tmp/tablet-greenscreen.png` (fuori da git): un Panasonic FZ-G1 con lo schermo verde. Serve una cornice **col buco trasparente**, non un'immagine con un rettangolo verde da coprire: così il cartellino sta dietro e i bordi arrotondati e le ombre della scocca gli passano sopra come devono.

```bash
mkdir -p assets/img
python3 - <<'PY'
from PIL import Image
im = Image.open('tmp/tablet-greenscreen.png').convert('RGBA')
w, h = im.size
px = im.load()
for y in range(h):
    for x in range(w):
        r, g, b, a = px[x, y]
        # il verde puro dello schermo: molto saturo sul canale G
        if g > 120 and r < g - 60 and b < g - 60:
            px[x, y] = (0, 0, 0, 0)
im.resize((820, 820), Image.LANCZOS).save('assets/img/toughpad.webp', quality=90, method=6)
PY
ls -la assets/img/toughpad.webp
```

Expected: circa **27 KB**.

- [ ] **Step 2: Verifica dove sta il buco**

```bash
python3 - <<'PY'
from PIL import Image
im = Image.open('assets/img/toughpad.webp').convert('RGBA')
W, H = im.size
px = im.load()
xs, ys = [], []
for y in range(int(H * .2), int(H * .85)):
    for x in range(int(W * .05), int(W * .97)):
        if px[x, y][3] == 0:
            xs.append(x); ys.append(y)
print('left %.2f%%  top %.2f%%  width %.2f%%  height %.2f%%' % (
    min(xs) / W * 100, min(ys) / H * 100,
    (max(xs) - min(xs) + 1) / W * 100, (max(ys) - min(ys) + 1) / H * 100))
PY
```

Expected, a meno di un decimo: `left 10.84%  top 25.59%  width 78.13%  height 49.12%`

Se i numeri escono diversi di più di mezzo punto, **usa quelli veri** e riportali nel Task 4 e nel test degli stili: le percentuali si misurano, non si copiano.

- [ ] **Step 3: Commit**

```bash
git add assets/img/toughpad.webp
git commit -m "chore(tablet): la cornice del Toughpad, col buco al posto dello schermo"
```

---

## Task 4: il cartellino dentro il tablet

**Files:**
- Modify: `assets/js/core/cartellino.js`
- Modify: `assets/css/modules.css`
- Modify: `tests/stili.test.mjs`

- [ ] **Step 1: Scrivi il test che fallisce**

In fondo a `tests/stili.test.mjs`:

```js
test('il buco dello schermo del tablet resta dove è stato misurato', () => {
  /* Le quattro percentuali vengono dal PNG, contate pixel per pixel. Se
     qualcuno le ritocca a occhio il cartellino esce dalla cornice, e da
     un foglio di stile non si vede: da qui sì. Per questo stanno nel
     CSS e non in uno stile in linea dentro il JavaScript. */
  const testo = css('modules.css');
  const m = /\.tablet-schermo\s*\{([^}]*)\}/.exec(testo);
  assert.ok(m, '.tablet-schermo non esiste in modules.css');
  const regola = m[1];
  [['left', '10.84%'], ['top', '25.59%'], ['width', '78.13%'], ['height', '49.12%']]
    .forEach(([prop, val]) => {
      assert.match(regola, new RegExp(`${prop}\\s*:\\s*${val.replace('.', '\\.')}`),
        `${prop} dovrebbe valere ${val}`);
    });
});

test('sotto gli 820 il cartellino si può aprire, sopra no', () => {
  /* Dentro la cornice, su un telefono, il cartellino è un francobollo:
     si tocca e va a schermo pieno, come si stacca il Toughbook dal
     supporto. Su iPad e desktop si legge già e il bottone sparisce. */
  const testo = css('modules.css');
  assert.match(testo, /\.tablet-apri\s*\{[^}]*display:\s*none/,
    'il bottone deve partire nascosto');
  const stretti = blocchiMedia(testo).filter((b) => /max-width:\s*819px/.test(b.query));
  assert.ok(stretti.some((b) => /\.tablet-apri/.test(b.corpo)),
    'nessuna regola mostra il bottone sotto gli 820px');
});
```

- [ ] **Step 2: Esegui e verifica che falliscano**

Run: `node --test tests/stili.test.mjs`
Expected: FAIL — «.tablet-schermo non esiste in modules.css».

Se `blocchiMedia` restituisce oggetti con chiavi diverse da `query`/`corpo`, leggi la funzione in cima al file e adatta il test alla forma vera: è già lì e va usata com'è.

- [ ] **Step 3: Lo stile**

In fondo a `assets/css/modules.css`:

```css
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
  overflow: auto; background: #F7F9FC;
}
.tablet-schermo .cartellino { border: 0; border-radius: 0; box-shadow: none; min-height: 100%; }

.tablet-scocca { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }

.tablet-apri { display: none; }

/* Il cartellino a schermo pieno. È un pannello dell'applicazione, non un
   dialogo di sistema: `window.confirm` blocca l'automazione del browser. */
.tablet-pieno {
  position: fixed; inset: 0; z-index: 60;
  display: flex; align-items: flex-start; justify-content: center;
  padding: var(--sp-4); overflow: auto;
  background: rgba(4, 10, 13, .82);
}
.tablet-foglio { width: 100%; max-width: 640px; display: grid; gap: var(--sp-3); }

@media (max-width: 819px) {
  /* Dentro la cornice, su un telefono, il cartellino è un francobollo:
     non lo si fa scorrere con le dita dentro un buco di 300 pixel — lo
     si apre. */
  .tablet-schermo { overflow: hidden; }
  .tablet-apri {
    display: block; width: 100%; margin-top: var(--sp-2);
    padding: 10px; border: 1px solid var(--line); border-radius: var(--r-md);
    background: var(--surface-2); color: var(--ink-2);
    font: inherit; font-size: 14px; cursor: pointer;
  }
}
```

- [ ] **Step 4: Il modulo**

In `assets/js/core/cartellino.js`, sotto gli import esistenti, aggiungi la cornice e lo schermo pieno, e falli usare da `cartellino`.

Le due funzioni nuove, in fondo al file **prima** di `badgeCriticita`:

```js
/* Il tablet di bordo. La cornice è un WebP col buco trasparente: il
   cartellino ci sta dietro, non sopra un rettangolo verde. Le
   percentuali del buco stanno nel CSS, misurate sul file. */
function dentroIlTablet(caso, foglio) {
  const apri = el('button.tablet-apri', {
    type: 'button',
    onclick: () => apriASchermoPieno(caso),
  }, ['Apri il cartellino']);

  return el('div.tablet-box', {}, [
    el('div.tablet', {}, [
      el('div.tablet-schermo', {}, [foglio]),
      el('img.tablet-scocca', {
        src: new URL('../../img/toughpad.webp', import.meta.url).href,
        alt: '', 'aria-hidden': 'true', loading: 'lazy',
      }),
    ]),
    apri,
  ]);
}

/* Sul telefono il cartellino dentro la cornice non si legge. Si tocca e
   si apre, come si stacca il Toughbook dal supporto. */
function apriASchermoPieno(caso) {
  const chiudi = () => {
    fondo.remove();
    document.removeEventListener('keydown', suTasto);
  };
  const suTasto = (e) => { if (e.key === 'Escape') chiudi(); };

  const fondo = el('div.tablet-pieno', {
    role: 'dialog', 'aria-label': 'Cartellino della centrale',
    onclick: (e) => { if (e.target === fondo) chiudi(); },
  }, [
    el('div.tablet-foglio', {}, [
      cartellino(caso),
      el('button.btn.sm', { type: 'button', onclick: chiudi }, ['Chiudi']),
    ]),
  ]);

  document.addEventListener('keydown', suTasto);
  document.body.append(fondo);
}
```

E in `cartellino`, la riga del `return` finale diventa:

```js
  const foglio = el('div.cartellino', {}, [
    intestazione,
    el('div.crt-corpo', {}, [
      riga('Operatore creazione', c.operatore),
      riga('Data creazione', c.data),
      riga('Patologia', c.patologia),
      riga('Luogo', c.luogo),
      riga('Poco collaborativo', c.collaborativo),
      riga('Giudizio di sintesi', c.giudizio, true),
      riga('Note', c.note, true),
      riga('Indirizzo intervento', c.indirizzo, true),
      riga('Coordinate inserite', c.coordinate),
      riga('Categoria', c.categoria),
    ]),
    el('div.crt-sezione', { text: 'SCENARIO' }),
    el('div.crt-corpo', {}, [
      riga('Vede accaduto', c.accaduto, true),
      riga('Numero persone coinvolte', c.persone),
    ]),
  ]);

  return opzioni.cornice ? dentroIlTablet(caso, foglio) : foglio;
```

(La versione `compatto` resta com'è e non prende mai la cornice: è la riga stretta dei riepiloghi.)

Aggiorna il commento in cima al file:

```js
/* =====================================================================
   cartellino.js — il cartellino della centrale, come appare sul tablet
   di bordo. Ricalca il CARTELLINO DI CO118 del Toughbook: intestazione,
   criticità a destra, campi in colonna, riquadro SCENARIO in fondo.

   Con `{ cornice: true }` si mette anche dentro il tablet vero — un
   Panasonic FZ-G1 — che è dove il cartellino si legge sul mezzo.
   ===================================================================== */
```

- [ ] **Step 5: Fallo usare dall'intervento**

In `assets/js/modules/intervento.js`, riga ~574, `cartellino(caso)` diventa:

```js
        cartellino(caso, { cornice: true }),
```

- [ ] **Step 6: Esegui i test**

```bash
node --test tests/*.test.mjs
```

Expected: PASS.

- [ ] **Step 7: Prova nel browser**

```bash
python3 -m http.server 8925
```

Apri `http://localhost:8925/#/intervento/incidente-v3`. **Svuota prima la cache del service worker**, se no misuri il foglio vecchio.

- a larghezza desktop: il Toughpad si vede intero, il cartellino sta dentro il buco e non sborda;
- a 390px: la cornice c'è, sotto compare «Apri il cartellino», e toccandolo il cartellino va a schermo pieno e leggibile. Esc e il tocco fuori lo chiudono.

- [ ] **Step 8: Commit**

```bash
git add assets/js/core/cartellino.js assets/css/modules.css tests/stili.test.mjs assets/js/modules/intervento.js
git commit -m "feat(tablet): il cartellino si legge dentro il Toughpad di bordo"
```

---

## Task 5: il motore a domande trasloca in `modules/scenari.js`

**Files:**
- Rename: `assets/js/modules/simulazioni.js` → `assets/js/modules/scenari.js`
- Modify: `assets/js/main.js`

Si usa `git mv` e non copia-e-incolla: il file porta con sé la sua storia, e il diff del commit mostra che è un trasloco.

- [ ] **Step 1: Sposta**

```bash
git mv assets/js/modules/simulazioni.js assets/js/modules/scenari.js
wc -l assets/js/modules/scenari.js
```

Expected: 913 righe.

- [ ] **Step 2: Togli quello che appartiene alla lobby**

In `assets/js/modules/scenari.js`:

1. cancella l'import di `CASI` (riga ~17: `import { CASI } from '../data/casi.js';`);
2. cancella l'intero blocco `const nuovi = el('div.card', …)` dentro `render()` — è la griglia dei sette interventi in tempo simulato, che da adesso vive nella lobby — e la riga `nuovi,` che lo monta dentro `view`;
3. cancella le chip dell'equipaggio (`let equipaggio = 'msa';`, `const equipaggioChips = …` e il `forEach` che le ascolta) e la riga che le monta: appartengono alla lobby.

Per trovare i confini esatti dei due blocchi:

```bash
grep -n "const nuovi\|const equipaggioChips\|let equipaggio\|equipaggioChips.forEach\|^    nuovi,\|Equipaggio" assets/js/modules/scenari.js
```

Poi verifica che non sia rimasto niente in giro:

```bash
grep -n "CASI\|equipaggio\|nuovi" assets/js/modules/scenari.js
```

Expected: nessun risultato. Se `navigate` non risulta più usato, l'import va tolto — ma al passo 3 torna a servire, quindi conviene controllare alla fine del task.

Aggiorna il commento in cima:

```js
/* =====================================================================
   scenari.js — il banco a domande, quello vecchio a otto passi.

   Ne restano cinque, e calano: convertire uno scenario sul motore a
   tempo significa toglierlo da `data/scenari.js`, quindi questo file è
   destinato a sparire da solo. Per questo si è spostato qui com'era,
   senza migliorarlo: il lavoro che vale è convertire, non rattoppare.

   Struttura: a sinistra la scena e la decisione da prendere, a destra un
   monitor paziente che resta sempre sott'occhio (tracciato, parametri,
   cronometro della valutazione primaria, diario delle azioni).
   ===================================================================== */
```

- [ ] **Step 3: `render` accetta un id, e senza id mostra l'elenco**

Sostituisci la firma `export function render() {` con `function vistaScenario() {`, e in fondo al file — dopo `destroy` — aggiungi l'elenco e la nuova `render`:

```js
/* Senza un id non si parte da soli: si sceglie. È la stessa ragione per
   cui la lobby non mostra l'anteprima del casuale — solo che qui i casi
   sono cinque e si vedono tutti. */
function vistaElenco() {
  return el('div.view', {}, [
    el('div.view-head', {}, [
      el('h2', { text: 'Scenari a domande' }),
      el('p', { text: 'Il banco vecchio, a otto passi con le domande a scelta. Ne restano cinque: spariscono man mano che li portiamo sul motore a tempo.' }),
    ]),
    el('div.pickgrid', {}, SCENARI.map((c) => el('button.pickcard', {
      type: 'button', onclick: () => navigate('scenari', c.id),
    }, [
      el('b', { text: c.titolo }),
      el('span', { text: c.dispatch.testo }),
      el('div.row', { style: { marginTop: '8px' } }, [
        el('span.badge.b-no', { text: c.tipo }),
        el('span.badge.b-no', { text: DIFFICOLTA[c.difficolta].label }),
      ]),
    ]))),
    el('p', { style: { marginTop: 'var(--sp-4)' } }, [
      el('button.btn.sm', { type: 'button', onclick: () => navigate('simulazioni') },
        ['← Torna agli interventi']),
    ]),
  ]);
}

export function render(params) {
  const idCaso = params?.[0];
  return idCaso ? vistaScenario(idCaso) : vistaElenco();
}
```

`navigate` serve di nuovo: se al passo 2 l'avevi tolto, rimettilo.

In `vistaScenario` l'ultima riga era `queueMicrotask(() => nuovoCaso());`. Diventa:

```js
  queueMicrotask(() => nuovoCaso(idCaso));
```

e la firma diventa `function vistaScenario(idCaso) {`. `nuovoCaso` accetta già un `forceId` e ripiega sul sorteggio se l'id non esiste, quindi non va toccata.

- [ ] **Step 4: La rotta**

In `assets/js/main.js`:

```js
defineRoute('simulazioni', () => import('./modules/simulazioni.js'));
defineRoute('scenari', () => import('./modules/scenari.js'));
defineRoute('intervento', () => import('./modules/intervento.js'));
```

Nel callback di `startRouter`, la voce attiva del rail vale anche per la rotta nuova:

```js
    const attiva = (name === 'intervento' || name === 'scenari') ? 'simulazioni' : name;
```

e il titolo della pagina:

```js
    const titolo = MODULI.find((m) => m.key === name)?.label
      || ({ intervento: 'Intervento', scenari: 'Scenari a domande' }[name] || 'Console');
```

Nella ricerca globale, le voci degli scenari puntano allo scenario invece che alla lobby:

```js
  SCENARI.forEach((c) => {
    if (fold(`${c.titolo} ${c.dispatch.testo} ${c.chiave}`).includes(t)) {
      out.push({ group: 'scenario', title: c.titolo, subtitle: c.dispatch.testo, run: () => navigate('scenari', c.id) });
    }
  });
```

**`MODULI` non si tocca**: è l'elenco del rail, e resta a sei voci. `#/scenari` si raggiunge dalla lobby, come `#/intervento`.

- [ ] **Step 5: Un segnaposto per la lobby, per non lasciare la rotta rotta**

`assets/js/modules/simulazioni.js` non esiste più. Creane uno minimo, che il Task 6 riscrive:

```js
/* Segnaposto: la lobby vera arriva col Task 6. */
import { el } from '../core/dom.js';

export function render() {
  return el('div.view', {}, [el('h2', { text: 'Simulazioni' })]);
}
```

- [ ] **Step 6: Prova**

```bash
node --test tests/*.test.mjs
```

Expected: PASS (i test non toccano i moduli con DOM, quindi nessuno cambia).

Nel browser: `#/scenari` mostra i cinque; toccandone uno parte, e la pagina è tutta sua. La voce Simulazioni nel rail resta accesa.

- [ ] **Step 7: Commit**

```bash
git add -A assets/js/modules/scenari.js assets/js/modules/simulazioni.js assets/js/main.js
git commit -m "refactor(scenari): il motore a domande trasloca in una pagina sua"
```

---

## Task 6: la lobby

**Files:**
- Modify: `assets/js/core/store.js`
- Modify: `assets/js/modules/simulazioni.js` (riscrittura)

- [ ] **Step 1: L'assetto si ricorda**

In `assets/js/core/store.js`, dentro `DEFAULTS`:

```js
  audio: { muto: false },      // i toni del monitor
  /* Come esci: equipaggio, filtri del sorteggio, modalità esame. Si
     imposta una volta e resta, perché è la cosa che si cambia di rado. */
  assetto: null,
```

`null` e non un oggetto: la forma buona la decide `core/lobby.js` con `normalizzaAssetto`, e tenerla in due posti vorrebbe dire tenerla allineata in due posti.

- [ ] **Step 2: Scrivi la lobby**

`assets/js/modules/simulazioni.js`, per intero:

```js
/* =====================================================================
   simulazioni.js — la lobby.

   Si sceglie come si esce, non quale chiamata arriva. Il casuale è
   cieco: sotto il dado non c'è anteprima, perché chi vede la chiamata
   prima sceglie il caso che si sente di fare, e il banco serve
   all'opposto. Chi vuole ripetere un caso preciso ha «Scelgo io».

   Qui non c'è nessun motore: la logica sta in `core/lobby.js`, che è
   pura e collaudata. Questo file disegna e basta.
   ===================================================================== */

import { el, mount } from '../core/dom.js';
import { navigate } from '../core/router.js';
import { getState, update } from '../core/store.js';
import { CASI } from '../data/casi.js';
import { SCENARI, DIFFICOLTA } from '../data/scenari.js';
import {
  ASSETTO_INIZIALE, normalizzaAssetto, casiAmmessi, estrai, assettoInIndirizzo,
} from '../core/lobby.js';

let assetto = ASSETTO_INIZIALE;
let modo = 'casuale';        // 'casuale' | 'scelta'
/* Con l'elenco aperto l'assetto si ripiega, se no le schede finiscono
   sotto la piega. «modifica» lo riapre senza far tornare al dado: sono
   due cose diverse e vanno tenute separate. */
let assettoAperto = true;
let n = null;                // i nodi che si ridisegnano

/* Le manopole, in un posto solo: l'elenco genera le chip e il riassunto,
   così le etichette non si scrivono due volte. */
const MANOPOLE = [
  {
    chiave: 'equipaggio', titolo: 'Equipaggio',
    voci: [
      { v: 'msa', l: 'Con infermiere', d: 'Come in Lazio: a bordo c\'è chi mette una vena.' },
      { v: 'msb', l: 'Senza infermiere', d: 'Soli soccorritori: per una vena o un farmaco serve l\'automedica.' },
    ],
  },
  {
    chiave: 'tipo', titolo: 'Tipo',
    voci: [
      { v: 'tutti', l: 'Tutti', d: 'Nessun filtro sul sorteggio.' },
      { v: 'medico', l: 'Medico', d: 'Solo casi medici.' },
      { v: 'trauma', l: 'Trauma', d: 'Solo traumi.' },
    ],
  },
  {
    chiave: 'livello', titolo: 'Livello',
    voci: [
      { v: 0, l: 'Ogni livello', d: 'Nessun filtro sulla difficoltà.' },
      { v: 1, l: 'Base', d: DIFFICOLTA[1].desc },
      { v: 2, l: 'Intermedio', d: DIFFICOLTA[2].desc },
      { v: 3, l: 'Difficile', d: DIFFICOLTA[3].desc },
    ],
  },
];

const etichettaDi = (chiave) => MANOPOLE.find((m) => m.chiave === chiave)
  .voci.find((x) => x.v === assetto[chiave]).l;

function cambia(patch) {
  assetto = normalizzaAssetto({ ...assetto, ...patch });
  update({ assetto });
  aggiorna();
}

/* ============================== l'assetto =========================== */
function bloccoAssetto() {
  const gruppi = MANOPOLE.map((m) => el('div.lob-manopola', {}, [
    el('span.lob-lab', { text: m.titolo }),
    el('div.lob-chips', {}, m.voci.map((x) => el('button.chip', {
      type: 'button', title: x.d,
      'aria-pressed': String(assetto[m.chiave] === x.v),
      onclick: () => cambia({ [m.chiave]: x.v }),
    }, [x.l]))),
  ]));

  const esame = el('button.chip', {
    type: 'button',
    title: 'Nessuno ti corregge mentre lavori: il giudizio lo leggi alla fine, nel debriefing.',
    'aria-pressed': String(assetto.esame),
    onclick: () => cambia({ esame: !assetto.esame }),
  }, ['Modalità esame']);

  return el('section.card.lob-sez', {}, [
    el('p.lbl', { style: { margin: '0 0 10px' }, text: '1 · Assetto' }),
    ...gruppi,
    el('div.lob-manopola', {}, [el('span.lob-lab', { text: 'Come' }), el('div.lob-chips', {}, [esame])]),
  ]);
}

/* Quando l'elenco è aperto l'assetto si ripiega in una riga: se no le
   sette schede finiscono sotto la piega e non si vedono. */
function rigaAssetto() {
  const riassunto = [
    etichettaDi('equipaggio'),
    assetto.tipo === 'tutti' ? 'tutti i tipi' : etichettaDi('tipo').toLowerCase(),
    assetto.livello ? etichettaDi('livello').toLowerCase() : 'ogni livello',
    assetto.esame ? 'modalità esame' : null,
  ].filter(Boolean).join(' · ');

  return el('section.card.tight.lob-riga', {}, [
    el('span', { text: riassunto }),
    el('button.btn.sm', { type: 'button', onclick: () => { assettoAperto = true; aggiorna(); } }, ['modifica']),
  ]);
}

/* ============================== lo scenario ========================= */
function bloccoScenario() {
  const ammessi = casiAmmessi(CASI, assetto);

  const chip = (v, testo) => el('button.chip', {
    type: 'button', 'aria-pressed': String(modo === v),
    onclick: () => { modo = v; assettoAperto = (v === 'casuale'); aggiorna(); },
  }, [testo]);

  const corpo = modo === 'casuale'
    ? el('div.lob-dado', {}, [
      el('span.lob-dado-icona', { text: '🎲', 'aria-hidden': 'true' }),
      ammessi.length
        ? el('p', {}, [
          'Non sai cosa ti aspetta.',
          el('small', {}, [`Estratto fra i ${ammessi.length} che rispettano l'assetto.`]),
        ])
        : el('p.lob-vuoto', {}, [
          'Nessun caso rispetta questo assetto.',
          el('small', { text: 'Allarga il tipo o il livello.' }),
        ]),
    ])
    : el('div.lob-elenco', {}, ammessi.length
      ? ammessi.map((c) => el('button.pickcard', {
        type: 'button', onclick: () => parti(c),
      }, [
        el('b', { text: c.titolo }),
        el('span', { text: c.dispatch.testo }),
        el('div.row', { style: { marginTop: '8px' } }, [
          el('span.badge.b-no', { text: c.tipo }),
          el('span.badge.b-no', { text: DIFFICOLTA[c.difficolta].label }),
        ]),
      ]))
      : [el('p.lob-vuoto', { text: 'Nessun caso rispetta questo assetto. Allarga il tipo o il livello.' })]);

  return el('section.card.lob-sez', {}, [
    el('p.lbl', { style: { margin: '0 0 10px' }, text: '2 · Scenario' }),
    el('div.lob-chips', {}, [chip('casuale', '🎲 Casuale'), chip('scelta', 'Scelgo io')]),
    corpo,
  ]);
}

/* ============================== la partenza ======================== */
function parti(caso) {
  if (!caso) return;
  const coda = assettoInIndirizzo(assetto);
  navigate('intervento', caso.id, coda || null);
}

function bottonePartenza() {
  const ammessi = casiAmmessi(CASI, assetto);
  const spento = modo === 'scelta' || !ammessi.length;
  return el('button.btn.pri.lob-parti', {
    type: 'button',
    disabled: spento || undefined,
    onclick: () => parti(estrai(CASI, assetto)),
  }, [modo === 'scelta' ? 'Scegli uno scenario qui sopra' : 'IN PARTENZA']);
}

/* ============================== il residuo ========================= */
/* Il numero viene da `SCENARI.length`: cala da solo man mano che si
   convertono, e quando arriva a zero la riga sparisce senza che nessuno
   debba ricordarsi di toglierla. */
function rigaScenari() {
  if (!SCENARI.length) return null;
  return el('button.card.tight.lob-vecchi', {
    type: 'button', onclick: () => navigate('scenari'),
  }, [
    el('b', { text: 'Scenari a domande' }),
    el('span', { text: `${SCENARI.length} rimasti — il banco vecchio a otto passi` }),
    el('span.lob-freccia', { text: '›', 'aria-hidden': 'true' }),
  ]);
}

/* =============================== vista ============================= */
function aggiorna() {
  mount(n.corpo, ...[
    assettoAperto ? bloccoAssetto() : rigaAssetto(),
    bloccoScenario(),
    bottonePartenza(),
    rigaScenari(),
  ].filter(Boolean));
}

export function render() {
  assetto = normalizzaAssetto(getState().assetto);
  modo = 'casuale';
  assettoAperto = true;

  const corpo = el('div.lob');
  n = { corpo };

  const vista = el('div.view', {}, [
    el('div.view-head', {}, [
      el('h2', { text: 'Simulazioni' }),
      el('p', { text: 'Un intervento per volta, dalla chiamata al ragguaglio. La chiamata non la scegli: prepari il mezzo e aspetti. Alla fine il debriefing dice dove hai sbagliato e perché.' }),
    ]),
    corpo,
  ]);

  aggiorna();
  return vista;
}

export function destroy() {
  n = null;
}
```

- [ ] **Step 3: Lo stile della lobby**

In fondo a `assets/css/modules.css`:

```css
/* =====================================================================
   LA LOBBY — come si esce, non quale chiamata arriva
   ===================================================================== */
.lob { display: grid; gap: var(--sp-3); max-width: 720px; }
.lob-sez { display: grid; gap: var(--sp-3); }

.lob-manopola { display: grid; gap: 6px; }
.lob-lab {
  font-family: var(--mono); font-size: var(--fs-xs);
  letter-spacing: .08em; text-transform: uppercase; color: var(--ink-3);
}
.lob-chips { display: flex; flex-wrap: wrap; gap: 6px; }

.lob-riga { display: flex; align-items: center; gap: var(--sp-3); flex-wrap: wrap; }
.lob-riga span { color: var(--ink-2); font-size: var(--fs-sm); flex: 1; min-width: 0; }

.lob-dado {
  display: grid; gap: 8px; justify-items: center; text-align: center;
  padding: var(--sp-4); border: 1px dashed var(--line); border-radius: var(--r-md);
  color: var(--ink-3);
}
.lob-dado-icona { font-size: 30px; line-height: 1; }
.lob-dado p { margin: 0; }
.lob-dado small { display: block; margin-top: 4px; }
.lob-vuoto { color: var(--warn); }

.lob-elenco { display: grid; gap: 8px; }

.lob-parti {
  width: 100%; padding: 15px; font-size: 16px;
  letter-spacing: .06em; font-weight: 700;
}
.lob-parti[disabled] { opacity: .45; cursor: not-allowed; }

.lob-vecchi {
  display: flex; align-items: center; gap: var(--sp-2);
  width: 100%; text-align: left; font: inherit; cursor: pointer;
}
.lob-vecchi span { flex: 1; color: var(--ink-3); font-size: var(--fs-sm); }
.lob-freccia { flex: 0 0 auto; color: var(--ink-3); font-size: 18px; }
```

- [ ] **Step 4: Prova**

```bash
node --test tests/*.test.mjs
```

Expected: PASS.

Nel browser, a 390px e a desktop:

- le chip cambiano e restano cambiate **anche ricaricando** (è `localStorage`);
- con Tipo=trauma il dado dice «fra 1»; con trauma + difficile dice che non c'è niente e IN PARTENZA è spento;
- «Scelgo io» ripiega l'assetto in una riga e mostra solo i casi ammessi;
- «modifica» riapre l'assetto;
- IN PARTENZA porta a un intervento, e con equipaggio senza infermiere l'indirizzo finisce per `/msb`;
- la riga in fondo dice «5 rimasti» e porta a `#/scenari`.

- [ ] **Step 5: Commit**

```bash
git add assets/js/modules/simulazioni.js assets/js/core/store.js assets/css/modules.css
git commit -m "feat(lobby): si sceglie come si esce, non quale chiamata arriva"
```

---

## Task 7: l'intervento legge l'assetto

**Files:**
- Modify: `assets/js/modules/intervento.js`

- [ ] **Step 1: L'assetto arriva dall'indirizzo**

In `assets/js/modules/intervento.js`, aggiungi l'import:

```js
import { assettoDaIndirizzo } from '../core/lobby.js';
```

e in `render(params)` sostituisci il blocco che oggi guarda solo `msb`:

```js
export function render(params) {
  const idCaso = params?.[0];
  const caso = CASI_INDICE[idCaso] || CASI[0];
  /* `#/intervento/shock-v3/msb-esame`: le etichette dell'assetto si
     uniscono col trattino, e chi le sa leggere è `core/lobby.js`. Il
     vecchio `/msb` da solo continua a valere. */
  const assetto = assettoDaIndirizzo(params?.[1]);
  const membri = assetto.equipaggio === 'msb'
    ? ['tu', 'autista']
    : ['tu', 'autista', 'infermiere'];
  modalitaEsame = assetto.esame;
```

- [ ] **Step 2: Il chip dell'esame sparisce da qui**

La modalità esame si decide **prima** di partire: accenderla a metà partita, quando hai già letto le correzioni, non è un esame.

In `intervento.js` cancella `esameChip` (riga ~505), il suo `addEventListener` e la riga che lo monta nella barra (riga ~563). Controlla con:

```bash
grep -n "esameChip" assets/js/modules/intervento.js
```

Expected dopo il taglio: nessun risultato.

`modalitaEsame` resta come variabile di modulo — la leggono il diario e la decisione — ma da adesso la scrive solo `render`.

- [ ] **Step 3: Prova**

```bash
node --test tests/*.test.mjs
```

Expected: PASS.

Nel browser, quattro indirizzi:

| indirizzo | atteso |
|---|---|
| `#/intervento/shock-v3` | tre membri, il diario corregge |
| `#/intervento/shock-v3/msb` | due membri, il diario corregge |
| `#/intervento/shock-v3/esame` | tre membri, **nessuna riga di giudizio** nel diario |
| `#/intervento/shock-v3/msb-esame` | due membri, nessuna riga di giudizio |

E dalla lobby con «Modalità esame» accesa: parti e nel diario non compaiono le righe «Non era indicata…», ma nel debriefing sì.

- [ ] **Step 4: Commit**

```bash
git add assets/js/modules/intervento.js
git commit -m "feat(intervento): l'assetto si legge dall'indirizzo, e l'esame si decide prima di partire"
```

---

## Task 8: pubblicare la 1.16.0

**Files:**
- Modify: `assets/js/versione.js`, `sw.js`, `CLAUDE.md`

- [ ] **Step 1: Versione e cache**

`assets/js/versione.js`:

```js
export const VERSIONE = '1.16.0';
```

E in cima a `NOVITA`:

```js
  { v: '1.16.0', t: 'La pagina Simulazioni era due cose in una: sopra le schede degli interventi, sotto uno scenario del banco vecchio già partito da solo, col monitor acceso e un caso estratto senza che nessuno avesse chiesto niente. Adesso è una lobby: scegli con che equipaggio esci, se vuoi la modalità esame, e se restringere il sorteggio a un tipo o a un livello. La chiamata invece non la scegli — come in servizio. Sotto il dado non c\'è anteprima: sai solo fra quanti sta pescando. Chi vuole ripetere un caso preciso ha «Scelgo io». Il banco a domande ha una pagina sua, e la riga in fondo dice quanti ne restano: cala da sola man mano che li convertiamo. E il cartellino della centrale si legge dove si legge sul mezzo, dentro il tablet: sul telefono lo tocchi e si apre a schermo pieno. Cinque casi su sette avevano il cartellino pieno di trattini, e adesso ce l\'hanno tutti.' },
```

`sw.js`:

```js
const CACHE = 'consoletssa-1.16.0';
```

E nel `PRECACHE`, accanto agli altri file:

```js
  './assets/js/core/lobby.js',
  './assets/js/modules/scenari.js',
  './assets/img/toughpad.webp',
```

- [ ] **Step 2: `CLAUDE.md`**

Nell'albero dei file, sotto `core/`:

```
    lobby.js          come si esce, e chi entra nel sorteggio. Pura
```

e sotto `modules/`, accanto agli altri:

```
    scenari.js        il banco a domande, in una pagina sua
    simulazioni.js    la lobby: assetto, sorteggio cieco, partenza
```

Nelle «Trappole già pagate», aggiungi:

```markdown
- **Il casuale della lobby è cieco, e deve restarlo.** Sotto «🎲 Casuale»
  non si mette l'anteprima del caso estratto: chi vede la chiamata prima
  di partire sceglie quella che si sente di fare, ed è l'opposto di quello
  che serve. `core/lobby.js` per questo espone `estrai` e non `anteprima`.
- **`estrai` restituisce `null` quando il filtro non lascia niente**, e non
  ripiega su un caso qualunque: chi ha chiesto trauma difficile e non ce
  n'è deve vederselo dire. Chi la chiama deve reggere il `null`.
- **Tipo e livello non stanno nell'indirizzo**, equipaggio ed esame sì
  (`msb`, `esame`, `msb-esame`). I primi due servono a estrarre e dopo non
  contano; gli altri due cambiano la partita e devono sopravvivere a un
  ricaricamento.
- **La cornice del tablet è un WebP col buco trasparente**, non
  un'immagine con un rettangolo verde da coprire: il cartellino ci sta
  dietro, così i bordi arrotondati e le ombre della scocca gli passano
  sopra. Le quattro percentuali del buco sono misurate sul file e stanno
  nel CSS su `.tablet-schermo`, dove `tests/stili.test.mjs` le può leggere.
```

E togli la voce sulle 913 righe di `simulazioni.js`, che non è più vera.

In «Cosa resta da fare», prima del «prossimo pezzo»:

```markdown
**Fatto in 1.16.0.** La lobby e il tablet di bordo. `#/simulazioni` non fa
più due cose insieme: è una lobby dove si sceglie l'assetto — equipaggio,
esame, e i filtri del sorteggio — e si parte senza sapere cosa arriva. Il
motore a domande sta in `#/scenari`, e la riga che lo richiama porta il
numero di quelli rimasti, quindi sparirà da sola. Il cartellino di CO118 si
legge dentro la cornice del Toughpad, e ce l'hanno tutti e sette i casi, non
due. Specifica e piano restano come storia della decisione:

- `docs/superpowers/specs/2026-08-22-lobby-e-tablet-design.md`
- `docs/superpowers/plans/2026-08-22-lobby-e-tablet.md`
```

- [ ] **Step 3: Ultimo giro**

```bash
node --test tests/*.test.mjs
wc -l assets/js/modules/simulazioni.js assets/js/modules/scenari.js assets/js/core/lobby.js
```

Tutti verdi. `simulazioni.js` sotto le 400, `scenari.js` sotto le 800.

Poi a mano, sul telefono: la lobby intera, un intervento con e uno senza infermiere, la modalità esame, il tablet che si apre, e `#/scenari` con uno dei cinque.

- [ ] **Step 4: Commit e pubblicazione**

```bash
git add assets/js/versione.js sw.js CLAUDE.md docs/superpowers/plans/2026-08-22-lobby-e-tablet.md
git commit -m "feat: 1.16.0 — la lobby, e il cartellino dentro il tablet di bordo"
git push origin HEAD
```

- [ ] **Step 5: Verifica che sia uscita**

```bash
curl -s "https://g3ggy.github.io/consoletssa/assets/js/versione.js?x=$RANDOM" | grep VERSIONE
```

Expected: `export const VERSIONE = '1.16.0';`

Se dice ancora 1.15.1, aspetta il deploy di Pages e ripeti.

---

## Una cosa da dire all'autore, dopo il rilascio

Chi aveva `#/simulazioni` nei preferiti si trova una pagina diversa, e chi
cercava uno scenario a domande dalla ricerca globale adesso finisce in
`#/scenari`. Nessun indirizzo si rompe — `/msb` continua a valere — ma la
pagina è un'altra, e vale la pena dirlo prima che qualcuno pensi che si sia
perso qualcosa.
