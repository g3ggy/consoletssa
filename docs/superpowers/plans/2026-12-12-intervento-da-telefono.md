# Fase 3 del rinnovo: l'intervento da telefono — piano di implementazione

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Far reggere l'intervento su 390 punti: le domande bloccanti in un foglio modale che sale sopra tutto, il monitor ridotto a una striscia incollata in testa che apre il LIFEPAK intero al tocco, il cartellino a bottone sotto i 600 punti; uscire come **2.1.0**.

**Architecture:** Quello che lo schermo del monitor scrive — numeri, trattini, limiti d'allarme, la pressione spezzata in massima e minima — esce da `core/lifepak.js` e va in un modulo puro e collaudato, `core/valori-monitor.js`, così il LIFEPAK e la striscia nuova (`core/striscia-monitor.js`) copiano gli stessi valori e non possono mai dire due numeri diversi. I due fogli — quello bloccante e quello del monitor — stanno in `modules/intervento-fogli.js`: sono `<dialog>` nativi aperti con `showModal()`, con la classe `.foglio` che già tiene ferma la pagina sotto. Il pannello del monitor è uno solo: sta nella colonna di lato dagli 820 in su, e sul telefono si sposta dentro il foglio finché è aperto. Gli stili nuovi in un foglio nuovo, `intervento-fogli.css`.

**Tech Stack:** ES modules nativi, nessun bundler, nessuna dipendenza. Test con `node --test` (logica pura e controlli testuali su CSS e JS). Verifica nel browser con Chrome senza interfaccia pilotato via DevTools Protocol (script nello scratchpad, fuori dal repository).

