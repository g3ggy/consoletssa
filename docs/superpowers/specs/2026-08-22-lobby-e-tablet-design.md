# La lobby e il tablet di bordo — specifica

**Data:** 22 agosto 2026
**Stato:** approvata

---

## Il problema

`#/simulazioni` oggi fa due cose insieme, e nessuna delle due bene.

In cima c'è la griglia dei sette **interventi in tempo simulato**, che sono schede
da cui si parte. Sotto, senza soluzione di continuità, c'è uno dei cinque
**scenari a domande** del motore vecchio — e non è un elenco: è uno scenario
**già partito**. `render()` finisce con `queueMicrotask(() => nuovoCaso())`, quindi
al caricamento della pagina il monitor è acceso, il cronometro è pronto e un caso
è stato estratto a caso. Nessuno ha chiesto niente a nessuno.

Chi apre la pagina non capisce cosa sta guardando: sopra sembra un menù, sotto una
partita in corso. E i due motori non sono pari — `CLAUDE.md` dice che convertire
uno scenario significa **toglierlo dal vecchio**, quindi i cinque a domande sono un
residuo che si consuma, non metà del gioco.

Ci sono altre tre cose che vengono a galla guardando lì dentro:

- **`modules/simulazioni.js` è a 913 righe** contro le 800 che il progetto si è
  dato, ed era già oltre prima della 1.15.0.
- **La chiamata della centrale si legge come l'etichetta di un menù.** Il
  cartellino di CO118 c'è già ed è già in cima all'intervento
  (`core/cartellino.js`, montato in `intervento.js`), ma quello che decide se
  entrare in uno scenario è il testo del dispatch sulla scheda: scegli la chiamata
  guardandola. In servizio la chiamata non si sceglie.
- **Cinque cartellini su sette sono vuoti.** `data/cartellini.js` ha le schede per
  `shock-v3` e `toracico-v3`; per gli altri cinque casi del motore nuovo sette
  campi su undici escono a trattino, perché le chiavi dei `DETTAGLI` sono quelle
  vecchie (`ipoglicemia`, `incidente`…) e non combaciano con gli id `-v3`.

---

## Cosa si costruisce

Una **lobby**: si sceglie come si esce, non quale chiamata arriva. Poi la pagina
si dedica tutta all'intervento, e la chiamata la si legge dove la si legge sul
mezzo — sul tablet di bordo.

### Il principio che tiene tutto

**Il casuale è cieco.** Sotto «🎲 Casuale» non c'è anteprima: sapere cosa arriva
prima di partire non è casuale, è uno shuffle. E soprattutto: chi vede la chiamata
prima sceglie il caso che si sente di fare. Il banco serve a esattamente
l'opposto.

Chi vuole ripetere un caso preciso lo può fare — c'è «Scelgo io», e lì l'anteprima
è giusta che ci sia, perché stai scegliendo. Ma non è la strada predefinita.

---

## Architettura

`modules/simulazioni.js` si divide in due, e il debito delle 913 righe si chiude
come effetto collaterale.

| rotta | file | cosa fa | righe attese |
|---|---|---|---|
| `#/simulazioni` | `modules/simulazioni.js` | **solo la lobby** | ~250 |
| `#/scenari/:id?` | `modules/scenari.js` | il motore a domande, in una pagina sua | ~700 |
| `#/intervento/:id/:assetto?` | `modules/intervento.js` | il motore a tempo, invariato | 625 |

`modules/scenari.js` è codice **spostato, non riscritto**: PASSI, il pannello
monitor, `nuovoCaso`, `renderBody`, `debrief`, il timer. Cambia solo che ha una
rotta sua, che accetta un id opzionale, e che non parte da solo se l'id non c'è —
senza id mostra l'elenco dei cinque rimasti.

`main.js` registra la rotta con `defineRoute('scenari', …)` e **non** tocca
`MODULI`: quello è l'elenco del rail, che resta a sei voci. `#/scenari` si
raggiunge dalla lobby, come `#/intervento`. Nel callback di `startRouter` la voce
attiva del rail diventa `simulazioni` anche per `scenari`, com'è già per
`intervento`. Nella ricerca globale le voci `SCENARI` puntano a
`navigate('scenari', c.id)` invece che alla lobby.

`progressi.js` non si tocca: legge `data/scenari.js` e `data/casi.js`, non i
moduli.

---

## La lobby

Tre blocchi in colonna. Su schermi larghi i primi due stanno affiancati, ma il
disegno è a colonna perché è così che si vede sul telefono.

### 1 · Assetto

Quattro manopole, tutte a chip con `aria-pressed`, come la barra dei filtri di
oggi:

