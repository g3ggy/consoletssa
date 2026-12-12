# Il rinnovo — specifica

Dicembre 2026. Dopo tre mesi di fermo l'autore riapre la console e la boccia: «obsoleta,
meccanica, brutta». Chiede tre cose precise — un manuale che non sembri un quaderno di
appunti, l'uso del materiale 118 che ha raccolto, un corpo 3D fatto bene — e per il resto
di trovare un senso e rinnovare tutto.

Prototipo della nuova faccia (quattro schermate da telefono, la ricerca dei codici funziona):
<https://claude.ai/artifact/BFfUVFAbCiZ7GC2hj51KeV> — **la faccia è approvata** (12 dicembre).
La struttura no: la pagina «Oggi» del prototipo è superata dal turno (decisione 1).

---

## Cosa non va, visto da telefono

- **L'aspetto è da terminale.** Fondo quasi nero, verde fosforo e rosso, etichette in
  maiuscoletto spaziato, monospazio per le didascalie, pillole dappertutto, un tracciato
  ECG decorativo in testa a ogni pagina. Tre font da Google (Barlow Condensed, IBM Plex
  Mono, Inter). È lo stile «cruscotto generato», e stanca dopo due schermate.
- **Sei sezioni senza gerarchia.** Studio, Corpo, Monitor, Simulazioni, Ripasso,
  Progressi stanno tutte sullo stesso piano della barra in basso. Non si capisce da dove
  si parte né cosa si fa oggi.
- **Il gergo di chi lo costruisce finisce sullo schermo.** «Il banco vecchio, a otto
  passi», «scatola 1», «tracciato didattico, non diagnostico», e nel debriefing le
  righe del libro di riferimento e «ASSUNZIONE NOSTRA».
- **Il manuale si presentava come appunti di una lezione**, con l'autore del libro e le
  pagine citate. *Sistemato in questa sessione, vedi sotto.*
- **Il corpo 3D è un manichino Mixamo.** Brutto, e con una licenza che non permette di
  ridistribuire il file grezzo: in un repository pubblico è una zona grigia.
- **I tre difetti dell'intervento da telefono** lasciati ad agosto: il cartellino monco
  dentro la cornice, la colonna lunghissima, le domande bloccanti che finiscono fuori
  schermo. In più il monitor deborda in orizzontale a 390 punti.

---

## Le decisioni

### 1. Il turno al centro

**Cambio di direzione del 12 dicembre.** L'autore indica come modello
servicedesk-simulator.com, «il simulatore di volo per l'help desk»: apri la pagina e in
meno di un minuto hai il primo ticket in mano, dentro una replica degli strumenti veri
del mestiere. La console fa la stessa cosa per il soccorritore: **un turno in
ambulanza**, realistico e coinvolgente. Lo studio resta, ma gira intorno al turno invece
di stargli accanto. Le quattro sezioni Oggi, Studia, Allenati, Consulta del primo giro
sono superate.

**Il turno** (apertura, `#/turno`). Un bottone solo, «Inizia il turno». Si parte dalla
sede; il tablet di bordo suona e arriva la missione col cartellino di CO118; si parte;
sul posto c'è l'intervento col motore che esiste già — squadra, palette, anamnesi,
LIFEPAK; poi la comunicazione con la Centrale e la destinazione, con i codici veri del
foglio (struttura, reparto); la scheda a fine missione — classe, condizione,
prestazioni, giudizio di sintesi — confrontata con quello che è successo davvero; il
rientro e il ripristino: la bombola che si è consumata, lo zaino. Poi suona la
missione dopo. **Un turno sono tre missioni**, una ventina di minuti l'una, e ci si può
fermare dopo ognuna. Alla fine il **rapporto di fine turno**: per ogni missione cosa è
andato, cosa no e quanto è costato. Si può condividere (foglio di condivisione del
telefono), non si salva.

Due fatti confermati dall'autore il 12 dicembre (non stanno nelle fonti estratte):