**Specifica:** `docs/superpowers/specs/2026-12-12-rinnovo-design.md` — decisione 6 («L'intervento da telefono») e «In che ordine», punto 3. Guide di Modern Web Guidance consultate: `dialog` (modale con `showModal()`, niente `role`/`aria-modal` a mano, titolo in `h1`, `closedby` solo come miglioramento perché Safari non lo ha), `prevent-page-scroll-under-modal-dialog` (le due regole che `.foglio` ha già in `app.css`), `animate-to-from-top-layer` (solo l'entrata con `@starting-style`, Newly available e senza bisogno di ripiego; l'uscita resta istantanea perché `overlay` manca in Safari e il ripiego non sta in venti righe).

**Due scostamenti dalla specifica, decisi qui:**

- La specifica chiede `role="dialog"` con `aria-modal`. La guida `dialog` dice il contrario: il `<dialog>` modale nativo li dà già, e aggiungerli è un errore. Si segue la guida.
- «Il tocco sul bordo resta possibile per aprire il foglio» non si fa con un gesto dal bordo: su iPhone il trascinamento dal bordo sinistro è l'«indietro» di Safari, e rubarlo vorrebbe dire uscire dall'intervento per sbaglio. Si apre toccando la striscia, che è larga quanto lo schermo.

---

## Come si lavora qui

```bash
python3 servi.py                     # http://127.0.0.1:8925/ — NON python3 -m http.server
node --test tests/*.test.mjs         # tutta la suite — atteso all'inizio: 471 pass
node --test tests/valori-monitor.test.mjs   # un file solo
```

- **Niente commit.** Si committa solo su richiesta dell'autore. Ogni task finisce con la suite verde, non con un commit.
- **Il numero sale a 2.1.0 nel Task 8**, ma pubblicare (commit e push) lo decide l'autore.
- **Ogni file JS o CSS nuovo va in `sw.js` subito**, nello stesso task che lo crea: `tests/sw.test.mjs` fallisce finché manca. Ogni foglio nuovo va anche in `index.html`.
- Commenti in italiano che spiegano **perché**; nomi in italiano; le scritte sullo schermo sono frasi normali con la maiuscola all'inizio, niente maiuscoletto, niente gergo da sviluppatore.

## Mappa dei file

| File | Cosa | Stato |
|---|---|---|
| `assets/js/core/valori-monitor.js` | cosa scrive lo schermo: trattini, limiti, la pressione spezzata, lo stato del paziente. Puro | nuovo |
| `assets/js/core/striscia-monitor.js` | la striscia del telefono: FC, SpO₂, PA, sul posto da | nuovo |
| `assets/js/modules/intervento-fogli.js` | il foglio bloccante (prima impressione, decisioni) e il foglio del monitor | nuovo |
| `assets/css/intervento-fogli.css` | la striscia e i due fogli | nuovo |
| `assets/js/core/lifepak.js` | i riquadri si scrivono da `leggiMonitor`; `letture()` per la striscia | modificato |
| `assets/js/core/cartellino.js` | `apriCartellino` esportata, `bottoneCartellino` | modificato |
| `assets/js/core/ui.js` | l'avviso finisce dentro il foglio aperto, se c'è | modificato |
| `assets/js/core/dom.js` | `quandoInPagina` | modificato |
| `assets/js/modules/intervento.js` | la striscia, il posto del monitor, i fogli, il bottone del cartellino, il titolo in `h1` | modificato |
| `assets/css/intervento.css` | via `.decisione`; il posto del monitor sparisce sotto gli 820; sotto i 600 il bottone al posto della cornice | modificato |
| `assets/css/bordo.css` | il codice colorato dentro il bottone del cartellino | modificato |
| `index.html`, `sw.js`, `assets/js/versione.js` | il foglio nuovo, la cache, 2.1.0 | modificati |
| `tests/valori-monitor.test.mjs` | — | nuovo |
| `tests/stili.test.mjs` | la striscia, il posto del monitor, il cartellino a bottone, i fogli come dialoghi veri | modificato |
| `CLAUDE.md` | struttura, trappole, stato | modificato |

---

### Task 1: Cosa scrive lo schermo del monitor

Il LIFEPAK e la striscia devono dire la stessa cosa nello stesso momento. Oggi la logica dei riquadri — trattini, limiti, la massima grande e la minima sotto — sta dentro `creaLifepak`, mescolata al DOM e ai suoni, e non si può collaudare. Esce in un modulo puro.

**Files:**
- Create: `assets/js/core/valori-monitor.js`
- Create: `tests/valori-monitor.test.mjs`
- Modify: `sw.js` (una riga in `PRECACHE`)

- [ ] **Step 1: Scrivere il test che fallisce**

`tests/valori-monitor.test.mjs`:

```js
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
```

- [ ] **Step 2: Farlo girare e vederlo fallire**

Run: `node --test tests/valori-monitor.test.mjs`
Expected: FAIL — `Cannot find module '.../assets/js/core/valori-monitor.js'`.

- [ ] **Step 3: Scrivere `assets/js/core/valori-monitor.js`**

```js
/* =====================================================================
   valori-monitor.js — cosa scrive lo schermo del monitor.

   Il LIFEPAK e la striscia in testa all'intervento devono dire la
   stessa cosa nello stesso momento: se la striscia segna 112 e il
   monitor aperto 114, chi guarda pensa che uno dei due sia rotto. Per
   questo i numeri, i trattini, i limiti d'allarme e la pressione
   spezzata in massima e minima si decidono qui, una volta sola, e i due
   schermi li copiano.

   Puro: niente DOM, niente suoni. Collaudato in
   tests/valori-monitor.test.mjs.
   ===================================================================== */

/* I limiti d'allarme di serie, per i tre parametri che il monitor
   misura davvero. Il LIFEPAK vero ha anche CO2 e temperatura, ma qui
   nessuno le misura col monitor: la capnografia non c'è, e la
   temperatura si prende col timpanico e finisce fra le rilevazioni. */
export const LIMITI_MONITOR = Object.freeze({
  hr: Object.freeze([50, 150]),
  spo2: Object.freeze([90, 100]),
  nibp: Object.freeze([90, 160]),
});

/* Quello che il dispositivo scrive finché il cavo non è collegato. */
export const TRATTINI = '- - -';

const noto = (v) => v !== undefined && v !== null && v !== '';

/** Quanto è lungo un valore. «Assente», «non rilevabile», «gasping» non
    stanno nello spazio di un numero a tre cifre: chi li scrive cambia
    corpo invece di sbordare. '0' un numero, '1' una parola, '2' due. */
export function lunghezzaValore(testo) {
  const n = String(testo).length;
  if (n > 12) return '2';
  if (n > 6) return '1';
  return '0';
}

/** Vero se il valore esce dai limiti. Una parola non allarma:
    «non rilevabile» si legge, non si confronta. */
export function fuoriLimiti(chiave, valore) {
  const limiti = LIMITI_MONITOR[chiave];
  const numero = parseFloat(String(valore));
  if (!limiti || Number.isNaN(numero)) return false;
  return numero < limiti[0] || numero > limiti[1];
}

function riquadro(chiave, valore, attivo) {
  const c = noto(valore);
  const testo = c ? String(valore) : TRATTINI;
  return {
    testo,
    lungo: lunghezzaValore(testo),
    spento: !attivo || !c,
    allarmato: c && attivo && fuoriLimiti(chiave, valore),
  };
}

/**
 * I tre riquadri, come li scrive lo schermo.
 * @param {object} valori  { hr, spo2, pa: '128/78', paOra: '2m fa' }
 * @param {object} cavi    { collegato: gli elettrodi, saturimetro: al dito }
 */
export function leggiMonitor(valori = {}, cavi = {}) {
  const { hr, spo2, pa, paOra } = valori;
  const { collegato = false, saturimetro = false } = cavi;
  /* Sul dispositivo la massima è grande e la minima sta sotto, con la
     media fra parentesi: «92/56» su una riga sola non ci sta. */
  const [massima, minima] = noto(pa) ? String(pa).split('/') : [];
  const media = massima && minima
    ? Math.round((Number(massima) + 2 * Number(minima)) / 3)
    : null;
  return Object.freeze({
    hr: Object.freeze(riquadro('hr', hr, collegato)),
    spo2: Object.freeze(riquadro('spo2', spo2, saturimetro)),
    nibp: Object.freeze({
      ...riquadro('nibp', massima, noto(pa)),
      minima: minima || '',
      media,
      extra: minima ? `${minima}${media ? `   (${media})` : ''}` : '',
      ora: paOra || '',
    }),
  });
}

/** Lo stato del paziente come lo dice il piede del monitor. */
export function statoPaziente({ esito, tag = [], coscienza } = {}) {
  if (esito === 'morto') return { testo: 'deceduto', critico: true };
  if (tag.includes('arresto')) return { testo: 'in arresto', critico: true };
  return { testo: `coscienza ${coscienza}`, critico: false };
}
```

- [ ] **Step 4: Metterlo nella cache**

In `sw.js`, dentro `PRECACHE`, dopo `'./assets/js/core/tema.js',` e prima di `'./assets/js/core/ui.js',`:

```js
  './assets/js/core/valori-monitor.js',
```

(L'elenco di `core/` non è in ordine perfetto — `ricerca-codici` sta prima di `ragguaglio` — e non va riordinato qui: basta che la riga ci sia.)

- [ ] **Step 5: Far girare tutto**

Run: `node --test tests/*.test.mjs`
Expected: PASS, 480 test (471 + 9).

---

### Task 2: Il LIFEPAK scrive da `leggiMonitor`

`creaLifepak` smette di decidere da sé cosa scrivere nei riquadri: chiede a `leggiMonitor` e tiene l'ultimo risultato, che la striscia leggerà con `letture()`. Il comportamento resta identico — stessi trattini, stessi limiti, stesso corpo per le parole — e i tre usi (`monitor.js` in Bordo, `scenari.js`, `intervento.js`) non cambiano.

**Files:**
- Modify: `assets/js/core/lifepak.js`

- [ ] **Step 1: L'import**

Dopo la riga `import { getState } from './store.js';` aggiungere:

```js
import { leggiMonitor, LIMITI_MONITOR, TRATTINI } from './valori-monitor.js';
```

- [ ] **Step 2: Via i limiti e i trattini locali**

Sostituire il blocco che va da `/* Tre riquadri, non cinque: il LIFEPAK vero ha anche CO2 e temperatura,` fino a `const trattini = '- - -';` compreso con:

```js
/* I limiti d'allarme, i trattini e il modo di scrivere un valore stanno
   in `valori-monitor.js`: la striscia del telefono li copia da lì, e i
   due schermi non possono dire due numeri diversi. */
```

- [ ] **Step 3: Il riquadro usa le costanti condivise**

In `function riquadro(chiave, etichetta, unita)`:

```js
  const valore = el('span.lp-num', { text: trattini });
```
diventa
```js
  const valore = el('span.lp-num', { text: TRATTINI });
```
e
```js
        el('span', { text: String(LIMITI[chiave]?.[1] ?? '') }),
        el('span', { text: String(LIMITI[chiave]?.[0] ?? '') }),
```
diventa
```js
        el('span', { text: String(LIMITI_MONITOR[chiave]?.[1] ?? '') }),
        el('span', { text: String(LIMITI_MONITOR[chiave]?.[0] ?? '') }),
```

- [ ] **Step 4: L'ultima lettura**

Dopo la riga `let inAllarme = false;` aggiungere:

```js
  /* Quello che lo schermo ha scritto l'ultima volta: la striscia del
     telefono lo legge da qui, scarti compresi. */
  let ultime = leggiMonitor();
```

- [ ] **Step 5: Scrivere i riquadri da `leggiMonitor`**

Sostituire il blocco da `  /* --------------------------- aggiornamento ------------------------ */` fino alla fine di `function scriviRiquadro(...) { ... }` (cioè `fuoriLimiti` e `scriviRiquadro` di adesso) con:

```js
  /* --------------------------- aggiornamento ------------------------ */
  /* Cosa scrivere lo decide `leggiMonitor`; qui lo si mette sullo
     schermo e basta. */
  function scriviRiquadro(r, v, { extra = '', ora = '' } = {}) {
    r.box.dataset.lungo = v.lungo;
    r.valore.textContent = v.testo;
    r.extra.textContent = extra;
    r.ora.textContent = ora;
    r.box.classList.toggle('lp-spento', v.spento);
    r.box.classList.toggle('lp-allarmato', v.allarmato);
  }
```

- [ ] **Step 6: `aggiorna` e `letture`**

Dentro l'oggetto restituito, sostituire il corpo di `aggiorna(d)` dalla riga `      orologio.textContent = d.orologio || formatSeconds(d.t || 0);` fino a `      if (d.ritmo) this.setRitmo(d.ritmo, Number(d.hr) || undefined);` compresa con:

```js
      orologio.textContent = d.orologio || formatSeconds(d.t || 0);
      if (typeof d.spo2 === 'number') spo2Corrente = d.spo2;
      ultime = leggiMonitor(
        { hr: conScarto('hr', d.hr), spo2: conScarto('spo2', d.spo2), pa: d.pa, paOra: d.paOra },
        { collegato, saturimetro: Boolean(plethScope) },
      );
      scriviRiquadro(hr, ultime.hr);
      scriviRiquadro(spo2, ultime.spo2);
      scriviRiquadro(nibp, ultime.nibp, { extra: ultime.nibp.extra, ora: ultime.nibp.ora });
      if (d.ritmo) this.setRitmo(d.ritmo, Number(d.hr) || undefined);
```

Il controllo dell'allarme sonoro subito sotto (`schermo.querySelector('.lp-allarmato')`) **resta com'è**: `scenari.js` accende `lp-allarmato` da fuori sui suoi riquadri toccabili, e il suono deve seguire anche quelli.

Subito dopo la chiusura di `aggiorna(d) { ... },` aggiungere:

```js
    /** Quello che lo schermo ha scritto l'ultima volta (`leggiMonitor`):
        la striscia del telefono copia questi, non i valori del motore. */
    letture() { return ultime; },
```

- [ ] **Step 7: Aggiornare l'intestazione del file**

Nel commento di testa, dopo la riga `   · quando un valore esce dai limiti il riquadro va in allarme.` aggiungere:

```
   Cosa scrivere in ogni riquadro lo decide `valori-monitor.js`, che è
   puro e collaudato; questo file lo disegna, lo fa scorrere e suonare.
```

- [ ] **Step 8: Far girare tutto**

Run: `node --test tests/*.test.mjs`
Expected: PASS, 480. (I test non toccano `lifepak.js`, che usa il DOM: la prova vera è nel browser al Task 7.)

Run: `grep -n "trattini\|LIMITI\b\|fuoriLimiti" assets/js/core/lifepak.js`
Expected: nessuna riga (solo `TRATTINI` e `LIMITI_MONITOR` restano, e il grep con `\b` su `LIMITI` non le prende).

---

### Task 3: La striscia del monitor

Su 390 punti il LIFEPAK con le sette tessere prendeva tutta la prima schermata, e appena scorrevi per leggere il diario i numeri sparivano. La striscia sta sotto la testata con FC, SpO₂, PA, da quanto sei sul posto e la coscienza; toccata apre il LIFEPAK intero (Task 4). Sopra gli 820 punti il pannello intero è già di lato e la striscia non si vede.

**Files:**
- Create: `assets/js/core/striscia-monitor.js`
- Create: `assets/css/intervento-fogli.css`
- Modify: `index.html`, `sw.js`, `tests/stili.test.mjs`

- [ ] **Step 1: Il test che fallisce**

In fondo a `tests/stili.test.mjs`:

```js
test('sul telefono il monitor è una striscia incollata in testa', () => {
  /* Fino alla 2.0.0 sul telefono il LIFEPAK e le sette tessere stavano
     in cima alla colonna: quattrocentosettanta punti prima della scena,
     e appena scorrevi per leggere il diario i numeri sparivano. Sopra gli
     820 il pannello intero sta di lato e la striscia non serve. */
  const testo = css('intervento-fogli.css');
  assert.match(testo, /\.int-striscia\s*\{[^}]*display:\s*none/, 'la striscia deve partire nascosta');
  const telefono = blocchiMedia(testo).filter((b) => /max-width:\s*819px/.test(b.condizione));
  assert.ok(telefono.some((b) => /\.int-striscia\s*\{[^}]*position:\s*sticky/.test(b.corpo)),
    'sotto gli 820 la striscia non resta incollata in testa');
});
```

Run: `node --test tests/stili.test.mjs`
Expected: FAIL — `ENOENT ... intervento-fogli.css`.

- [ ] **Step 2: Scrivere `assets/js/core/striscia-monitor.js`**

```js
/* =====================================================================
   striscia-monitor.js — il monitor ridotto a una riga, per il telefono.

   Su 390 punti il LIFEPAK intero, con le sette tessere sotto, prendeva
   tutta la prima schermata: per leggere il diario lo facevi scorrere
   via, e i numeri non li vedevi più proprio mentre agivi. La striscia
   sta incollata sotto la testata con quello che il monitor misura
   davvero — frequenza, saturazione, pressione — più da quanto sei sul
   posto e com'è la coscienza. Toccata, apre il LIFEPAK intero.

   Scrive quello che il LIFEPAK ha già scritto (`lp.letture()`), scarti
   compresi: i due schermi non devono mai dire due numeri diversi.
   ===================================================================== */

import { el } from './dom.js';
import { icon } from './ui.js';
import { TRATTINI, lunghezzaValore } from './valori-monitor.js';

function cella(chiave, nome) {
  const valore = el('b.str-v', { text: TRATTINI });
  const nota = el('span.str-nota');
  const nodo = el(`span.str-cella.str-${chiave}`, {}, [el('span.str-k', { text: nome }), valore, nota]);
  return { nodo, valore, nota };
}

function scrivi(c, testo, { spento = false, allarmato = false, nota = '', critico = false } = {}) {
  c.valore.textContent = testo;
  c.nodo.dataset.lungo = lunghezzaValore(testo);
  c.nodo.classList.toggle('spento', spento);
  c.nodo.classList.toggle('allarmato', allarmato);
  c.nota.textContent = nota;
  c.nota.classList.toggle('critico', critico);
}

/* Per il lettore di schermo: «trattino trattino trattino» non dice niente. */
const detto = (r, testo) => (r.spento ? 'non rilevata' : testo);

/**
 * @param {object} opzioni  { onApri } — cosa fa il tocco
 */
export function creaStriscia({ onApri }) {
  const celle = {
    hr: cella('hr', 'FC'),
    spo2: cella('spo2', 'SpO₂'),
    nibp: cella('nibp', 'PA'),
  };
  const sulPosto = cella('tempo', 'Sul posto');
  const tasto = el('button.str-tasto', { type: 'button', 'aria-label': 'Apri il monitor', onclick: onApri }, [
    celle.hr.nodo, celle.spo2.nodo, celle.nibp.nodo, sulPosto.nodo,
    el('span.str-apri', {}, [icon('avanti')]),
  ]);

  return {
    nodo: el('div.int-striscia', {}, [tasto]),

    /**
     * @param {object} letture  quello che ha scritto il LIFEPAK
     * @param {object} piede    { tempo: '2:30', stato: { testo, critico } }
     */
    aggiorna(letture, { tempo, stato }) {
      scrivi(celle.hr, letture.hr.testo, letture.hr);
      scrivi(celle.spo2, letture.spo2.testo, letture.spo2);
      /* Qui c'è posto per la minima accanto alla massima: la pressione si
         legge intera, e sotto c'è da quanto è stata misurata — è così che
         una pressione vecchia si riconosce. */
      const pa = letture.nibp;
      const paTesto = pa.minima ? `${pa.testo}/${pa.minima}` : pa.testo;
      scrivi(celle.nibp, paTesto, { spento: pa.spento, allarmato: pa.allarmato, nota: pa.ora });
      scrivi(sulPosto, tempo, { nota: stato.testo, critico: stato.critico });
      tasto.setAttribute('aria-label', [
        `Apri il monitor. Frequenza ${detto(letture.hr, letture.hr.testo)}`,
        `saturazione ${detto(letture.spo2, letture.spo2.testo)}`,
        `pressione ${detto(pa, paTesto)}${pa.ora ? `, misurata ${pa.ora}` : ''}`,
        `${stato.testo}.`,
      ].join(', '));
    },

    /** Un valore appena cambiato lampeggia, come sul LIFEPAK: è così che
        si vede l'effetto dell'ossigeno senza doverlo scrivere. */
    evidenzia(chiave) {
      const c = celle[chiave];
      if (!c) return;
      c.nodo.classList.remove('str-cambiato');
      void c.nodo.offsetWidth; // riavvia l'animazione
      c.nodo.classList.add('str-cambiato');
    },
  };
}
```

- [ ] **Step 3: Scrivere `assets/css/intervento-fogli.css`**

```css
/* =====================================================================
   INTERVENTO-FOGLI — quello che sta sopra l'intervento: la striscia del
   monitor sul telefono, il foglio delle domande che non si possono
   lasciare indietro, il foglio col LIFEPAK intero.
   ===================================================================== */

/* ------------------------- la striscia del monitor ------------------ */
/* È uno schermo, quindi è scura anche di giorno, coi colori delle tracce
   del LIFEPAK (gli stessi esadecimali di lifepak.css). Sopra gli 820
   punti il pannello intero sta nella colonna di lato e la striscia non
   serve. */
.int-striscia { display: none; }

@media (max-width: 819px) {
  /* Incollata sotto la testata, un punto più in alto del suo bordo: ci
     scivola sotto (la testata ha z-index 25) e fra le due non si vede
     scorrere niente. A tutta larghezza: i margini negativi mangiano
     l'imbottitura dell'outlet, se no ai lati passerebbero le righe. */
  .int-striscia {
    display: block;
    position: sticky; top: calc(44px + env(safe-area-inset-top, 0px)); z-index: 20;
    margin: calc(-1 * var(--sp-4)) calc(-1 * max(var(--sp-3), env(safe-area-inset-right, 0px))) var(--sp-4)
      calc(-1 * max(var(--sp-3), env(safe-area-inset-left, 0px)));
    background: #000;
    border-bottom: 1px solid #2A3038;
  }
}

.str-tasto {
  display: grid; width: 100%;
  grid-template-columns: minmax(0, .8fr) minmax(0, .8fr) minmax(0, 1.25fr) minmax(0, 1fr) 14px;
  gap: var(--sp-2); align-items: center;
  padding: 6px max(var(--sp-3), env(safe-area-inset-right, 0px)) 7px max(var(--sp-3), env(safe-area-inset-left, 0px));
  background: none; border: 0; color: #E8EEF2;
  font: inherit; text-align: left; cursor: pointer;
}
.str-tasto:focus-visible { outline: 2px solid #41A9F0; outline-offset: -2px; }

.str-cella { display: grid; gap: 1px; min-width: 0; padding: 2px 4px; border-radius: 4px; line-height: 1.1; }
.str-k { font-size: 11px; font-weight: 600; color: #9AA7B2; }
.str-v {
  font-size: 21px; font-weight: 600; font-variant-numeric: tabular-nums;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.str-cella[data-lungo="1"] .str-v { font-size: 15px; }
.str-cella[data-lungo="2"] .str-v { font-size: 12px; white-space: normal; }
.str-nota {
  min-height: 13px; font-size: 11px; color: #8B97A2;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.str-nota.critico { color: #FF6B76; font-weight: 650; }

.str-hr .str-v { color: #3BD44A; }
.str-spo2 .str-v { color: #41A9F0; }
.str-nibp .str-v { color: #FFFFFF; }
.str-tempo .str-v { color: #F2C744; }
/* senza cavo, grigio come sul dispositivo */
.str-cella.spento .str-v { color: #5A6771; }
.str-cella.allarmato { background: rgba(217, 48, 37, .32); }

.str-cambiato { animation: strCambio 1.1s var(--ease); }
@keyframes strCambio {
  0% { background: rgba(255, 255, 255, .28); }
  100% { background: transparent; }
}

/* la freccia dice che si apre */
.str-apri { display: grid; place-items: center; color: #9AA7B2; }
.str-apri svg { width: 14px; height: 14px; stroke-width: 2; transform: rotate(90deg); }
```

- [ ] **Step 4: Collegarlo alla pagina e alla cache**

In `index.html`, dopo `<link rel="stylesheet" href="./assets/css/intervento.css">`:

```html
<link rel="stylesheet" href="./assets/css/intervento-fogli.css">
```

In `sw.js`, in `PRECACHE`, dopo `'./assets/css/intervento.css',`:

```js
  './assets/css/intervento-fogli.css',
```

e dopo `'./assets/js/core/squadra.js',`:

```js
  './assets/js/core/striscia-monitor.js',
```

- [ ] **Step 5: Far girare tutto**

Run: `node --test tests/*.test.mjs`
Expected: PASS, 481.

---

### Task 4: I due fogli

Il foglio bloccante porta la prima impressione e le decisioni; il foglio del monitor apre il LIFEPAK intero sul telefono. Tutti e due sono `<dialog>` aperti con `showModal()` (guida `dialog`), con la classe `.foglio` che in `app.css` ha già le due regole che tengono ferma la pagina sotto (guida `prevent-page-scroll-under-modal-dialog`).

Il foglio bloccante non si chiude finché non hai risposto: `closedby="none"` dove c'è, il `cancel` intercettato dove manca (Safari), e se il browser lo chiude lo stesso — il gesto indietro di Android, un secondo Esc — si riapre. Fuori dall'esame, dopo la scelta la spiegazione resta finché non tocchi «Continua»: il timer di un secondo e mezzo di prima la chiudeva mentre la leggevi.

**Files:**
- Create: `assets/js/modules/intervento-fogli.js`
- Modify: `assets/css/intervento-fogli.css`, `sw.js`, `tests/stili.test.mjs`

- [ ] **Step 1: Il test che fallisce**

In fondo a `tests/stili.test.mjs`:

```js
test('i fogli dell\'intervento sono dialoghi veri, che tengono ferma la pagina', () => {
  /* Le domande bloccanti stavano nel flusso della pagina con
     role="alertdialog": chi aveva scorso altrove non le vedeva, e intanto
     ogni gesto veniva rifiutato con «Prima rispondi». Un <dialog> aperto
     con showModal() sale sopra tutto e rende inerte il resto; la classe
     .foglio porta le due regole che tengono ferma la pagina sotto (le
     controlla il test del foglio delle impostazioni). Ruoli e aria-modal
     scritti a mano sono un errore con il dialog nativo (guida dialog). */
  const js = readFileSync(new URL('../assets/js/modules/intervento-fogli.js', import.meta.url), 'utf8');
  assert.match(js, /el\('dialog\.foglio\.int-foglio'/, 'il foglio bloccante non è un <dialog class="foglio">');
  assert.match(js, /el\('dialog\.foglio\.mon-foglio'/, 'il foglio del monitor non è un <dialog class="foglio">');
  assert.match(js, /\.showModal\(\)/, 'i fogli non si aprono come modali');
  assert.doesNotMatch(js, /role:\s*'(alert)?dialog'|aria-modal/, 'ruoli scritti a mano su un dialog nativo');
});
```

Run: `node --test tests/stili.test.mjs`
Expected: FAIL — `ENOENT ... intervento-fogli.js`.

- [ ] **Step 2: Scrivere `assets/js/modules/intervento-fogli.js`**

```js
/* =====================================================================
   intervento-fogli.js — i fogli che salgono sopra l'intervento.

   Il foglio BLOCCANTE porta le domande che non si possono lasciare
   indietro: la prima impressione, prima di toccare il paziente, e le
   decisioni che il caso impone mentre succede qualcosa («si vuole
   alzare»). Fino alla 2.0.0 stavano nel flusso della pagina: chi aveva
   scorso altrove non le vedeva, e intanto ogni gesto veniva rifiutato
   con «Prima rispondi». Adesso sono un <dialog> modale (guida dialog):
   sale sopra tutto, il resto diventa inerte, e non si chiude finché non
   hai risposto.

   Il foglio del MONITOR, sul telefono, apre il LIFEPAK intero sopra la
   striscia. Il pannello è uno solo: si sposta qui dentro finché il
   foglio è aperto e torna al suo posto quando si chiude, così i
   tracciati non si disegnano due volte.
   ===================================================================== */

import { el, mount } from '../core/dom.js';
import { apriCartellino } from '../core/cartellino.js';
import { nomeClasse } from '../data/classi-patologia.js';

/* Il titolo prende il fuoco all'apertura: chi usa il lettore di schermo
   sente la domanda prima delle risposte, e un Invio di troppo non
   sceglie la prima opzione per sbaglio. */
function titolo(testo) {
  return el('h1', { id: 'int-foglio-titolo', tabindex: '-1', autofocus: true, text: testo });
}

/* ============================ IL BLOCCANTE ========================== */
/**
 * `mostra` si chiama a ogni aggiornamento della vista: finché la domanda
 * è la stessa il contenuto non si ridisegna, se no si perderebbe la
 * risposta appena data con la sua spiegazione.
 */
export function creaFoglioBloccante() {
  const dialogo = el('dialog.foglio.int-foglio', {
    'aria-labelledby': 'int-foglio-titolo', closedby: 'none',
  });
  let corrente = null;    // la domanda mostrata adesso
  let seChiuso = null;    // cosa vale come risposta se il foglio si chiude da sé

  /* Esc non chiude: è una domanda a cui si risponde. Dove `closedby`
     manca (Safari) ci pensa il `cancel`. E se il browser lo chiude lo
     stesso — il gesto indietro di Android, un secondo Esc — si riapre;
     a risposta già data, invece, chiuderlo vale come «Continua». */
  dialogo.addEventListener('cancel', (e) => e.preventDefault());
  dialogo.addEventListener('close', () => {
    if (corrente === null) return;
    if (seChiuso) { const fn = seChiuso; seChiuso = null; fn(); return; }
    /* setTimeout e non requestAnimationFrame: Chrome congela il secondo
       nelle schede in secondo piano (trappola in CLAUDE.md). */
    setTimeout(() => {
      if (corrente !== null && dialogo.isConnected && !dialogo.open) dialogo.showModal();
    }, 0);
  });

  return {
    nodo: dialogo,

    mostra(chiave, costruisci) {
      if (!dialogo.isConnected) return;
      if (chiave !== corrente) {
        seChiuso = null;
        mount(dialogo, ...costruisci());
        corrente = chiave;
        /* già aperto su un'altra domanda: l'autofocus non riscatta */
        if (dialogo.open) dialogo.querySelector('[autofocus]')?.focus();
      }
      if (!dialogo.open) dialogo.showModal();
    },

    /** La risposta è data: se il foglio si chiude da qui in poi, vale `fn`. */
    quandoChiuso(fn) { seChiuso = fn; },

    chiudi() {
      corrente = null;
      seChiuso = null;
      if (dialogo.open) dialogo.close();
    },
  };
}

/**
 * La prima impressione, dopo il colpo d'occhio e prima di toccarlo. Il
 * foglio copre la pagina, quindi porta con sé quello che hai visto: la
 * scena, il colpo d'occhio, e il cartellino a un tocco.
 */
export function contenutoImpressione({ caso, opzioni, onScelta }) {
  return [
    el('p.step-num', { text: 'Prima di toccarlo' }),
    titolo('Cosa pensi che sia?'),
    el('div.int-foglio-visto', {}, [
      el('p', {}, [el('b', { text: 'La scena. ' }), caso.scena.testo]),
      el('p', {}, [el('b', { text: 'Colpo d\'occhio. ' }), caso.colpoOcchio.testo]),
    ]),
    el('p.int-foglio-nota', {}, [
      'Si cambia quando vuoi, mentre raccogli. ',
      el('button.int-foglio-link', { type: 'button', onclick: () => apriCartellino(caso) },
        ['Rileggi il cartellino']),
    ]),
    el('div.opts', {}, opzioni.map((codice) => el('button.opt', {
      type: 'button', onclick: () => onScelta(codice),
    }, [nomeClasse(codice)]))),
  ];
}

/**
 * Una decisione mentre succede qualcosa. Fuori dall'esame la scelta si
 * corregge subito, opzione per opzione, e si va avanti con «Continua»
 * quando hai letto.
 */
export function contenutoDecisione({ decisione: d, esame, onRisposta, quandoChiuso }) {
  let scelta = null;
  let inviata = false;
  const invia = () => {
    if (inviata) return;
    inviata = true;
    onRisposta(scelta);
  };
  const avanti = el('div.foglio-azioni.int-foglio-avanti', { hidden: true }, [
    el('button.btn.pri', { type: 'button', onclick: invia }, ['Continua']),
  ]);
  const nodi = d.opzioni.map((o, idx) => el('button.opt', {
    type: 'button', 'data-key': String.fromCharCode(65 + idx), onclick: () => scegli(idx),
  }, [o.t]));

  function scegli(idx) {
    if (scelta !== null) return;
    scelta = idx;
    quandoChiuso(invia);
    /* All'esame nessuno ti corregge mentre lavori: la scelta si segna e
       si va avanti da soli. */
    if (esame) {
      nodi[idx].classList.add('chosen');
      setTimeout(invia, 200);
      return;
    }
    nodi.forEach((x, j) => {
      x.classList.add(d.opzioni[j].ok ? 'good' : 'bad');
      if (d.opzioni[j].w) x.append(el('span.why', { text: d.opzioni[j].w }));
    });
    avanti.hidden = false;
  }

  return [
    el('p.step-num', { text: 'Succede adesso' }),
    titolo(d.domanda),
    el('div.opts', {}, nodi),
    avanti,
  ];
}

/* ============================= IL MONITOR =========================== */
/**
 * Il LIFEPAK intero a schermo pieno, sul telefono.
 * @param {object} opzioni  { pannello, posto } — il pannello del monitor,
 *   e il contenitore dove sta quando il foglio è chiuso
 */
export function creaFoglioMonitor({ pannello, posto }) {
  const corpo = el('div.mon-foglio-corpo');
  const dialogo = el('dialog.foglio.mon-foglio', { 'aria-labelledby': 'mon-foglio-titolo' }, [
    el('div.mon-foglio-testa', {}, [
      el('h1', { id: 'mon-foglio-titolo', text: 'Monitor e rilevazioni' }),
      el('button.btn', { type: 'button', onclick: () => dialogo.close() }, ['Chiudi']),
    ]),
    corpo,
  ]);
  /* Chiuso in qualunque modo — Chiudi, Esc, il gesto indietro — il
     pannello torna nella colonna di lato, dove lo vuole il tablet. */
  dialogo.addEventListener('close', () => posto.append(pannello));

  return {
    nodo: dialogo,
    apri() {
      if (dialogo.open || !dialogo.isConnected) return;
      corpo.append(pannello);
      dialogo.showModal();
    },
    chiudi() { if (dialogo.open) dialogo.close(); },
  };
}
```

- [ ] **Step 3: Gli stili dei due fogli**

In fondo a `assets/css/intervento-fogli.css`:

```css
/* --------------------------- il foglio bloccante -------------------- */
/* `.foglio` (app.css) dà la carta, il bordo e le due regole che tengono
   ferma la pagina sotto. Qui la misura e il contenuto. Niente
   imbottitura in fondo al dialogo: la fa il `::after`, così «Continua»,
   incollato in fondo, copre davvero quello che gli scorre sotto. */
.int-foglio { width: min(36rem, calc(100% - 24px)); padding-bottom: 0; }
.int-foglio::after { content: ''; display: block; height: calc(var(--sp-5) + env(safe-area-inset-bottom, 0px)); }
.int-foglio .step-num { margin: 0; }
.int-foglio h1 { font-size: var(--fs-lg); line-height: 1.25; margin: 2px 0 var(--sp-3); }
/* il titolo prende il fuoco per essere letto, non per essere toccato */
.int-foglio h1:focus { outline: none; }

.int-foglio-visto {
  display: grid; gap: var(--sp-2); margin: 0 0 var(--sp-3); padding: var(--sp-3);
  background: var(--surface-2); border: 1px solid var(--line); border-radius: var(--r-md);
}
.int-foglio-visto p { margin: 0; font-size: var(--fs-sm); line-height: 1.5; color: var(--ink-2); }
.int-foglio-visto b { color: var(--ink); font-weight: 650; }
.int-foglio-nota { margin: 0 0 var(--sp-3); font-size: var(--fs-sm); color: var(--ink-3); }
.int-foglio-link {
  padding: 0; border: 0; background: none; cursor: pointer;
  font: inherit; color: var(--blue); text-decoration: underline; text-underline-offset: 2px;
}

/* «Continua» resta in vista in fondo al foglio anche quando le
   spiegazioni lo allungano oltre lo schermo. */
.int-foglio-avanti {
  position: sticky; bottom: 0;
  margin-top: var(--sp-3); padding: var(--sp-3) 0 0;
  background: var(--surface);
}

@media (max-width: 819px) {
  /* Sul telefono sale dal basso, a tutta larghezza: è dove arriva il
     pollice, e sopra si vede ancora la striscia del monitor. */
  .int-foglio:modal {
    width: 100%; max-width: 100%;
    margin: auto 0 0;
    max-height: 86dvh;
    border-width: 1px 0 0;
    border-radius: var(--r-lg) var(--r-lg) 0 0;
    padding-left: max(var(--sp-4), env(safe-area-inset-left, 0px));
    padding-right: max(var(--sp-4), env(safe-area-inset-right, 0px));
  }
}

/* ------------------------- il foglio del monitor -------------------- */
/* A schermo pieno: il LIFEPAK con tutte e due le tracce e le sette
   tessere, come nella colonna di lato del tablet. */
.mon-foglio:modal {
  width: 100%; max-width: 100%;
  height: 100dvh; max-height: 100dvh;
  margin: 0; padding: 0;
  border: 0; border-radius: 0;
  background: var(--bg);
}
.mon-foglio-testa {
  position: sticky; top: 0; z-index: 1;
  display: flex; align-items: center; gap: var(--sp-3);
  padding: calc(var(--sp-2) + env(safe-area-inset-top, 0px)) max(var(--sp-3), env(safe-area-inset-right, 0px))
    var(--sp-2) max(var(--sp-3), env(safe-area-inset-left, 0px));
  background: var(--bg); border-bottom: 1px solid var(--line);
}
.mon-foglio-testa h1 { flex: 1; margin: 0; font-size: var(--fs-md); }
.mon-foglio-corpo {
  padding: var(--sp-3) max(var(--sp-3), env(safe-area-inset-right, 0px))
    calc(var(--sp-5) + env(safe-area-inset-bottom, 0px)) max(var(--sp-3), env(safe-area-inset-left, 0px));
}
/* Qui c'è lo spazio per tutte e due le tracce, che sul telefono
   lifepak.css riduce a una. Altezze in pixel, mai in percentuale: è la
   trappola del canvas che su Safari cresce senza fine. */
.mon-foglio .lp-canali { grid-template-rows: auto auto; }
.mon-foglio .lp-pleth { display: block; }
.mon-foglio .lp-onda { height: 92px; }
.mon-foglio .rilevazioni .vit .ref { font-size: 11px; }

/* --------------------------- entrare in scena ----------------------- */
/* Solo l'entrata (guida animate-to-from-top-layer): l'uscita animata
   chiede `overlay`, che Safari non ha, e il ripiego non sta in venti
   righe. Chi ha chiesto meno movimento lo vede comparire e basta. */
@media (prefers-reduced-motion: no-preference) {
  .int-foglio[open], .mon-foglio[open] { transition: transform .24s var(--ease); }
  @starting-style {
    .int-foglio[open], .mon-foglio[open] { transform: translateY(32px); }
  }
}
@media (max-width: 819px) and (prefers-reduced-motion: no-preference) {
  @starting-style {
    .int-foglio[open], .mon-foglio[open] { transform: translateY(100%); }
  }
}
```

- [ ] **Step 4: Nella cache**

In `sw.js`, in `PRECACHE`, dopo `'./assets/js/modules/intervento.js',` (o, se l'elenco dei moduli non la porta in quella forma, accanto alla riga di `intervento-palette.js`):

```js
  './assets/js/modules/intervento-fogli.js',
```

- [ ] **Step 5: Far girare tutto**

Run: `node --test tests/*.test.mjs`
Expected: PASS, 482. `intervento-fogli.js` importa `apriCartellino`, che `cartellino.js` esporta solo dal Task 5: i test leggono il modulo come testo e non se ne accorgono, e nessuna pagina lo carica fino al Task 6.

---

### Task 5: Tre attrezzi piccoli

Il bottone del cartellino per il telefono; l'avviso «Non ora» che finisce dentro il foglio aperto invece che sotto il suo velo; e un modo di aspettare che la vista sia davvero nella pagina prima di aprirci sopra un foglio.

**Files:**
- Modify: `assets/js/core/cartellino.js`, `assets/js/core/ui.js`, `assets/js/core/dom.js`, `assets/css/bordo.css`

- [ ] **Step 1: `apriCartellino` esportata**

In `assets/js/core/cartellino.js`:

```js
function apriASchermoPieno(caso) {
```
diventa
```js
export function apriCartellino(caso) {
```
e dentro `dentroIlTablet`:
```js
    onclick: () => apriASchermoPieno(caso),
```
diventa
```js
    onclick: () => apriCartellino(caso),
```

- [ ] **Step 2: Il bottone**

In `assets/js/core/cartellino.js`, prima di `/** Solo la fascia colorata del codice, per intestazioni e riepiloghi. */`:

```js
/** Il cartellino come bottone, per dove la cornice non ci sta: sotto i
    600 punti, in testa all'intervento. Porta il giudizio di sintesi
    colorato, che è la prima cosa che si legge. */
export function bottoneCartellino(caso) {
  const c = cartellinoDi(caso);
  return el('button.btn.sm.crt-bottone', { type: 'button', onclick: () => apriCartellino(caso) }, [
    el(`span.crt-pieno.crt-${c.criticita}`, { text: c.sintesi }),
    'Cartellino',
  ]);
}
```

e nel commento di testa, dopo la riga `   tagliato in un buco di trecento punti sembra rotto, non piccolo.`:

```
   Nell'intervento, sotto i 600 punti, la cornice non c'è proprio: c'è
   `bottoneCartellino` in testa alla pagina.
```

In `assets/css/bordo.css`, dopo la riga `.crt-badge { font-weight: 700; }`:

```css
/* il codice dentro il bottone del cartellino, nell'intervento sul telefono */
.crt-bottone .crt-pieno { padding: 1px 6px; border-radius: 3px; font-size: var(--fs-xs); }
```

- [ ] **Step 3: L'avviso dentro il foglio aperto**

In `assets/js/core/ui.js`, dentro `export function toast(...)`, subito dopo il blocco `if (!toastHost) { ... }`:

```js
  /* Sotto un <dialog> modale la pagina è inerte e velata: un avviso
     scritto lì non lo vede nessuno. Il contenitore va dentro il foglio
     aperto, e torna nella pagina quando non ce n'è. */
  const sopra = [...document.querySelectorAll('dialog:modal')].pop() || document.body;
  if (toastHost.parentNode !== sopra) sopra.append(toastHost);
```

- [ ] **Step 4: `quandoInPagina`**

In `assets/js/core/dom.js`, dopo la funzione `mount`:

```js
/** Chiama `fn` appena `nodo` è nella pagina. Il router monta la vista
    dopo `render`, e con la View Transition anche un fotogramma più
    tardi: un <dialog> aperto prima non si può aprire (`showModal` vuole
    un elemento nel documento). setTimeout e non requestAnimationFrame,
    che Chrome congela nelle schede in secondo piano. */
export function quandoInPagina(nodo, fn, tentativi = 50) {
  if (nodo.isConnected) { fn(); return; }
  if (tentativi > 0) setTimeout(() => quandoInPagina(nodo, fn, tentativi - 1), 60);
}
```

- [ ] **Step 5: Far girare tutto**

Run: `node --test tests/*.test.mjs`
Expected: PASS, 482.

Run: `grep -rn "apriASchermoPieno" assets/js`
Expected: nessuna riga.

---

### Task 6: L'intervento li usa

**Files:**
- Modify: `assets/js/modules/intervento.js`, `assets/css/intervento.css`, `tests/stili.test.mjs`

- [ ] **Step 1: I test che falliscono**

In fondo a `tests/stili.test.mjs`:

```js
test('sul telefono il pannello del monitor lascia il posto alla striscia', () => {
  /* Il pannello è uno solo: dagli 820 in su sta di lato, sotto si
     sposta nel foglio quando tocchi la striscia. Se restasse anche nella
     colonna, sul telefono tornerebbero i quattrocentosettanta punti di
     monitor in cima alla pagina. */
  const testo = css('intervento.css');
  const stretti = blocchiMedia(testo).filter((b) => /max-width:\s*819px/.test(b.condizione));
  assert.ok(stretti.some((b) => /\.int-monitor\s*\{[^}]*display:\s*none/.test(b.corpo)),
    'sotto gli 820 il pannello del monitor resta anche nella colonna');
});

test('sotto i 600 il cartellino è un bottone in testa all\'intervento', () => {
  /* La cornice del Toughpad è quadrata: su 390 punti sono trecentotrenta
     punti di altezza per mostrare un bottone. Sotto i 600 resta solo il
     bottone, in testa alla pagina accanto al codice; sopra, la cornice. */
  const testo = css('intervento.css');
  assert.match(testo, /\.int-cartellino\s*\{[^}]*display:\s*none/, 'il bottone deve partire nascosto');
  const stretti = blocchiMedia(testo).filter((b) => /max-width:\s*599px/.test(b.condizione));
  assert.ok(stretti.some((b) => /\.int-cartellino\s*\{[^}]*display:\s*inline-flex/.test(b.corpo)),
    'sotto i 600 il bottone del cartellino non compare');
  assert.ok(stretti.some((b) => /\.tablet-box\s*\{[^}]*display:\s*none/.test(b.corpo)),
    'sotto i 600 la cornice del tablet resta nella scena');
});
```

Run: `node --test tests/stili.test.mjs`
Expected: FAIL su questi due.

- [ ] **Step 2: Gli import di `intervento.js`**

```js
import { el, mount, $, formatSeconds, clamp } from '../core/dom.js';
```
diventa
```js
import { el, mount, formatSeconds, clamp, quandoInPagina } from '../core/dom.js';
```

```js
import { cartellino, badgeCriticita } from '../core/cartellino.js';
```
diventa
```js
import { cartellino, badgeCriticita, bottoneCartellino } from '../core/cartellino.js';
import { statoPaziente } from '../core/valori-monitor.js';
import { creaStriscia } from '../core/striscia-monitor.js';
import {
  creaFoglioBloccante, creaFoglioMonitor, contenutoImpressione, contenutoDecisione,
} from './intervento-fogli.js';
```

(`$` resta: serve ancora per `.palette-chiudi`.)

- [ ] **Step 3: Il piede del pannello tiene il suo riferimento**

In `costruisciMonitor()`:

```js
  const cronometro = el('b', { text: '0s' });
```
diventa
```js
  const cronometro = el('b', { text: '0s' });
  const statoBox = el('span');
```
e
```js
      el('span', { id: 'int-stato-paziente' }),
```
diventa
```js
      statoBox,
```
e
```js
  return { pannello, lp, griglia, cronometro, precedenti: {}, letturaVista: {} };
```
diventa
```js
  return { pannello, lp, griglia, cronometro, statoBox, precedenti: {}, letturaVista: {} };
```

- [ ] **Step 4: `aggiornaMonitor` scrive anche la striscia**

In `aggiornaMonitor()`, subito dopo la chiusura di `lp.aggiorna({ ... });`:

```js
  /* La striscia del telefono copia quello che il LIFEPAK ha appena
     scritto, scarti compresi: i due non devono mai dire numeri diversi. */
  const stato = statoPaziente(s);
  n.striscia.aggiorna(lp.letture(), { tempo: formatSeconds(sim.t), stato });
```

Nel ciclo del lampeggio:

```js
    if (ora !== undefined && prima !== undefined && ora !== prima) {
      lp.evidenzia(k === 'fc' ? 'hr' : (k === 'pa' ? 'nibp' : k));
    }
```
diventa
```js
    if (ora !== undefined && prima !== undefined && ora !== prima) {
      const chiave = k === 'fc' ? 'hr' : (k === 'pa' ? 'nibp' : k);
      lp.evidenzia(chiave);
      n.striscia.evidenzia(chiave);
    }
```

E in fondo alla funzione il blocco

```js
  const box = $('#int-stato-paziente', n.mon.pannello);
  if (box) {
    const testo = s.esito === 'morto' ? 'deceduto'
      : s.tag.includes('arresto') ? 'in arresto'
        : `coscienza ${s.coscienza}`;
    box.textContent = testo;
    box.style.color = s.esito === 'morto' || s.tag.includes('arresto') ? 'var(--cri)' : 'var(--ink-3)';
  }
```
diventa
```js
  n.mon.statoBox.textContent = stato.testo;
  n.mon.statoBox.style.color = stato.critico ? 'var(--cri)' : 'var(--ink-3)';
```

- [ ] **Step 5: Via la prima impressione e la decisione nella pagina**

Cancellare per intero le funzioni `aggiornaPrimaImpressione()` (dal commento `/* La prima impressione, una volta sola dopo il colpo d'occhio.` alla sua graffa di chiusura) e `aggiornaDecisione()` (dal titolo `/* ============================= DECISIONE ============================ */` alla sua graffa di chiusura), e al loro posto scrivere:

```js
/* ============================ FOGLI BLOCCANTI ======================== */
/* Le domande che il motore aspetta prima di accettare un altro gesto.
   Prima una decisione, se c'è: nasce da qualcosa che sta succedendo.
   Poi la prima impressione, che il caso chiede una volta sola dopo il
   colpo d'occhio: non tutte e diciassette le classi, le quattro o cinque
   plausibili più «non lo so», che davanti a certi pazienti è la sola
   risposta onesta. */
function aggiornaBloccanti() {
  const d = sim.decisionePendente;
  if (d) {
    // la palette si toglie di mezzo: deve vedersi quello che succede
    if (paletteAperta) n.chiudiPalette?.();
    n.bloccante.mostra(d, () => contenutoDecisione({
      decisione: d,
      esame: modalitaEsame,
      onRisposta: (idx) => { sim.rispondiDecisione(idx); aggiornaTutto(); },
      quandoChiuso: n.bloccante.quandoChiuso,
    }));
    return;
  }
  const p = sim.primaImpressione;
  if (p) {
    n.bloccante.mostra(p, () => contenutoImpressione({
      caso: sim.caso,
      opzioni: p.opzioni,
      onScelta: (codice) => { sim.dichiaraSospetto(codice); aggiornaTutto(); },
    }));
    return;
  }
  n.bloccante.chiudi();
}

function chiudiFogli() {
  n?.bloccante?.chiudi();
  n?.monitorFoglio?.chiudi();
}
```

- [ ] **Step 6: `aggiornaTutto`**

```js
  aggiornaPrimaImpressione();
  aggiornaDecisione();
```
diventa
```js
  aggiornaBloccanti();
```
e
```js
  if (sim.stato.esito === 'morto') disegnaDebriefing(sim, n);
```
diventa
```js
  if (sim.stato.esito === 'morto') { chiudiFogli(); disegnaDebriefing(sim, n); }
```

- [ ] **Step 7: `render` — i nodi nuovi**

In `render(params)`:

Sostituire

```js
  const decisione = el('div.decisione.step', { hidden: true, role: 'alertdialog', 'aria-live': 'assertive' });
  /* Riusa le classi della decisione: stesso peso visivo, e nessuno stile
     nuovo da scrivere. */
  const impressione = el('div.impressione.decisione.step', {
    hidden: true, role: 'alertdialog', 'aria-live': 'assertive',
  });
```
con
```js
  /* Il pannello del monitor è uno solo. Dagli 820 punti in su sta qui,
     nella colonna di lato; sul telefono questo posto sparisce, in testa
     c'è la striscia, e toccandola il pannello si sposta nel foglio. */
  const postoMonitor = el('div.int-monitor', {}, [mon.pannello]);
  const monitorFoglio = creaFoglioMonitor({ pannello: mon.pannello, posto: postoMonitor });
  const striscia = creaStriscia({ onApri: () => monitorFoglio.apri() });
  const bloccante = creaFoglioBloccante();
  /* Sotto i 600 punti la cornice del Toughpad non c'è: il cartellino è
     questo bottone, accanto al codice. */
  const bottoneCrt = bottoneCartellino(caso);
  bottoneCrt.classList.add('int-cartellino');
```

Nella costruzione di `vista`, il blocco `el('div.int-top', {}, [ ... ])` diventa:

```js
    striscia.nodo,

    el('div.int-top', {}, [
      el('div', {}, [
        el('p.step-num', { style: { margin: '0' }, text: TIPO_CASO[caso.tipo] || caso.tipo }),
        el('h1', { text: caso.titolo }),
      ]),
      badgeCriticita(caso),
      bottoneCrt,
      el('span.spacer'),
      consegna,
    ]),
```

Dentro `el('div.int-scena', {}, [ ... ])` togliere le due righe

```js
        impressione,
        decisione,
```

Dentro `el('div.int-lato', {}, [ ... ])`:

```js
        mon.pannello,
```
diventa
```js
        postoMonitor,
```

E in fondo alla `vista`, dopo `paletteBox,`:

```js
    bloccante.nodo,
    monitorFoglio.nodo,
```

- [ ] **Step 8: Esc, `n`, la prima volta**

Il gestore dei tasti:

```js
    if (e.key === 'Escape' && paletteAperta) { e.preventDefault(); togglePalette(false); }
```
diventa
```js
    /* Con un foglio aperto Esc è suo: la palette dietro resta com'è. */
    if (e.key === 'Escape' && paletteAperta && !document.querySelector('dialog[open]')) {
      e.preventDefault();
      togglePalette(false);
    }
```

L'oggetto `n`:

```js
  n = {
    radice, mon, squadra, diario, diarioBox, decisione, impressione,
```
diventa
```js
  n = {
    radice, mon, squadra, diario, diarioBox, striscia, bloccante, monitorFoglio,
```

E

```js
  setTimeout(() => { aggiornaTutto(); }, 0);
```
diventa
```js
  /* Il foglio della prima impressione si apre al primo aggiornamento, e
     un <dialog> si apre solo se è già nella pagina. */
  quandoInPagina(radice, aggiornaTutto);
```

- [ ] **Step 9: `destroy`**

```js
export function destroy() {
  chiusure.forEach((fn) => fn());
```
diventa
```js
export function destroy() {
  chiudiFogli();
  chiusure.forEach((fn) => fn());
```

- [ ] **Step 10: Il commento di testa**

Nel commento in cima a `intervento.js`, dopo `   squadra e la palette delle azioni. La schermata di fine intervento` / `   sta in debriefing.js.` aggiungere:

```
   Sul telefono il monitor è una striscia in testa (core/striscia-
   monitor.js) che apre il LIFEPAK intero in un foglio; le domande che
   bloccano il gesto successivo stanno in un foglio modale. Tutti e due
   in intervento-fogli.js.
```

- [ ] **Step 11: `intervento.css`**

Il titolo:

```css
.int-top h2 { margin: 2px 0 0; }
```
diventa
```css
.int-top h1 { font-size: var(--fs-xl); margin: 2px 0 0; }
```

Togliere il blocco della decisione, ora nel foglio:

```css
/* ----------------------------- decisione --------------------------- */
.decisione {
  border: 1px solid var(--amber); background: var(--amber-soft);
  border-radius: var(--r-md); padding: var(--sp-4); margin-top: var(--sp-4);
}
.decisione h3 { margin: 2px 0 var(--sp-3); }
```

Nel blocco `@media (max-width: 819px)` del telefono, dopo `.int-lato .card.tight { order: 2; }`:

```css
  /* il pannello del monitor è nella striscia e nel suo foglio */
  .int-monitor { display: none; }
```

E subito dopo la chiusura di quel blocco:

```css
/* Il cartellino: sotto i 600 punti la cornice quadrata del Toughpad
   prende trecentotrenta punti di altezza per mostrare un bottone, e al
   suo posto c'è il bottone in testa, accanto al codice. */
.int-cartellino { display: none; }
@media (max-width: 599px) {
  .int-cartellino { display: inline-flex; }
  .int-scena .tablet-box { display: none; }
}
```

- [ ] **Step 12: Far girare tutto**

Run: `node --test tests/*.test.mjs`
Expected: PASS, 484.

Run: `grep -n "decisione\b\|impressione\b\|int-stato-paziente\|scrollIntoView" assets/js/modules/intervento.js`
Expected: nessuna riga che parli dei vecchi nodi (possono restare `decisionePendente` e `primaImpressione` del motore).

Run: `wc -l assets/js/modules/intervento.js assets/js/modules/intervento-fogli.js assets/css/intervento.css assets/css/intervento-fogli.css`
Expected: tutti sotto le 800 righe.

---

### Task 7: La prova sul telefono

Con `python3 servi.py` acceso, lo script `cattura.mjs` dello scratchpad (Chrome senza interfaccia, DevTools Protocol, emulazione tattile sotto i 1000 punti) fotografa e valuta. Ogni prova a **390×844**, **834×1194** e **1280×800**, di giorno; le principali anche di notte. Il service worker in un profilo nuovo a ogni lancio non tiene copie vecchie.

- [ ] **Step 1: L'apertura**

`#/intervento/shock-v3` a 390: il foglio della prima impressione è aperto in fondo allo schermo, con la scena, il colpo d'occhio, «Rileggi il cartellino» e le opzioni; sopra, velata, la striscia nera coi trattini. Valutare: `document.querySelector('dialog.int-foglio').open === true`, `matches(':modal')`, `document.activeElement` è l'`h1` del foglio. A 834 e 1280 lo stesso foglio sta al centro.

- [ ] **Step 2: La prima impressione**

Toccare un'opzione (click via script): il foglio si chiude, il diario ha la riga «Pensi a un quadro di tipo …», il selettore del sospetto la mostra.

- [ ] **Step 3: La striscia**

A 390, dopo la prima impressione: la striscia sta sotto la testata (rettangolo con `top` ≈ 44–45), scorrendo la pagina di 800 resta lì; è larga 390. Collegare il monitor dalla palette («Collega il monitor» o la voce equivalente della categoria) e misurare la pressione: la striscia mostra FC e SpO₂ colorate e la PA «massima/minima» con «ora» sotto. Gli stessi numeri del LIFEPAK (`lp-num`) nello stesso istante. A 834 e 1280 la striscia non si vede (`display: none`) e il pannello sta di lato.

- [ ] **Step 4: Il foglio del monitor**

Toccare la striscia: `dialog.mon-foglio` aperto a schermo pieno, dentro il LIFEPAK con due tracce (le due `canvas.lp-onda` alte 92) e le sette tessere; `.int-monitor` vuoto. Toccare una tessera (es. la temperatura): il valore compare e la tessera lampeggia senza chiudere il foglio. «Chiudi»: il pannello torna in `.int-monitor`. Con Esc lo stesso.

- [ ] **Step 5: La decisione**

Eseguire gesti dalla palette finché il tempo passa i 110 secondi di `shock-v3` (evento `alzarsi`): il foglio bloccante si apre con «Succede adesso» e le opzioni A/B/C, anche se la palette era aperta (si chiude). Scegliere: le opzioni si colorano con la spiegazione, «Continua» compare in fondo e resta in vista; il foglio NON si chiude da solo. «Continua»: il foglio si chiude, il diario ha la risposta.

- [ ] **Step 6: Non si scappa**

Con la prima impressione aperta: `dialog.close()` da script (come fa il gesto indietro di Android) → dopo un istante è di nuovo aperta. Esc → resta aperta. Con una decisione già scelta ma non confermata: `dialog.close()` → vale come «Continua» (diario aggiornato, foglio chiuso).

- [ ] **Step 7: L'esame**

`#/intervento/shock-v3/esame`: alla decisione la scelta si segna senza spiegazioni e il foglio si chiude da solo dopo un attimo.

- [ ] **Step 8: Il cartellino**

A 599 il bottone «Cartellino» col codice colorato è in testa e la cornice non c'è; a 600 il contrario (con dentro il bottone «Apri il cartellino» della fase 2). Toccare «Cartellino»: il cartellino a schermo pieno. Dal foglio della prima impressione «Rileggi il cartellino» apre il cartellino sopra il foglio, e chiudendolo si torna alla domanda.

- [ ] **Step 9: Un avviso dentro il foglio**

Con il foglio del monitor aperto, toccare una tessera mentre «Tu» è occupato e non c'è nessun altro libero (o un gesto già fatto): l'avviso «Non ora» si vede sopra il foglio (`.toasts` è dentro `dialog.mon-foglio`).

- [ ] **Step 10: Notte, fine, console**

Le foto principali di notte (390): striscia, foglio bloccante, foglio del monitor leggibili. Un caso che finisce in morte o «Consegna e chiudi»: il debriefing compare, nessun foglio resta aperto, nessun `dialog[open]` nella pagina. In tutte le prove: nessun errore in console, `document.documentElement.scrollWidth` uguale alla larghezza.

Se qualcosa non torna: correggere, rifare la suite, rifare la prova. Le correzioni entrano nella sezione «Scostamenti» in fondo a questo piano.

---

### Task 8: La 2.1.0, CLAUDE.md e la memoria

**Files:**
- Modify: `assets/js/versione.js`, `sw.js`, `CLAUDE.md`
- Memoria: `console-tssa-stato-lavori.md`, `console-tssa-telefono-da-sistemare.md`, `MEMORY.md`

- [ ] **Step 1: Il numero**

`assets/js/versione.js`:

```js
export const VERSIONE = '2.0.0';
```
diventa
```js
export const VERSIONE = '2.1.0';
```

`DATA_VERSIONE` resta `'12 dicembre 2026'` (è oggi). In testa a `NOVITA`:

```js
  { v: '2.1.0', t: 'L\'intervento si fa dal telefono. In testa c\'è una striscia scura con frequenza, saturazione e pressione — con da quanto l\'hai misurata — e da quanto sei sul posto: resta lì mentre scorri il diario, e toccandola si apre il monitor intero con tutte le rilevazioni. Le domande a cui rispondere prima di andare avanti — cosa pensi che sia, e quello che succede mentre lavori — salgono dal basso sopra tutto il resto, e non le perdi più scorrendo; dopo la risposta la spiegazione resta finché non tocchi «Continua». E sul telefono il cartellino è un bottone accanto al codice, invece di un tablet che occupava mezza pagina.' },
```

`sw.js`:

```js
const CACHE = 'consoletssa-2.0.0';
```
diventa
```js
const CACHE = 'consoletssa-2.1.0';
```

Run: `node --test tests/*.test.mjs`
Expected: PASS, 484.

- [ ] **Step 2: CLAUDE.md — la struttura**

Nell'albero di «Come è fatta», dopo la riga di `lifepak.js`:

```
    valori-monitor.js cosa scrive lo schermo: trattini, limiti, la PA spezzata. Pura
    striscia-monitor.js  il monitor in una riga, in testa all'intervento sul telefono
```

e dopo la riga di `intervento-palette.js`:

```
    intervento-fogli.js    il foglio bloccante e quello del monitor (<dialog>)
```

e nella riga dei fogli di `assets/css/`: «più lifepak e intervento» diventa «più lifepak, intervento e intervento-fogli».

- [ ] **Step 3: CLAUDE.md — le trappole**

In fondo all'elenco «Trappole già pagate» (prima della riga `---` che lo chiude):

```markdown
- **Il pannello del monitor nell'intervento è uno solo, e si sposta.**
  Dagli 820 punti in su sta in `.int-monitor`, nella colonna di lato;
  sul telefono quel posto è nascosto, e toccando la striscia il pannello
  entra nel foglio del monitor e torna al suo posto alla chiusura (in
  qualunque modo si chiuda). Non va clonato: i canvas e il loro
  `createCanvasHost` sono legati a quei nodi.
- **La striscia copia il LIFEPAK, non il motore.** Legge `lp.letture()`,
  che sono i valori già passati per lo scarto di visualizzazione: se
  leggesse `sim.valore()` direbbe 112 mentre il monitor aperto dice 114.
  Cosa scrivere in un riquadro lo decide `core/valori-monitor.js`.
- **Il foglio bloccante non si chiude finché non rispondi**, e non basta
  `closedby="none"`: Safari non lo conosce. Il `cancel` è intercettato,
  e se il browser lo chiude lo stesso (il gesto indietro di Android) si
  riapre; a risposta già data, chiuderlo vale come «Continua».
- **Sotto un `<dialog>` modale un avviso non si vede.** `toast()` mette
  il suo contenitore dentro il foglio aperto, se c'è: senza, il «Non
  ora» di una tessera toccata nel foglio del monitor finiva sotto il velo.
- **Un `<dialog>` si apre solo se è nella pagina**, e il router monta la
  vista dopo `render` — con la View Transition anche un fotogramma dopo.
  Il primo aggiornamento dell'intervento passa da `quandoInPagina`.
- **Niente gesto dal bordo per aprire il monitor**: su iPhone il
  trascinamento dal bordo sinistro è l'«indietro» di Safari.
```

- [ ] **Step 4: CLAUDE.md — lo stato**

Nella sezione «Cosa resta da fare», il paragrafo che comincia con `Prossimo: la fase 3, l'intervento da telefono (foglio bloccante, striscia` diventa:

```markdown
**Fatta la fase 3 (12 dicembre 2026): è la 2.1.0.** L'intervento da
telefono: le domande bloccanti in un foglio modale, il monitor in una
striscia in testa che apre il LIFEPAK intero, il cartellino a bottone
sotto i 600 punti. Piano, con gli scostamenti:

- `docs/superpowers/plans/2026-12-12-intervento-da-telefono.md`

Prossimo: la fase 4, il turno — ha bisogno di una specifica sua prima
del piano (lo dice la specifica del rinnovo).
```

(Se a questo punto l'autore ha già chiesto di pubblicare, aggiungere commit e verifica su GitHub Pages come per la 2.0.0; altrimenti scrivere «non ancora pubblicata».)

- [ ] **Step 5: La memoria**

In `console-tssa-stato-lavori.md`: descrizione → `Console TSSA — fasi 1-2 pubblicate come 2.0.0; fase 3 (intervento da telefono) fatta il 12 dic come 2.1.0; prossimo fase 4, il turno (serve specifica)`; aggiungere in fondo al paragrafo del 12 dicembre una frase sulla fase 3 col nome del piano e se è pubblicata. In `console-tssa-telefono-da-sistemare.md`: i punti 2 e 3 si chiudono con «**Sistemato nella 2.1.0**» e una riga su cosa è stato fatto (striscia + foglio invece del cassetto laterale; foglio modale). Aggiornare le due righe di `MEMORY.md`.

---

## Scostamenti dal piano

Trovati provando (12 dicembre 2026), tutti verificati di nuovo a 390, 599,
600, 834 e 1280, di giorno e di notte:

- **`$` resta nell'import di `intervento.js`**: il piano lo toglieva
  credendolo usato solo per `#int-stato-paziente`, ma serve ancora per
  `.palette-chiudi`. Senza, l'intervento non partiva.
- **Il fatto sta nel titolo della decisione.** Con le decisioni nel foglio
  il diario resta sotto il velo, e il foglio diceva solo «Succede adesso —
  Cosa fai?». `titolo()` accetta il fatto (`decisione.evento.testo`) e lo
  mette nell'`h1` sopra la domanda, in corpo normale: il lettore di
  schermo li legge insieme.
- **Sotto i 600 la scena perde il margine in alto** (`.int-scena .obs`):
  senza la cornice la scheda cominciava con trenta punti di bianco.
- **Nel foglio del monitor le tessere stanno allineate in alto**: «misura
  la temperatura» va a capo, e un bottone centra il contenuto, quindi il
  numero di quella tessera scendeva di mezza riga rispetto alle vicine.

Provato anche: la prima impressione che si riapre dopo `close()` e resta
con Esc; il cartellino aperto sopra il foglio e la domanda ritrovata
chiudendolo; la decisione che arriva col foglio del monitor aperto (sale
sopra) e quella chiusa dopo la scelta che vale come «Continua»; l'esame,
dove la scelta si segna senza spiegazioni e il foglio si chiude da solo;
l'avviso «Non ora» dentro il foglio del monitor; «Consegna e chiudi» che
lascia il debriefing senza fogli aperti; il LIFEPAK di Bordo e lo scenario
a domande `bpco` col LIFEPAK riscritto. Nessun errore in console, niente
scorrimento di lato.