| manopola | valori | cosa cambia |
|---|---|---|
| **Equipaggio** | con infermiere · senza | `membri` del motore. Senza, i gesti sanitari non ci sono e l'automedica va chiamata |
| **Tipo** | tutti · medico · trauma | restringe solo l'estrazione casuale |
| **Livello** | ogni · base · intermedio · difficile | restringe solo l'estrazione casuale |
| **Modalità esame** | acceso · spento | nessuno ti corregge mentre lavori: il giudizio si legge nel debriefing |

L'assetto **si ricorda**: si salva in `localStorage` attraverso `core/store.js`,
con la stessa forma immutabile degli altri stati. Lo imposti una volta e resta,
perché è la cosa che cambi di rado.

La modalità esame oggi è un chip **dentro** la pagina dell'intervento e si accende
a metà partita, il che non ha senso: decidere di non farsi correggere quando hai
già letto le correzioni non è un esame. Il chip si sposta qui e sparisce da lì.

### 2 · Scenario

Due chip: **🎲 Casuale** (predefinito) e **Scelgo io**.

Sotto «Casuale» un riquadro tratteggiato con il dado e una riga sola:

> Non sai cosa ti aspetta.
> Estratto fra i **N** che rispettano l'assetto.

`N` è l'unico riscontro che i filtri hanno morso, e non rivela niente. Se `N`
è zero — combinazione impossibile, per esempio trauma + difficile — il riquadro lo
dice e il bottone di partenza si disabilita.

Sotto «Scelgo io» l'elenco dei casi che rispettano l'assetto, ognuno col titolo e
il testo del dispatch. Qui l'anteprima ci vuole. L'assetto si ripiega in una riga
riassuntiva («Con infermiere · tutti i tipi · ogni livello») con un «modifica» che
lo riapre, se no l'elenco finisce sotto la piega.

### 3 · IN PARTENZA

Un bottone solo, largo, rosso. Porta a `#/intervento/<id>/<assetto>`.

«In partenza» e non «Parti» perché è quello che si dice alla radio.

### L'assetto nell'indirizzo

Le etichette si uniscono col trattino, in ordine fisso:

```
#/intervento/shock-v3            → con infermiere, niente esame
#/intervento/shock-v3/msb        → senza infermiere
#/intervento/shock-v3/esame      → con infermiere, modalità esame
#/intervento/shock-v3/msb-esame  → senza infermiere, modalità esame
```

`intervento.js` legge `params[1]`, lo spezza sul trattino e cerca le etichette
dentro l'insieme. `msb` da solo continua a funzionare, quindi gli indirizzi che
esistono già non si rompono.

Tipo e livello **non** stanno nell'indirizzo: servono solo a estrarre, e una volta
estratto il caso non contano più.

### La coda del motore vecchio

In fondo alla lobby, una riga sola:

> **Scenari a domande** · 5 rimasti ›

Il numero viene da `SCENARI.length`, quindi cala da solo man mano che si
convertono, e quando arriva a zero la riga sparisce senza che nessuno debba
ricordarsi di toglierla.

---

## Il tablet di bordo

`core/cartellino.js` impara un'opzione: `{ cornice: true }`. Con quella, il
cartellino di adesso viene avvolto nella cornice di un Panasonic Toughpad FZ-G1,
che è il tablet che sta sul mezzo.

### L'immagine

`assets/img/toughpad.webp` — 820×820, **27 KB**. Nasce da `tmp/tablet-greenscreen.png`
togliendo il verde dello schermo: il risultato è una cornice con un buco
trasparente, non un'immagine con un rettangolo verde da coprire. La differenza
conta, perché così il contenuto sta **dietro** e i bordi arrotondati e le ombre
della scocca gli passano sopra come devono.

Il buco è stato misurato sul file, non a occhio:

```
left 10.84%   top 25.586%   width 78.125%   height 49.121%
```

Il montaggio è un contenitore in `position: relative` con `aspect-ratio: 1/1`, il
cartellino dentro un `div` assoluto su quelle percentuali, e l'immagine sopra a
`inset: 0` con `pointer-events: none`.

WebP e basta, senza ripiego PNG: è supportato da Safari 14 in su, cioè da iOS 14,
che è del 2020. Non è un passo di build — è un file che si copia dentro.

### Sul telefono

Sotto gli 820px la cornice si mangia il 22% della larghezza in plastica e il
cartellino dentro non si legge. La cornice **resta** — è la scena, e la scena è
metà del punto — ma **al tocco il cartellino va a schermo pieno**, esattamente
come si stacca il Toughbook dal supporto per leggerlo.

A schermo pieno: sfondo scuro, il cartellino a tutta larghezza senza cornice, e un
bottone di chiusura. Nessun `window.confirm`, nessun dialogo di sistema — un
pannello dell'applicazione, come la palette.

Sopra gli 820px il cartellino dentro la cornice è già leggibile e il tocco non
serve. 820 è la stessa soglia che l'intervento usa già per le due colonne: un iPad
in verticale è largo 834 punti e non deve prendere il layout del telefono.

---