- **La destinazione la decide la Centrale.** L'equipaggio non sceglie l'ospedale: fa il
  ragguaglio, e la Centrale assegna la struttura (col codice del foglio). Nel turno
  questo diventa la meccanica: la Centrale decide **su quello che le hai riferito**. Il
  caso dichiara la destinazione giusta e le voci del ragguaglio che la determinano; se
  ne manca una, la Centrale decide con quello che ha, e il rapporto di fine turno lo
  fa vedere. `core/ragguaglio.js` sa già quali voci hai davvero raccolto. Quale
  struttura serve a quale quadro si scrive caso per caso, con la fonte.
- **Gli stati che l'equipaggio preme sul tablet**, in quest'ordine: partenza da
  postazione, arrivo sul posto, ripartenza dal posto, arrivo in struttura, libero, in
  postazione. Sono i bottoni del tablet nel turno, e i loro orari finiscono nelle
  MOVIMENTAZIONI del cartellino, come nelle foto.

**Bordo** (`#/bordo`). Gli strumenti veri, da toccare anche fuori dal turno, come le
console del simulatore di help desk: il tablet e il cartellino (con la guida alla
lettura), il LIFEPAK coi ritmi (`#/monitor`), il foglio dei codici con la ricerca
(`#/codici`, decisione 4). Dopo il rinnovo ci arrivano lo zaino e l'ambulanza
(l'inventario sfogliabile) e la scheda ARES, che il turno usa già.

**Manuale** (`#/studio`, `#/corpo`). I 36 capitoli e il corpo 3D. Dove un capitolo ha
una missione che lo mette alla prova, lo dice in fondo.

**Esercizi** (`#/esercizi`). Le prove brevi: le carte (`#/ripasso`), il riconoscimento
dei ritmi, gli scenari a domande (`#/scenari`) finché ne restano.

Rotte: `#/simulazioni` e `#/progressi` portano a `#/turno`; `#/intervento` resta,
perché una missione si può ancora aprire da sola (dal debriefing, dai link del
manuale). La lobby di `#/simulazioni` diventa l'assetto del turno: equipaggio ed esame,
che restano nell'indirizzo.

### 1b. Niente progressi, finché non c'è un posto dove tenerli

Safari cancella i dati di un sito dopo sette giorni senza visite (le app aggiunte alla
schermata Home ne sono escluse, ma non ci si può contare). Progressi che spariscono senza
avviso sono peggio di nessun progresso, e l'autore ha deciso: **via**, finché non arriva
l'app o un accesso con registrazione — ognuno con la sua specifica.

- Via la pagina Progressi, il «segna come letto», le scatole di Leitner, lo storico dei
  punteggi, la serie dei giorni (`markRead`, `gradeCard`, `dueCards`, `boxCounts`,
  `saveRun`, `recordRhythmAnswer`, `touchStreak` in `core/store.js`).
- Il ripasso pesca ogni volta un mazzo a caso; il turno è un'esperienza chiusa che si
  esaurisce in una sessione, ed è anche il modo giusto di pensarlo.
- In `localStorage` restano solo le **preferenze** (tema, suoni): perderle non costa
  niente.
- Al primo avvio della 2.0.0 la chiave dei progressi vecchi si cancella, così non
  restano dati fantasma.

### 2. La faccia: carta, inchiostro, un rosso solo

- **Fondo carta** `#F6F4EF`, superfici bianche, filetti `#E4E0D8`, inchiostro `#1B1E22`,
  secondario `#4B5259`, terziario `#646A71` (tutti ≥ 4,5:1 sul fondo).
- **Rosso CRI** `#C8202F` solo per l'azione principale e per gli allarmi. **Blu
  cartellino** `#1F4FA0` per i link e i dati da leggere (i codici).
- **Criticità** come sul cartellino vero: etichette piene bianco, verde, giallo `#F4D03F`,
  rosso, con la lettera dentro.
- **Font di sistema**: SF su iPhone, Roboto su Android, nessun download. Il testo del
  manuale in `ui-serif` (New York su iPhone, Georgia altrove), a 18 px. I numeri con
  `tabular-nums`. Via Google Fonts: è anche una richiesta di rete in meno a ogni
  apertura, e un servizio esterno in meno.
- **Niente maiuscoletto spaziato, niente monospazio decorativo, niente tracciato in
  testa.** Le etichette sono frasi normali. Le scelte a due o tre voci sono un selettore
  segmentato; le liste sono liste, non file di pillole.
- **Lo scuro resta dove c'è uno schermo**: il LIFEPAK e i tracciati. Il tema scuro resta
  per i turni di notte, con la stessa struttura, ma non è più l'apertura: si segue
  `prefers-color-scheme`.
- **Barra in basso a quattro voci** — Turno, Bordo, Manuale, Esercizi — su telefono; sul computer le stesse quattro nel
  binario a sinistra, con le sottovoci aperte. Il numero di versione resta visibile a
  ogni larghezza (trappola già pagata).

### 3. Le parole sullo schermo

Ogni testo dell'interfaccia si riscrive per il volontario, non per chi sviluppa:
niente «banco», «motore», «scatola N», «tracciato didattico». La regola dei dati resta:
`fonte` accanto alle costanti e alle indicazioni serve a chi sviluppa e **non si mostra**.
*Le tre righe del debriefing e quella della palette che la mostravano sono già tolte.*

### 4. Il foglio dei codici (in Bordo)

- **Codici della scheda** — `data/codici-soccorso.js`, già scritto e collaudato:
  strutture (36, col doppio 120048 di Marino e Velletri com'è sul foglio), reparti,
  prestazioni, dinamiche, condizioni cliniche C0101…C2001 legate alle classi di
  `classi-patologia.js`. Una casella di ricerca che piega gli accenti e ignora i punti
  dei codici («93593» trova 93.59.3), filtro per sezione, risultato in lista. Il
  prototipo lo mostra funzionante.
- **Come si legge il cartellino** — la replica annotata: il giudizio di sintesi è
  luogo + classe + criticità (`SC01G` = strada, traumatica, giallo). I codici del luogo
  vengono dalla scheda ARES (Casa K, Strada S, Impianti lavorativi L, Scuole Q, Uffici P,
  Impianti sportivi Y, Altri luoghi Z), la criticità da B/V/G/R.

### 5. Il cartellino come quello vero

Le tre foto del Toughpad (`~/Downloads/118/`) mostrano sezioni che la replica non ha:
il giudizio di sintesi a tre caselle con la criticità in giallo, lo SCENARIO con le note
della centrale in stampatello abbreviato («113 RIF», «FLC ARTI SUP»), ALLERTAMENTI MEZZO
con gli orari di invio e accettazione, MISSIONI e MOVIMENTAZIONI. La replica le prende
tutte, **con dati inventati**: le foto contengono un indirizzo e coordinate reali e numeri
di operatori, e non entrano nel repository.

### 6. L'intervento da telefono

- **Le domande bloccanti salgono sopra tutto**: un foglio dal basso su uno sfondo
  velato, `role="dialog"` con `aria-modal`, il fuoco dentro. Non si può scorrere via.
- **Il monitor diventa una striscia fissa** in testa con FC, SpO₂ e PA (quello che il
  monitor misura davvero), e il LIFEPAK intero si apre al tocco in un foglio a tutto
  schermo. Scelta al posto del cassetto laterale pensato ad agosto: su 390 punti un
  cassetto di lato copre il diario, mentre la striscia tiene i numeri sempre in vista e
  non ruba spazio. Il tocco sul bordo resta possibile per aprire il foglio.
- **Il cartellino nella cornice, sotto i 600 punti, è solo un bottone** «Cartellino» in
  testa all'intervento. La cornice del Toughpad si vede dove c'è spazio.

### 7. Il corpo 3D

**Microsoft Rocketbox, `Sports_Male_01`** — licenza MIT (verificata nel repository),
uomo adulto in costume da bagno, torace e addome scoperti, 7.400 triangoli, texture
fotografiche, 80 ossa Biped. Il percorso, tutto in Blender senza interfaccia:

1. importare l'FBX, rinominare le ossa Biped nei nomi Mixamo (`Bip01 Spine1` →
   `mixamorig:Spine1`…), così `corpo.js` e `anatomy.js` restano come sono;
2. texture a 1024 px in JPEG, materiali rifatti come Principled;
3. cancellare la scritta sul costume (sembra un marchio);
4. esportare `assets/models/patient.glb` (stima 1–1,5 MB) e la nota di licenza MIT
   accanto;
5. ricalibrare gli scostamenti di `anatomy.js` guardando il modello: lo scheletro Biped
   non ha le ossa negli stessi punti di quello Mixamo, e il riposo è in A, non in T.

La versione femminile (`Sports_Female_01`) e gli organi dentro un corpo trasparente
(HuBMAP, CC BY 4.0, da decimare) sono un passo dopo, se il primo regge.

Scartati: MakeHuman/MPFB2 (bello da parametrizzare, ma l'aspetto è meno realistico),
le scansioni di Sketchfab (vestiti, scaricamento con account), RenderPeople e lo
standard di Sketchfab (non ridistribuibili), SMPL (solo non commerciale).

### 8. Il manuale — fatto

Riscritto da cima a fondo come manuale: via l'origine del testo, le lezioni, gli
aneddoti attribuiti, l'autore e le pagine del libro, il tono da esame, le emoji; gli
episodi restano come «Un caso reale». Il contenuto clinico è quello di prima, i 36
capitoli e le loro ancore pure (le carte e il corpo ci puntano). Il capitolo 35 si
chiama ora «Due approfondimenti: schiacciamento e anafilassi».
`tests/manuale.test.mjs` impedisce che le parole da appunti tornino.

**Passaggi da far verificare all'autore** — lasciati com'erano, perché il contenuto
clinico non si corregge a memoria:

- 7.2: «l'anatomopatologo è il medico legale» — sono due specialità diverse;
- 5: la frequenza respiratoria normale è 12-16, tachipnea sopra 24, bradipnea sotto 9:
  17-24 e 9-11 restano senza nome;
- 11.8: «resistenza attiva alla chiusura» delle palpebre nella forma non organica —
  probabilmente all'apertura;
- 24: «allergia all'uovo o alla soia, controindicazione al propofol» — non sta nelle
  fonti estratte;
- 32, caso 2: una sistolica intorno a 75 gestita facendo sedere la paziente, senza
  allertare, contro la soglia PA < 90 del caso 3 e della domanda 21;
- 32, caso 5: il meccanismo dell'ipoglicemia da alcol (picco e poi risposta
  insulinica) andrebbe confrontato con le fonti.

### 9. L'app per iPhone — rinviata

**Rinviata il 12 dicembre**: per ora si resta sul web, che arriva a tutti (anche ai
colleghi con Android), si aggiorna subito e non costa niente. L'app torna in discussione
insieme ai progressi (decisione 1b). Le scelte tecniche qui sotto restano valide per
quando servirà.

La console resta un sito: l'app è un **guscio nativo che la contiene**, non una
seconda copia da mantenere. Un progetto Xcode in `ios/`, SwiftUI con una sola
`WKWebView` a tutto schermo.

- **I file arrivano dal bundle, non dalla rete.** Entrano come riferimenti a cartella
  (le cartelle blu di Xcode) `index.html`, `manifest.webmanifest`, `assets/`,
  `content/`, `vendor/`: gli stessi file che serve GitHub Pages, nessuna copia.
  **Mai `tmp/`** (i PDF dei manuali, che non sono nostri), né `tests/` o `docs/`.
- **Uno schema suo, `tssa://`**, servito da un `WKURLSchemeHandler` con i tipi MIME
  giusti. È lo stesso motivo per cui in locale serve `python3 -m http.server`: da
  `file://` i moduli ES, l'import map e il `fetch` del manuale non partono.
- **Niente service worker nell'app**: WKWebView non li regge fuori dai domini
  vincolati, e non servono — i file sono già sul telefono. `main.js` registra il
  worker solo su `http(s)`, quindi non va toccato. Il numero di versione resta quello
  di `versione.js`; nell'app si aggiorna con una build nuova.
- **I progressi dell'app e quelli del sito sono separati**: `localStorage` sta in due
  posti diversi, Safari e l'app. Sincronizzarli è fuori perimetro, come gli account.
- **Le zone sicure** (tacca, isola, barra home) le gestisce il CSS con
  `env(safe-area-inset-*)`: `viewport-fit=cover` c'è già. Va rispettato dalla fase 1 in
  poi, così l'app non chiede ritocchi alla grafica.
- Verticale su iPhone, tutte le orientazioni su iPad.

**Come arriva ai colleghi** — è una scelta dell'autore, non tecnica:

- con un Apple ID gratuito l'app si installa solo sul proprio iPhone, scade dopo sette
  giorni e conta fra le tre app installabili così;
- per i colleghi serve TestFlight, cioè l'Apple Developer Program (99 € l'anno);
- l'App Store è possibile ma non scontato: Apple respinge le app che sono «solo un sito
  impacchettato» (linea guida 4.2). Il banco a tempo, il corpo 3D e il funzionamento
  senza rete aiutano; un avviso che è materiale di studio, non uno strumento clinico,
  serve comunque;
