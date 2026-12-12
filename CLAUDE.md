# Console TSSA — guida per chi ci lavora

Banco di addestramento per il corso TSSA / soccorritore volontario CRI (Lazio).
Pubblicato su GitHub Pages: <https://g3ggy.github.io/consoletssa/> — repo `g3ggy/consoletssa`.

Chi la usa sono i colleghi dell'associazione, **quasi tutti dal telefono**. Ogni cosa
che si costruisce va provata prima lì.

---

## Regole del progetto

**Niente build.** Moduli ES nativi, import map in `index.html`, nessun bundler, nessun
framework, nessuna dipendenza npm. Si apre un server statico e funziona. Se una
soluzione richiede un passo di build, non è la soluzione giusta per questo progetto.

**Tutto in italiano**: nomi di funzioni, variabili, commenti, testi. I commenti
spiegano *perché*, non *cosa*: il lettore è un volontario che studia, non un
programmatore.

**Il contenuto clinico viene dai manuali**, non dalla memoria. Le fonti stanno in
`content/manuale.md` (il manuale del sito, riscritto a dicembre 2026) e nei PDF dentro `tmp/`, che è fuori da git:
manuale Bolognin TSSA 2022, linee guida ERC in traduzione IRC (dieci capitoli in
`tmp/lineeguicaerc/`: otto sono **ERC 2025**, il 6 e il 7 sono ancora 2021),
manuale LIFEPAK 15.

Il testo estratto sta in `tmp/testi/`, e **`tmp/testi/FONTI.md` è la mappa**: dice quale
capitolo tratta cosa e a che riga, e raccoglie i numeri che finiscono nel motore con
il rimando alla fonte. Si parte sempre da lì. Se `tmp/testi/` è vuoto si riestrae con
`pdftotext -layout`, il comando è in cima a FONTI.md.