## I cinque cartellini che mancano

`data/cartellini.js` cresce di cinque voci: `ipoglicemia-v3`, `incidente-v3`,
`sincope-v3`, `ictus-v3`, `cocaina-v3`. Per ognuna i sette campi che oggi escono a
trattino:

`patologia`, `luogo`, `collaborativo`, `note`, `coordinate`, `operatore`, `data`.

Non si inventa niente: si ricava dalla scena e dal colpo d'occhio che il caso già
dichiara. L'incidente ha i vigili del fuoco non ancora sul posto e i liquidi a
terra — quello va nelle note, perché è la cosa che la centrale ti dice e che
decide se scendi dal mezzo. La `patologia` usa le stesse categorie in chiaro già
in uso nel file, non sigle inventate: il commento in cima a `cartellini.js`
spiega perché, e quella scelta non cambia.

Le coordinate restano verosimili e romane, come le altre.

---

## Test

`node --test`, solo logica pura, niente DOM.

**`tests/lobby.test.mjs`** (nuovo) — l'estrazione e l'assetto:

- l'estrazione casuale restituisce solo casi che rispettano tipo e livello;
- con un filtro che non lascia niente, l'estrazione restituisce `null` invece di
  ripiegare su un caso qualunque — chi ha scelto trauma+difficile deve vederselo
  dire, non ricevere un caso medico;
- l'assetto si scrive nell'indirizzo e si rilegge identico (andata e ritorno);
- `msb` da solo si legge ancora come «senza infermiere», che è l'indirizzo di
  ieri e non deve rompersi;
- un'etichetta sconosciuta nell'indirizzo si ignora, non fa esplodere niente.

**`tests/cartellini.test.mjs`** (nuovo) — è il test che ripaga:

- **ogni caso di `CASI` ha un cartellino senza campi a trattino.** Se domani
  qualcuno aggiunge un caso e si dimentica la scheda della centrale, il collaudo
  lo dice prima che lo veda un volontario;
- la criticità del cartellino combacia col codice del dispatch;
- l'indirizzo non è vuoto.

**`tests/stili.test.mjs`** (esistente, si aggiunge) — le percentuali del buco
dello schermo sono quelle misurate: se qualcuno le ritocca a occhio, il cartellino
esce dalla cornice e il test lo ferma. Perché il collaudo possa leggerle, le
quattro percentuali stanno in `assets/css/modules.css` su `.tablet-schermo` e non
in uno stile in linea dentro il JavaScript.

---

## Cosa questo disegno NON fa, di proposito

- **Non tocca il contenuto clinico.** Nessuna soglia, nessun parametro, nessuna
  indicazione.
- **Non converte scenari.** I cinque a domande restano cinque; si spostano di
  pagina e basta.
- **Non migliora il motore vecchio.** `modules/scenari.js` è codice trapiantato:
  se aveva un difetto, lo porta con sé. Migliorarlo è lavoro di quando lo si
  converte, e convertirlo lo fa sparire.
- **Non rifà il debriefing.**
- **Non mette il tipo e il livello nell'indirizzo.** Servono a estrarre, non a
  giocare.
- **Non aggiunge un ripiego PNG** alla cornice WebP.

---

## Le trappole che mordono qui

Da `CLAUDE.md`, sezione «Trappole già pagate»:

- **`replaceChildren(..., null)` stampa la stringa "null"**: filtrare con
  `.filter(Boolean)`. La lobby costruisce molte liste condizionali.
- **I nomi di classe generici collidono fra moduli.** La lobby e gli scenari
  vivranno in due file: prefissare (`lob-`, `scn-`).
- **`window.confirm` blocca l'automazione**: il cartellino a schermo pieno è un
  pannello, non un dialogo di sistema.
- **Sui dispositivi tattili nessun campo di testo va sotto i 16px**, e
  `.palette input` ha una regola generica che eredita chiunque: nella lobby non
  ci sono campi di testo, ma se ne arriva uno va scopato dentro il suo
  contenitore.
- **Un iPad in verticale è largo 834 punti.** La soglia della cornice è 820, la
  stessa delle due colonne.
- **Il service worker serve la copia in cache**: provando il CSS nel browser,
  ricordarsi di svuotarla, se no si misura il foglio vecchio.
- **Chrome congela `requestAnimationFrame` nelle schede non visibili**: il timer
  che si sposta in `scenari.js` sta già su `setTimeout` e deve restarci.

---

## Il rilascio

Tre punti insieme, come sempre: `assets/js/versione.js` (`VERSIONE`,
`DATA_VERSIONE`, una riga in `NOVITA`), `sw.js` (`CACHE` e i file nuovi nel
`PRECACHE`: `modules/scenari.js` e `assets/img/toughpad.webp`), poi commit, push e
verifica con `curl`.

La versione è **1.16.0**: cambia una schermata intera e nasce una rotta.