- intanto la strada gratuita c'è già: dal sito, Safari → Condividi → «Aggiungi alla
  schermata Home» apre la console a tutto schermo, senza barra. Il manifest va portato
  ai colori nuovi nella fase 1.

---

## In che ordine

Ogni fase ha il suo piano e il suo rilascio.

1. **Guscio e faccia** — token, font di sistema, barra a quattro (Turno, Bordo,
   Manuale, Esercizi), tema notte, zone sicure, manifest coi colori nuovi; via i
   progressi (decisione 1b). Si vede subito su tutto, e il resto si costruisce sopra.
2. **I moduli uno a uno** con la faccia nuova e le parole riscritte: Manuale e corpo,
   Bordo (LIFEPAK, foglio dei codici, guida al cartellino), Esercizi, debriefing.
3. **L'intervento da telefono**: foglio bloccante, striscia del monitor, cartellino a
   bottone. Il cuore del turno deve reggere su 390 punti prima di costruirci sopra.
4. **Il turno**: la catena delle missioni, il cartellino fedele, la Centrale e la
   destinazione, la scheda coi codici veri, il rientro e il ripristino, il rapporto di
   fine turno.
5. **Il corpo nuovo**: Rocketbox, poi eventualmente gli organi.

Le fasi 1 e 2 insieme cambiano la faccia di tutto: escono come **2.0.0**. La 4 è la
console nuova davvero, e ha bisogno di una specifica sua prima del piano.