**Supporto dei browser**: chi la usa è su Safari per iPhone. Si usa senza riserve
quello che è *Baseline Widely available*; quello che è solo *Newly available* si usa
con un controllo e un ripiego leggero (meno di venti righe, nessuna dipendenza), e se
il ripiego non ci sta non si usa. Prima di scrivere un componente (dialoghi, barre,
temi, transizioni) si consultano le guide di **Modern Web Guidance**
(<https://github.com/GoogleChrome/modern-web-guidance>): la specifica del rinnovo
dice quali servono a ogni fase.

**Immutabilità**: si creano oggetti nuovi, non si muta in-place (vale soprattutto per
`store.js` e per lo stato del motore di simulazione).

**File piccoli e a fuoco**: 200-400 righe tipiche, 800 il massimo.

---

## Come è fatta

```
index.html            import map, i fogli, e il tema scelto letto prima di disegnare
sw.js                 service worker: network-first, cache col numero di versione
assets/js/
  main.js             registra le rotte e avvia il router
  versione.js         VERSIONE + NOVITA — l'unico posto dove sta il numero
  core/               pezzi riusabili, senza stato di modulo
    router.js         routing su hash; ogni modulo espone { render, destroy? }
    store.js          le preferenze in localStorage, immutabili (niente progressi)
    preferenze.js     cosa si salva: tema, suoni, assetto; la migrazione. Pura
    sezioni.js        Turno, Bordo, Manuale, Esercizi: pagine, rimandi, titoli. Pura
    guscio.js         binario/barra in basso, testata, sottovoci della sezione
    impostazioni.js   il <dialog>: aspetto (automatico, giorno, notte) e versione
    tema.js           scrive il tema nel <meta name="color-scheme">
    mazzo.js          un giro di carte: quella che non sai torna in fondo. Pura
    capitoli.js       l'indice del manuale, le parti, le missioni di un capitolo. Pura
    ricerca-codici.js cercare sul foglio dei codici, per parola o per cifre. Pura
    sintesi.js        leggere il giudizio di sintesi del cartellino (SC01G). Pura
    quiz-ritmi.js     il ritmo dopo e il conto della visita. Pura
    dom.js  ui.js     el() / $() e i mattoncini dell'interfaccia
    waveform.js       canvas che scorrono (ECG, pleth, respiro) + createCanvasHost
    lifepak.js        schermo del LIFEPAK 15: 3 riquadri, tracciati, allarmi
    valori-monitor.js cosa scrive lo schermo: trattini, limiti, la PA spezzata. Pura
    striscia-monitor.js  il monitor in una riga, in testa all'intervento sul telefono
    suoni.js          sintesi Web Audio dei toni del monitor (IEC 60601-1-8)
    ecg12.js          12 derivazioni su carta millimetrata, stampabile
    cartellino.js     il cartellino di CO118 col giudizio di sintesi, dentro il tablet
    sim-engine.js     motore a turni, logica pura, testato
    fisiologia.js     riserve → allarme → compenso → parametri visibili. Pura
    anamnesi.js       chi risponde, cosa dice, cosa rivela. Logica pura
    ragguaglio.js     quanto del ragguaglio modello sai davvero sostenere
    giudizio.js       il gesto ci stava, e quanto tempo e' costato quello che no. Pura
    sequenza.js       quello che va fatto prima: scena e DPI. Pura
    squadra.js        chi c'e', chi e' libero, quanti ne serve un gesto. Pura
    letture.js        cosa hai misurato, com'e' scritto e da quanto. Pura
    pagella.js        com'e' andata: punti, esito, sospetto, tempo buttato. Pura
    bombola.js        quanto ossigeno resta, e per quanto. Pura
    lobby.js          come si esce, e chi entra nel sorteggio. Pura
    manual.js markdown.js
  data/               solo dati, nessun DOM
    casi.js           casi per il motore a tempo (formato 3: offese, non derive)
    offese.js         catalogo delle offese: che cosa fa male al paziente
    domande.js        le dodici domande dell'anamnesi: sei SAMPLE, sei OPQRST
    indicazioni.js    quando un gesto e' indicato, con la fonte del manuale accanto
    presidi.js        le famiglie dei presidi: Guedel, sondini, ossigeno, aghi
    classi-patologia.js  le diciassette classi della scheda ARES 118
    codici-soccorso.js   il foglio dei codici della scheda: strutture, reparti, prestazioni, dinamiche, condizioni
    luoghi-evento.js  le sette lettere del luogo della scheda ARES
    guida-cartellino.js  il cartellino d'esempio del tablet e come si legge
    scenari.js        i 12 scenari a domande (motore vecchio)
    scenari-arrivo.js arrivo/situazione/azioniSbagliate/deriva per ogni scenario
    azioni.js         catalogo azioni della palette
    carte.js  carte-autoverifica.js  cartellini.js  anatomy.js
  modules/            una vista ciascuno
    studio corpo intervento debriefing ripasso
    monitor.js        il LIFEPAK da toccare (Bordo); toni ed ECG in monitor-schede.js
    tablet.js codici.js  il tablet col cartellino; il foglio dei codici (Bordo)
    ritmi.js          riconoscere i ritmi e il respiro (Esercizi)
    simulazioni.js    la lobby: per ora è la pagina del Turno (#/turno)
    scenari.js        il banco a domande, in una pagina sua
    intervento-palette.js  la palette delle azioni, staccata da intervento.js
    intervento-fogli.js    il foglio bloccante e quello del monitor (<dialog>)
tests/                node --test, solo logica pura (niente DOM)
vendor/               three.js r160 + GLTFLoader, copiati dentro
content/manuale.md    il manuale che il modulo Studio legge
assets/css/           un foglio per sezione: manuale bordo esercizi debriefing turno,
                      più lifepak, intervento e intervento-fogli; mobile.css il tocco
```

Due motori di simulazione convivono:

- **`modules/scenari.js`** — il vecchio, a 8 passi con domande. Ne restano
  sei: bpco, arresto, anticoagulante, anafilassi, cocaina, schiacciamento.
- **`modules/intervento.js` + `core/sim-engine.js` + `core/fisiologia.js`** — il
  nuovo, a tempo, con squadra di tre, palette di azioni, diario e debriefing.
  Sette casi: `shock-v3`, `toracico-v3`, `ipoglicemia-v3`, `incidente-v3`,
  `sincope-v3`, `ictus-v3`, `cocaina-v3`.

**Convertire uno scenario significa toglierlo dal vecchio**, da `scenari.js` e
da `scenari-arrivo.js`: se resta di là compare due volte nella pagina
Simulazioni. E `progressi.js` conta gli «scenari mai affrontati» su tutti e due
gli elenchi, per lo stesso motivo.

Nel motore nuovo il caso **non dichiara più di quanto peggiora**: dichiara la
causa (`fisiologia.offese`) e le riserve nascoste — volemia, ossigenazione,
glicemia, contrattilità, tono vascolare, dolore. I parametri che si vedono non
sono memorizzati da nessuna parte: si calcolano a ogni lettura. Il compenso
tiene la pressione mentre il sangue se ne va, e quando cede il paziente arriva
all'arresto — col ritmo che dipende dalla causa: FV nell'ischemia (il DAE
scarica), PEA nell'emorragia e nell'ipossia (non scarica).

I segni del compenso — refill, colorito, sete — **non compaiono nel diario da
soli**: ci sono le azioni che li cercano. Chi guarda solo il monitor non vede
niente finché non è tardi, ed è la lezione del banco.

Dal 1.12.0 un'azione può dichiarare **quando è indicata**. La regola sta in
`data/indicazioni.js` — ventitré voci, una per ogni gesto dove il manuale ha
davvero qualcosa da dire, ognuna con la fonte accanto — e `core/giudizio.js` la
applica. Tre cose contano:

- il verdetto si dà **nell'istante in cui l'azione parte**, non quando finisce:
  la spinale dura tre minuti, e in tre minuti puoi scoprire qualcosa che rende
  sensato un gesto che quando l'hai deciso non lo era;
- il predicato riceve **solo il conoscibile** — la coscienza, i parametri che
  hai già misurato, quello che l'anamnesi ti ha dato, cosa hai già fatto, che
  tipo di caso è, e le chiavi che il caso mette in `notoAllArrivo` perché si
  vedono dal colpo d'occhio. Mai lo stato vero del paziente: se no il banco ti
  direbbe che la glicemia andava misurata solo dopo che l'hai misurata;
- il superfluo **non toglie punti**: costa i secondi che ha preso, e quei
  secondi si vedono accanto alle finestre che hai mancato.

Insieme al giudizio, il banco chiede **cosa pensi di avere davanti**: le
diciassette classi della scheda ARES, una prima impressione obbligatoria dopo
il colpo d'occhio e poi tutti i ripensamenti che vuoi. Dichiarare non costa
tempo — è un pensiero, non un gesto — e il debriefing dice da dove sei partito,
quante volte hai cambiato idea e **a che minuto** ci sei arrivato. Il sospetto
non influenza mai il giudizio delle azioni: sarebbe barabile.

L'**anamnesi** funziona allo stesso modo: le domande stanno nel catalogo, le
risposte nei casi. Ci si gira verso una persona e da lì tutte le domande vanno a
lei; la stessa domanda a due persone dà due risposte, e **nessuna etichetta dice
quale vale**. A coscienza V il paziente risponde in modo confuso senza che niente
lo segnali; da P in giù la domanda è rifiutata. Le voci `domanda:<id>` si mettono
in `azioni.necessarie` come le azioni, e la pagella le pesa allo stesso modo.

Dal 1.11.0 il motore ha un **asse dell'allarme**: `allarme()` somma quanto
sangue, ossigeno e zucchero mancano, quanto fa male, e un `tonoAutonomo` che il
caso dichiara per quello che viene da fuori — una sostanza lo alza, il vago lo
abbassa. Da quell'unico numero escono **frequenza, spinta pressoria, cute,
respiro e pupille**. È il capitolo 27: gli stessi segni per cause diverse.

Le costanti cliniche portano la fonte nel commento. Sono **assunzione nostra** e
vanno riviste se arriva il manuale: le soglie 15/30/40% della perdita (il
Bolognin dà solo il 25% pediatrico, :7636 — servirebbe il PTC Base completo), di
quanto la RCP appiattisce la curva di sopravvivenza, e i pesi dell'asse — i
guadagni 48 e 25 (scelti per riprodurre i numeri di prima, non trovati in una
fonte), le soglie 1/3 e 2/3 della cute, 0,5 della tachipnea e 1,2 della
midriasi, il tetto a 2 e il pavimento a −1, e `picco`/`calmo`/`costante` del
simpaticomimetico. La sola ancorata è la glicemia: i 70 mg/dl sono le ERC 2025
cap. 12 :1125.

La conversione degli altri cinque scenari sul motore nuovo è lavoro ancora da fare.

---

## Lavorare qui

```bash
# server locale (i moduli ES non partono da file://)
python3 servi.py            # http://127.0.0.1:8925/
python3 servi.py --rete     # anche dal telefono, sulla rete di casa

# test
node --test tests/*.test.mjs
```

I test coprono solo logica pura. Il resto si prova nel browser, e **si prova davvero**:
larghezza telefono, non solo desktop.

### Attenzione a Chrome in secondo piano

Chrome congela `requestAnimationFrame` e strozza i timer nelle schede non visibili.
Ha già prodotto tre falsi allarmi. Due conseguenze pratiche:

1. Nel codice, ogni cosa che deve concludersi comunque va su `setTimeout`, non solo
   su rAF (vedi la rilevazione dei parametri in `simulazioni.js`).
2. In fase di verifica, se un valore sembra "fermo" controlla prima
   `document.visibilityState`.

### Pubblicare

Ogni rilascio tocca **tre** punti, sempre insieme:

1. `assets/js/versione.js` → `VERSIONE`, `DATA_VERSIONE`, una riga in `NOVITA`
2. `sw.js` → `const CACHE = 'consoletssa-<versione>'`
3. commit + `git push origin HEAD`, poi verifica:
   `curl -s "https://g3ggy.github.io/consoletssa/assets/js/versione.js?x=$RANDOM" | grep VERSIONE`

Il numero si legge in fondo al rail: serve ai colleghi per capire se hanno la copia
aggiornata. Se non si allinea la cache del service worker si finisce con **versioni
mescolate** — moduli vecchi e nuovi insieme — che si manifestano come
`does not provide an export named ...`. Il router intercetta quell'errore e offre un
ricarica-e-svuota-cache, ma la cura è bumpare sempre tutti e tre i punti.

---

## Trappole già pagate

- `Box3.setFromObject` su una mesh skinnata dà misure sbagliate se prima non si chiama
  `model.updateMatrixWorld(true)`. È il motivo per cui il modello 3D usciva 2,6 volte
  troppo grande.
- Il modello Xbot guarda verso **+Z**: non serve ruotarlo di π.
- I canvas dimensionati mentre il contenitore è `hidden` restano a zero. Passare
  sempre da `createCanvasHost` (ResizeObserver + IntersectionObserver).
- `replaceChildren(..., null)` stampa la stringa "null": filtrare con `.filter(Boolean)`.
- I nomi di classe generici collidono fra moduli (`.azione`, `.squadra`). Prefissare.
- `window.confirm` blocca l'automazione del browser: conferme a due tocchi inline.
- Le tessere dei parametri si rompono con valori lunghi ("non rilevabile", "gasping"):
  c'è l'attributo `data-lungo` con gli scalini di font-size, va usato.
- `.az-testo span` è `display: block`: uno `span` inline dentro una riga della
  palette va scavalcato per specificità, altrimenti va a capo da solo.
- In italiano la preposizione si fonde con l'articolo: gli interlocutori si
  dichiarano con l'articolo davanti ("la moglie") e i testi passano da `aChi()` /
  `daChi()` in `anamnesi.js`, se no si legge "chiedi a il paziente".
- **`base.glicemia` e `base.spo2` non si vedono.** Quei due numeri escono dalle
  riserve (`riserve.glicemia`, `riserve.ossigenazione * 100`), non dalla base: un
  caso che li scrive solo nella base mostra i valori di `RISERVE_ADULTO`.
- **`fc`, `cute`, `fr` e `pupille` escono dall'asse dell'allarme**, non più dalla
  sola perdita di sangue: un caso che tocca `dolore`, `glicemia`, `ossigenazione`
  o `tonoAutonomo` muove anche quelli. E il dolore **non va sommato due volte**:
  entra nell'asse dentro `circolo`, non in `parametriVisibili`.
- **`richiede` e `indicazione` non sono la stessa cosa.** `richiede` **blocca**
  l'azione (a un incosciente lo zucchero per bocca non lo dai e basta).
  L'indicazione **non blocca mai**: ti lascia fare e ti dice che non serviva.
  Confonderle vuol dire impedire gesti che il soccorritore ha il diritto di fare
  sbagliando.
- **`letture.pa` è la stringa `'128/78'`, non un numero.** Un predicato che
  scrive `c.letture.pa < 90` confronta una stringa con un numero e non fallisce:
  restituisce `false` per sempre, in silenzio. Il contesto espone anche `pas`
  come numero, ed è quello che i predicati usano.
- **`rispondiDecisione` scrive in `fatte` senza passare da `completa`**: quelle
  voci non hanno `giudizio` e non devono averlo — una decisione non è un gesto.
  Chi legge `f.giudizio` deve reggere l'assenza.
- **Un'offesa può tendere a un bersaglio invece di consumare** (è il caso del
  `simpaticomimetico`). Un caso così non peggiora da solo e lo dichiara con
  `peggioraDaSolo: false`, se no il collaudo lo dà per rotto.
- **Una famiglia di presidi non usa `unaVolta`.** `unaVolta` vale per un id
  solo: con sei Guedel distinte le metteresti tutte e sei. Quello che serve è
  il tag che la prima lascia (`cannula`, `ev-pronto`), letto da `richiede`.
  L'ossigeno è l'eccezione e tiene `unaVolta`: cambiare presidio strada
  facendo è lecito, ed è quello che si fa quando il paziente peggiora.
- **Sui dispositivi tattili nessun campo di testo va sotto i 16px.** Sotto
  quella soglia Safari su iPhone e iPad ingrandisce la pagina appena tocchi
  il campo, e non torna indietro da solo. La regola sta in `mobile.css`
  dentro `@media (pointer: coarse)`, e `tests/stili.test.mjs` la presidia.
- **`app.css` ha una regola generica `.palette input`** — è della palette dei
  comandi — con quindici pixel di imbottitura: qualunque `input` dentro un
  `.palette` la eredita, e a parità di specificità vince lei. La casella di
  ricerca delle azioni veniva alta il doppio per questo. Chi mette un campo
  dentro la palette lo scopi dentro il suo contenitore.
- **`chi` su un'azione sono i candidati, non i partecipanti.** Quante
  persone occupa il gesto lo dice `servono` (e `tuttaLaSquadra` per i DPI).
  Prima che esistesse, la tavola spinale nel banco la metteva una persona
  sola.