## Riferimento tecnico: Modern Web Guidance

Le guide di Chrome, Edge, Firefox e MDN per l'HTML, il CSS e il JS di oggi
(<https://github.com/GoogleChrome/modern-web-guidance>, Apache 2.0), segnalate
dall'autore. Si consultano **prima** di scrivere un componente, invece di rifarlo a
memoria con schemi vecchi. Quelle che servono a questo rinnovo:

- fase 1: `navbar`, `tabs`, `dark-mode`, `browser-ui-theming`, `respect-os-text-scale`
  (la dimensione del testo scelta nelle impostazioni dell'iPhone), `typography`,
  `improve-text-layout-and-legibility`, `same-document-transitions` (il passaggio fra
  sezioni), `install-web-app`;
- fase 3: `dialog`, `animate-to-from-top-layer`, `prevent-page-scroll-under-modal-dialog`
  — il foglio bloccante diventa un `<dialog>` nativo aperto con `showModal()`, che il
  fuoco e lo sfondo inerte li dà già;
- fase 4: `persistent-toast-notifications` (il tablet che suona),
  `detect-initial-visibility-state` (la trappola di Chrome in secondo piano);
- fase 5: `large-scene-rendering`, `interactive-content-in-3d-scenes`.

**Supporto dei browser** (scritto anche in `CLAUDE.md`): chi usa la console è su Safari
per iPhone. Si usa senza riserve quello che è *Baseline Widely available*; quello che è
solo *Newly available* si usa con un controllo e un ripiego leggero (meno di venti
righe, nessuna dipendenza), e se il ripiego non sta in venti righe non si usa.

## Collaudo

- I test di logica restano; si aggiungono quelli dei codici (fatto) e del manuale
  (fatto).
- `tests/stili.test.mjs` va aggiornato con i token nuovi e continua a presidiare le
  trappole già pagate: 16 px nei campi su tattile, altezze in pixel ai canvas, la fascia
  tablet da 820, la versione sempre visibile.
- Ogni fase si prova a 390 punti e su iPad in verticale prima di pubblicare.