- **Il ruolo sanitario nel catalogo è uno solo**, `chi: ['infermiere']`, e
  chi lo incarna dipende da chi c'è: l'infermiere di bordo, o il medico
  dell'automedica quando arriva. La normalizzazione sta in `candidati()`
  dentro `sim-engine.js`.
- **Un'azione che nessuno può fare adesso sparisce dalla palette**, non
  compare col cartellino «occupati»: `azioniDisponibili` scarta quello per
  cui non ci sono abbastanza persone libere. Il ramo `!principale` in
  `rigaAzione` resta come rete, ma in pratica non si vede più.
- **L'orologio del banco è a turni, non a muro.** `sim.t` si muove solo
  dentro `avanza()`, che gira quando qualcuno agisce: un conto alla
  rovescia che scorre da solo non esiste e non si può disegnare con un
  `setInterval`. Per questo il riquadro della squadra dice «gli restano
  40s» e non «40s».
- **`modules/scenari.js` è a 880 righe, oltre le 800**: è il motore
  vecchio, che in 1.16.0 ha traslocato lì da `simulazioni.js` senza essere
  migliorato. Non vale la pena rattoppare un file destinato a sparire —
  cala da solo a ogni scenario convertito — ma se proprio ci deve entrare
  qualcosa, prima si estrae, e il candidato è la barra dei filtri con le
  sue chip. (`data/casi.js` a 1262 righe è l'altra eccezione, ma è un file
  di soli dati: sono sette scenari.)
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
- **Il token dell'allarme si chiama `--amber`**, non `--warn`: `--warn` non
  esiste in `tokens.css`, e una regola che lo usa non colora niente senza
  dare errore.
- **I nomi dei ruoli stanno in un posto solo**, `core/squadra.js`:
  `NOMI_MEMBRO`, `etichettaMembro` e `versoIlMembro` per la preposizione
  che si fonde con l'articolo. Erano tre copie — nel motore, in
  `intervento.js` e in `intervento-palette.js` — e le tre copie sono il
  modo in cui «chiedi a infermiere» era sopravvissuto.
- **La ricerca della palette cerca fra le azioni DISPONIBILI**, non nel
  catalogo intero: cercare «cannula» a paziente cosciente non dà niente,
  perché la Guedel lì non si può mettere. È coerente con la palette, ma chi
  cerca non distingue «ho sbagliato parola» da «adesso non si può».
- **A un canvas non si dà mai l'altezza in percentuale.** `.lp-onda` aveva
  `height: 100%` dentro un contenitore con la sola `min-height`: una
  percentuale contro un'altezza indefinita vale `auto`, e `auto` per un
  canvas è la sua altezza *intrinseca*, cioè l'attributo `height` — che
  `createCanvasHost` scrive moltiplicando per il rapporto di pixel. Su
  Retina raddoppia a ogni fotogramma e il monitor cresce senza fine.
  **Chrome risolve la percentuale e non lo mostra: si vede solo su Safari,
  cioè su iPhone e iPad**, che è dove stanno i colleghi. Altezze in pixel,
  e `tests/stili.test.mjs` lo controlla.
- **Un iPad in verticale è largo 834 punti**, cioè sotto la soglia dei 900:
  senza una fascia per i tablet prende il layout del telefono, e su undici
  pollici si vede — tutto in colonna, pagine tre volte più lunghe. Le due
  colonne dell'intervento partono da 820, e `tests/stili.test.mjs` controlla
  che quella soglia non risalga.
- **Il numero di versione non va mai nascosto per larghezza.** Stava in
  `.rail-foot`, che sotto i 900 spariva insieme al resto: proprio da telefono,
  dove serve, non si vedeva. È l'unico modo che ha un collega per capire se
  ha la copia aggiornata o una vecchia rimasta in cache.
- **Quando provi una modifica al CSS nel browser, ricordati del service
  worker**: serve la copia in cache e ti fa misurare il foglio vecchio
  credendo di misurare il nuovo.
- **La riga del capofamiglia nella palette ha bisogno di una `spiega` sua.**
  Senza, si descrive con quella della prima misura: «Ossigeno» finiva per
  spiegare gli occhialini, e «Prepara il materiale» il 14 arancione.
- I parametri di un caso convertito **si calibrano, non si copiano** dal vecchio:
  si chiama `parametriVisibili` da uno script e si guardano i numeri. Quelli
  scritti a mano nel motore a domande spesso non stanno in piedi con la
  fisiologia, e quando divergono ha ragione la fisiologia.
- **Il manuale non dice da dove viene.** Niente lezioni, appunti, pagine del
  libro, nomi di persone: è un manuale, non un quaderno. Gli episodi si
  raccontano come «Un caso reale». `tests/manuale.test.mjs` lo presidia, e
  presidia anche i 36 capitoli con le loro ancore, a cui puntano carte, corpo
  e debriefing.
- **`fonte` nei dati è per chi sviluppa, e non si mostra.** Le righe del libro
  («:5428») e «ASSUNZIONE NOSTRA» finivano nel debriefing e nella palette: al
  volontario non dicono niente. La fonte resta accanto al dato, nel codice.
- **`assets/models/patient.glb` è un personaggio Mixamo**, e la licenza Mixamo
  non permette di ridistribuire il file grezzo: in un repository pubblico è una
  zona grigia. Il sostituto scelto è Rocketbox `Sports_Male_01`, MIT (vedi la
  specifica del rinnovo).
- **Il foglio dei codici si trascrive com'è**, anche dove sbaglia: 120048 è sia
  Marino sia Velletri, e C1901 «Stato febbrile» sta sotto la contaminazione.
  Chi compila ha in mano quel foglio. Le stranezze hanno una `nota` e il test le
  conosce.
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
- **`.rail-nav ul` azzera margini e rientri**, e batte `.sez-voci` per
  specificità: le sottovoci del binario si scrivono `.rail-nav .sez-voci`,
  e sul telefono si nascondono con lo **stesso** selettore. Con uno più
  debole tornano dentro la barra in basso, che diventa alta trecento punti.
  `tests/stili.test.mjs` lo presidia.
- **Niente maiuscoletto in nessun foglio, e niente `--mono`/`--disp`**: i
  due nomi non esistono più. Le scritte del LIFEPAK e del cartellino sono
  in maiuscolo nel testo, come sullo schermo vero, non per una regola.
  `tests/faccia.test.mjs` legge tutti i fogli della cartella e gli stili
  in linea dei moduli. Le stringhe che erano scritte in minuscolo perché
  il CSS le alzava («prima di toccarlo») sono state riscritte: una nuova
  etichetta si scrive già con la maiuscola.
- **Per provare in locale `python3 -m http.server` non basta più**: la sua
  coda di connessioni è di cinque, e quando Chrome chiede i quindici moduli
  di `main.js` insieme qualcuna viene resettata. Il modulo che manca non dà
  errore: la pagina resta bianca. `servi.py` è lo stesso server con la
  coda a 128. Su GitHub Pages il problema non c'è.

---

- **Ogni file JS o CSS nuovo va nella cache di `sw.js`, e ogni foglio
  nuovo in `index.html`.** `tests/sw.test.mjs` lo controlla: senza, il
  modulo arriva solo dalla rete, e offline la pagina si rompe.
- **Il cartellino parla coi codici della scheda.** In `data/cartellini.js`
  ogni caso dichiara `luogo` (la lettera, `data/luoghi-evento.js`) e
  `classe` (C01…C20): il giudizio di sintesi si compone da lì, e il test
  lo rilegge con `leggiSintesi`. Il `motivo` è la nota della centrale in
  stampatello, che sul tablet sta nelle note dello SCENARIO; `vede` (SI,
  NO o trattino) è «Vede accaduto», spesso vuoto anche sul tablet vero.
- **Il cartellino d'esempio del tablet non è una missione**, e non deve
  diventarlo: chi legge la guida conoscerebbe la chiamata prima di
  partire. `tests/cartellini.test.mjs` lo controlla.
- **Sotto gli 820 punti, dentro la cornice, il cartellino non si vede**:
  c'è il bottone che lo apre, col giudizio di sintesi sopra. A schermo
  pieno è un `<dialog>` con «Chiudi» in testa (in fondo, `showModal()` ci
  metteva il fuoco e il foglio si apriva già scorso alla fine) e si
  chiude da solo a ogni cambio d'indirizzo: su iOS il gesto indietro è
  la cronologia, non la chiusura del dialogo.
- **Le classi del LIFEPAK (`lp-*` in `lifepak.css`) non si riusano nei
  fogli delle pagine.** `lifepak.css` carica dopo e vince in silenzio:
  `.lp-riga` delle schede sotto il monitor diventava la griglia da 10 px
  dei riquadri. Le schede usano `sch-*`, e `tests/stili.test.mjs` vieta a
  `bordo.css` di cominciare una regola con una classe di `lifepak.css`.
- **I rimandi interni del manuale (`[capitolo 10](#10)`) diventano
  `#/studio/cap-10`** in `renderMarkdown`: col routing su hash `#10`
  sarebbe una pagina chiamata «10», e si finiva sul Turno.
  `tests/capitoli.test.mjs` controlla che ogni rimando arrivi a un
  capitolo che c'è.
- **Il capitolo ha il titolo in `h1`, e le sezioni salgono di un
  livello** (`renderMarkdown(testo, { alza: 1 })`: `###` → `h2`); la
  classe `.prose.capitolo` le tiene della misura di prima.
- **Uno spiraglio sotto la testata lascia vedere le righe**: la barra
  appiccicata dei codici si ferma qualche punto PIÙ IN ALTO della
  testata, non più in basso — la testata le sta sopra.
- **Gli scostamenti per il telefono stanno nel foglio del modulo**, non
  in `mobile.css`, che tiene solo le regole del tocco.
- **`.dbox > .t`, non `.dbox .t`**: i tempi della linea del tempo negli
  scenari sono `span.t`, e il selettore discendente li faceva diventare
  titoli.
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
- **Il fatto che fa nascere una decisione sta nel titolo del foglio**
  (`decisione.evento.testo`): il diario, dove è scritto, sta sotto il
  velo, e «Cosa fai?» da solo non dice davanti a cosa.
- **Sotto un `<dialog>` modale un avviso non si vede.** `toast()` mette
  il suo contenitore dentro il foglio aperto, se c'è: senza, il «Non
  ora» di una tessera toccata nel foglio del monitor finiva sotto il velo.
- **Un `<dialog>` si apre solo se è nella pagina**, e il router monta la
  vista dopo `render` — con la View Transition anche un fotogramma dopo.
  Il primo aggiornamento dell'intervento passa da `quandoInPagina`.
- **Niente gesto dal bordo per aprire il monitor**: su iPhone il
  trascinamento dal bordo sinistro è l'«indietro» di Safari.

## Cosa resta da fare

**Fatto in 1.7.0.** Il motore fisiologico a offese. Specifica e piano restano
come storia della decisione:

- `docs/superpowers/specs/2026-08-21-motore-fisiologico-offese-design.md`
- `docs/superpowers/plans/2026-08-21-motore-fisiologico-offese.md`

**Fatto in 1.8.0.** L'anamnesi a domande: il betabloccante di `shock-v3` si
scopre chiedendo la terapia **alla moglie**, che dal paziente esce solo una
risposta vaga. Specifica e piano restano come storia della decisione:

- `docs/superpowers/specs/2026-08-21-anamnesi-a-domande-design.md`
- `docs/superpowers/plans/2026-08-21-anamnesi-a-domande.md`

**Fatto in 1.8.1.** Il monitor mostra i tre parametri che misura davvero — HR,
SpO2, NIBP. CO2 e temperatura erano riquadri fermi a trattini perché nessuno
gliele passava; la temperatura sta fra le rilevazioni, dove la misuri. Le
rilevazioni ripetute lampeggiano e dicono da quanto ce l'hai.

**Fatto in 1.9.0 e 1.9.1.** I primi due scenari legacy convertiti,
`ipoglicemia-v3` e `incidente-v3`, e **`caso.diarioAzioni`**: il catalogo dice
cosa fai, il caso dice cosa trovi — la tessera di diabetico nel portafogli, il
segno della cintura sul torace. Stessa impostazione di `effettiAzioni`.

**Fatto in 1.10.0.** Il **gruppo C**, `sincope-v3` e `ictus-v3`: i due casi in
cui i parametri stanno bene e il prezzo dell'errore sta altrove. Nella sincope è
fisico — `posizione-seduta` toglie ritorno venoso, la pressione va a 72/45 e la
coscienza a V, e la seconda sincope non è un copione ma il calcolo. Nell'ictus è
il tempo e l'informazione: `caso.esordio` porta i minuti nella pagella, e
`core/ragguaglio.js` confronta le voci del ragguaglio modello con quello che hai
davvero raccolto. Chi fa 21/21 di pagella può avere in mano metà del ragguaglio,
ed è la lezione. Specifica e piano restano come storia della decisione:

- `docs/superpowers/specs/2026-08-21-casi-senza-fisiologia-design.md`
- `docs/superpowers/plans/2026-08-21-casi-senza-fisiologia.md`

**Fatto in 1.11.0.** L'asse dell'allarme e la prima metà del **gruppo A**,
`cocaina-v3`: un iperadrenergico a cui non manca niente — 152 di frequenza, 153
di massima, midriasi, cute sudata e saturazione 98, che è la prova contraria
all'ipossia e bisogna andarsela a prendere. Nessun antidoto da dare: l'ambiente
calmo è il trattamento e si vede scendere il numero. La domanda sulle sostanze
rende solo **in disparte**: le risposte dell'anamnesi possono avere varianti
condizionate dai tag. Specifica e piano restano come storia della decisione:

- `docs/superpowers/specs/2026-08-21-tono-autonomo-design.md`
- `docs/superpowers/plans/2026-08-21-tono-autonomo.md`

**Fatto in 1.12.0.** Il **giudizio clinico**: le indicazioni con la fonte, il
tempo buttato, e il sospetto sulle diciassette classi ARES. Il test
«quello che un caso chiede, il giudizio lo approva» in `tests/casi.test.mjs` è
il pezzo che ripaga: se un caso pretende un gesto che il giudizio considera
superfluo, uno dei due è sbagliato, e si scopre prima che lo impari un
volontario. Specifica e piano restano come storia della decisione:

- `docs/superpowers/specs/2026-08-22-giudizio-clinico-design.md`
- `docs/superpowers/plans/2026-08-22-giudizio-clinico.md`

**Fatto in 1.13.0.** **A2, la dotazione**: i presidi veri con le loro misure
— sei cannule di Guedel col colore della check-list, quattro sondini di
aspirazione, quattro agocannule, cinque presidi dell'ossigeno — generati da
`data/presidi.js` e giudicati dalle indicazioni come qualsiasi altro gesto. La
palette mostra una riga per famiglia e apre le misure al tocco, che su un
telefono è la differenza fra sei righe e quindici. E la bombola si consuma: il
flusso, che era un numero nell'etichetta, adesso costa litri, e il debriefing
dice quanti ne restano e per quanti minuti di trasporto bastano. Specifica e
piano restano come storia della decisione:

- `docs/superpowers/specs/2026-08-22-dotazione-presidi-design.md`
- `docs/superpowers/plans/2026-08-22-dotazione-presidi.md`

**Fatto in 1.15.0.** La squadra vera e la valutazione che insegna. Un'azione
dichiara `servono` — quante persone occupa — e le sei manovre che non si
fanno da soli ne prendono due; i DPI li mette l'equipaggio. Al sanitario si
riferisce un quadro, non si danno ordini, e si può partire senza infermiere:
lì `richiedi-automedica` è una mossa vera e il medico arriva quando arriva.
La pagella non toglie più punti per il tempo — lo paga la fisiologia, che
c'è già — e quando un presidio è sbagliato il banco dice quale andava usato,
dedotto dalle regole delle famiglie invece che scritto a mano. `core/sequenza.js`
segnala le due inversioni che riguardano la sicurezza di chi soccorre: la
scena e i DPI prima di toccare. Specifica e piano restano come storia della
decisione:

- `docs/superpowers/specs/2026-08-22-squadra-e-valutazione-design.md`
- `docs/superpowers/plans/2026-08-22-squadra-e-valutazione.md`

Due scostamenti dal piano, decisi durante l'esecuzione e verificati:

- **il timer della squadra non scorre con un `setInterval`**: l'orologio è a
  turni e il numero era corretto, era la frase a mentire. Vedi la trappola
  sopra.
- **l'alternativa dentro una famiglia è la prima INDICATA in ordine di
  catalogo**, e dentro l'ossigeno il catalogo va dal flusso più leggero al
  più pesante: al reservoir sbagliato il banco risponde «occhialini», non
  «maschera semplice» come ipotizzava il piano. È la lezione giusta — il
  presidio più leggero che bastava — ma non è quello che il piano si
  aspettava.

**Fatto in 1.16.0.** La lobby e il tablet di bordo. `#/simulazioni` non fa
più due cose insieme: è una lobby dove si sceglie l'assetto — equipaggio,
esame, e i filtri del sorteggio — e si parte senza sapere cosa arriva. Il
motore a domande sta in `#/scenari`, e la riga che lo richiama porta il
numero di quelli rimasti, quindi sparirà da sola. Il cartellino di CO118 si
legge dentro la cornice del Toughpad, e ce l'hanno tutti e sette i casi, non
due. Specifica e piano restano come storia della decisione:

- `docs/superpowers/specs/2026-08-22-lobby-e-tablet-design.md`
- `docs/superpowers/plans/2026-08-22-lobby-e-tablet.md`

**Il rinnovo (dicembre 2026)** viene prima di tutto il resto. Il modello è un
«simulatore di volo» del soccorritore: **il turno in ambulanza al centro** — il
tablet suona, la missione, l'intervento, la Centrale, la scheda coi codici veri, il
rientro, la missione dopo — e intorno Bordo (gli strumenti veri), Manuale ed
Esercizi. La faccia nuova a carta e inchiostro è approvata sul prototipo. **Niente
progressi salvati** finché non c'è un'app o un accesso: Safari cancella i dati dei
siti dopo sette giorni senza visite. L'app per iPhone è rinviata. Il manuale
riscritto e i codici sono già fatti. Specifica e ordine delle fasi:

- `docs/superpowers/specs/2026-12-12-rinnovo-design.md`

**Fatte le fasi 1 e 2 (12 dicembre 2026): sono la 2.0.0, pubblicata il 12
dicembre** (commit 2d0b2f0 e 190533f, verificata su GitHub Pages). La faccia nuova sui token e il guscio a quattro sezioni
(fase 1), poi i moduli uno a uno (fase 2): il manuale a due pagine con
l'indice per parti e il rimando alle missioni; Bordo con il tablet e la
guida al giudizio di sintesi, il LIFEPAK da toccare e il foglio dei codici
con la ricerca; Esercizi con le carte, i ritmi e gli scenari a domande; il
debriefing coi titoli veri. `modules.css` non c'è più. Piani, con gli
scostamenti trovati provando:

- `docs/superpowers/plans/2026-12-12-guscio-e-faccia.md`
- `docs/superpowers/plans/2026-12-12-moduli-faccia-nuova.md`

**Fatta la fase 3 (12 dicembre 2026): è la 2.1.0, pubblicata il 12
dicembre** (commit aa69090, verificata su GitHub Pages; manca la prova
vera su iPhone, che fa l'autore). L'intervento da telefono: le domande bloccanti in un
foglio modale che sale dal basso, il monitor in una striscia incollata in
testa che apre il LIFEPAK intero, il cartellino a bottone sotto i 600
punti. Con questa sono chiusi tutti e tre i difetti di agosto. Piano, con
gli scostamenti:

- `docs/superpowers/plans/2026-12-12-intervento-da-telefono.md`

Prossimo: la fase 4, il turno — ha bisogno di una specifica sua prima
del piano (lo dice la specifica del rinnovo).

**Da far decidere all'autore** (lasciato com'era): sul LIFEPAK di Bordo la
fibrillazione e l'asistolia mostrano la frequenza a trattini e non fanno
suonare l'allarme, perché il monitor conta solo i QRS. Il manuale del
LIFEPAK in `tmp/lifepack15` è in foto, non in testo: se il dispositivo vero
allarma in asistolia (frequenza 0) o in FV, va cambiato `monitor.js`.

La **scheda ARES compilabile** — le diciassette classi nascono in 1.12.0 e
servono lì — entra nel turno, a fine missione. L'**inventario sfogliabile** dello
zaino e dell'ambulanza, che pesca dalla stessa check-list da cui vengono i
presidi, va in Bordo e serve al ripristino dopo il rientro. Poi le **carte di
ripasso** rifatte.

Restano anche i cinque scenari: la seconda metà del
gruppo **A** — anafilassi, anticoagulante — e il gruppo **B** — bpco,
schiacciamento, arresto (tre meccanismi che il motore non ha). Ognuno ha la sua
specifica da scrivere.

- **BLS-D, triage, manovre**: moduli non ancora scritti. Le fonti ci sono tutte e gli
  agganci stanno in `tmp/testi/FONTI.md`: il BLS-D si scrive sul capitolo 4 delle ERC
  2025, il triage START sul Bolognin (:8630-8660, le quattro domande per esteso).
- **Arresto durante lo scenario** nel motore vecchio (nel v2 c'è già).
- **Cinque scenari legacy** ancora da portare sul motore a tempo: mezzo gruppo A
  (anafilassi, anticoagulante) e il gruppo B.
- **`ragguaglioVoci` sui quattro casi già scritti**: chi non le dichiara non vede
  il riquadro del confronto, e va bene così. Si aggiungono toccando quel caso.

Account e sincronizzazione: non adesso. I progressi tornano solo con l'app o con
un accesso a registrazione, e ognuno avrà la sua specifica (decisione 1b del
rinnovo).
