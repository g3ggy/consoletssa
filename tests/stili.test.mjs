/* Controlli sui fogli di stile.

   I test di questo progetto girano senza DOM, quindi qui non si misura
   davvero un rendering: si legge il CSS come testo e si controlla che
   certe regole ci siano o non ci siano. È un controllo indiretto, e va
   preso per quello che è — ma tutto quello che guarda sono difetti veri,
   trovati usando la console su un iPad e su un telefono, e un test
   testuale basta a impedire che tornino:

   · il numero di versione, che spariva proprio da telefono;
   · l'iPad in verticale — 834 punti — che finiva sotto la soglia dei 900
     e prendeva il layout pensato per il telefono;
   · il canvas con l'altezza in percentuale, che su Safari faceva crescere
     il monitor senza fine;
   · la barra delle categorie che si spostava sotto il dito. */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const css = (nome) => readFileSync(new URL(`../assets/css/${nome}`, import.meta.url), 'utf8');
const FOGLI = readdirSync(new URL('../assets/css/', import.meta.url))
  .filter((f) => f.endsWith('.css')).sort();

/** I blocchi `@media` di un foglio, col loro contenuto. */
function blocchiMedia(testo) {
  const blocchi = [];
  const re = /@media([^{]+)\{/g;
  let m = re.exec(testo);
  while (m) {
    // si conta a graffe per prendere il blocco intero, annidati compresi
    let profondita = 1;
    let i = m.index + m[0].length;
    while (i < testo.length && profondita > 0) {
      if (testo[i] === '{') profondita += 1;
      if (testo[i] === '}') profondita -= 1;
      i += 1;
    }
    blocchi.push({ condizione: m[1].trim(), corpo: testo.slice(m.index + m[0].length, i - 1) });
    re.lastIndex = i;
    m = re.exec(testo);
  }
  return blocchi;
}

test('il numero di versione non si nasconde sugli schermi piccoli', () => {
  /* Serve proprio a chi legge da telefono: è così che un collega capisce
     se ha la copia aggiornata o una vecchia rimasta nella cache. Se una
     media query lo manda in `display: none`, il numero non lo vede
     nessuno di quelli a cui serve. */
  const testo = css('app.css');
  blocchiMedia(testo)
    .filter((b) => /max-width/.test(b.condizione))
    .forEach((b) => {
      b.corpo
        .split('\n')
        .filter((r) => /display:\s*none/.test(r))
        .forEach((r) => {
          /* Conta solo se a sparire è il contenitore intero. Nascondere
             un pezzo interno — la data accanto al numero, che su una riga
             sottile non ci sta — è un'altra cosa, e va bene. */
          const selettori = r.split('{')[0].split(',').map((x) => x.trim());
          const spariti = selettori.filter((x) => ['.rail-foot', '.versione', '.rail-foot .versione'].includes(x));
          assert.equal(spariti.length, 0,
            `«${b.condizione}» nasconde la versione: ${spariti.join(', ')}`);
        });
    });
});

test('nessun canvas prende l\'altezza in percentuale', () => {
  /* Il difetto che ha mangiato un pomeriggio: `.lp-onda` aveva
     `height: 100%` dentro un contenitore con la sola `min-height`. Una
     percentuale contro un'altezza indefinita vale `auto`, e `auto` per un
     canvas è la sua altezza INTRINSECA — l'attributo `height`, che
     `createCanvasHost` moltiplica per il rapporto di pixel dello schermo.
     Su un Retina raddoppia a ogni fotogramma: il monitor cresceva
     all'infinito. Chrome risolve la percentuale e nasconde il problema,
     Safari su iPad no.

     L'unica eccezione è il canvas di three.js: `#stage` ha un
     `aspect-ratio`, quindi la sua altezza è definita e la percentuale si
     risolve davvero. */
  const AMMESSI = ['#stage canvas'];
  FOGLI.forEach((nome) => {
    css(nome).split('\n').forEach((riga) => {
      if (!/canvas|\.lp-onda/.test(riga)) return;
      if (!/height:\s*\d+%/.test(riga)) return;
      const selettore = riga.split('{')[0].trim();
      assert.ok(AMMESSI.includes(selettore),
        `${nome}: «${selettore}» dà al canvas un'altezza in percentuale`);
    });
  });
});

test('la barra delle categorie sta ferma sotto il dito', () => {
  /* Due fastidi segnalati sul mezzo, che sono lo stesso fastidio: la
     barra che si sposta mentre cerchi un gesto. Il contatore delle azioni
     rimaste cambia da 8 a 7 e senza larghezza minima accorcia il tab,
     spostando tutti quelli dopo; e un trascinamento verticale sulla barra
     scappava al pannello e alla pagina sotto. */
  const testo = css('intervento.css');
  const barra = /\.palette-tabs \{([^}]*)\}/.exec(testo)?.[1] || '';
  assert.match(barra, /position:\s*sticky/, 'la barra delle categorie non è ancorata in cima');
  assert.match(barra, /touch-action:\s*pan-x/, 'un trascinamento verticale sulla barra scappa al pannello');

  const pasticca = /\.pcat i \{([^}]*)\}/.exec(testo)?.[1] || '';
  assert.match(pasticca, /min-width/, 'il contatore non ha larghezza minima: il tab si accorcia e i vicini si spostano');
});

test('sui dispositivi tattili i campi di testo non scendono sotto i 16px', () => {
  /* Sotto quella soglia Safari su iPhone e iPad ingrandisce la pagina
     appena tocchi il campo, e non torna indietro da solo. I campi del
     progetto stavano a 13 e 15px: capitava con la ricerca del manuale,
     quella delle azioni e il selettore del sospetto. */
  const testo = css('mobile.css');
  const tattile = blocchiMedia(testo).find((b) => /pointer:\s*coarse/.test(b.condizione));
  assert.ok(tattile, 'manca il blocco per i dispositivi tattili');
  assert.match(tattile.corpo, /input[^{]*\{[^}]*font-size:\s*max\(\s*16px/,
    'i campi di testo possono ancora far ingrandire la pagina su iOS');
});

test('il tablet in verticale non prende il layout del telefono', () => {
  /* Un iPad da 11 pollici in verticale è largo 834 punti. Finché le due
     colonne dell'intervento partivano da 1080, lì dentro finiva tutto in
     una colonna sola: il monitor largo quanto lo schermo, il diario sotto
     la piega, e una pagina da tremila pixel da scorrere. */
  const testo = css('intervento.css');
  const dueColonne = blocchiMedia(testo)
    .filter((b) => /min-width/.test(b.condizione))
    .filter((b) => /\.int-corpo\s*\{[^}]*grid-template-columns/.test(b.corpo));

  assert.ok(dueColonne.length, 'nessuna media query mette l\'intervento a due colonne');

  const soglie = dueColonne.map((b) => Number(/min-width:\s*(\d+)px/.exec(b.condizione)?.[1]));
  const minima = Math.min(...soglie);
  assert.ok(minima <= 834,
    `le due colonne partono da ${minima}px: un iPad in verticale (834) resta in colonna singola`);
});

test('il buco dello schermo del tablet resta dove è stato misurato', () => {
  /* Le quattro percentuali vengono dal PNG, contate pixel per pixel. Se
     qualcuno le ritocca a occhio il cartellino esce dalla cornice, e da
     un foglio di stile non si vede: da qui sì. Per questo stanno nel
     CSS e non in uno stile in linea dentro il JavaScript. */
  const testo = css('bordo.css');
  const m = /\.tablet-schermo\s*\{([^}]*)\}/.exec(testo);
  assert.ok(m, '.tablet-schermo non esiste in bordo.css');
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
  const testo = css('bordo.css');
  assert.match(testo, /\.tablet-apri\s*\{[^}]*display:\s*none/,
    'il bottone deve partire nascosto');
  const stretti = blocchiMedia(testo).filter((b) => /max-width:\s*819px/.test(b.condizione));
  assert.ok(stretti.some((b) => /\.tablet-apri/.test(b.corpo)),
    'nessuna regola mostra il bottone sotto gli 820px');
});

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

test('sul telefono le sottovoci non entrano nella barra in basso', () => {
  /* Le sottovoci del binario si nascondono sul telefono, dove salgono in
     testa alla pagina. Se la regola che le nasconde è meno specifica di
     quella che le dispone, vince la seconda: la barra in basso diventa
     alta trecento punti e copre mezza pagina. Successo davvero. */
  const testo = css('app.css');
  const base = /([^}\n]*\.sez-voci)\s*\{[^}]*display:\s*grid/.exec(testo)?.[1]?.trim();
  assert.ok(base, 'manca la regola che dispone le sottovoci');
  const telefono = blocchiMedia(testo).find((b) => /max-width:\s*900px/.test(b.condizione));
  const nascoste = telefono.corpo.split('\n')
    .filter((r) => /display:\s*none/.test(r))
    .flatMap((r) => r.split('{')[0].split(',').map((x) => x.trim()));
  assert.ok(nascoste.includes(base), `sul telefono «${base}» non è nascosta con la stessa specificità`);
});

test('le classi delle schede di bordo non ricalcano quelle del LIFEPAK', () => {
  /* lifepak.css si carica DOPO bordo.css: una regola di bordo che inizia
     con una classe già definita dallo schermo (.lp-riga) perde in silenzio,
     e in più quella dello schermo cade su tutte le altre pagine. Una regola
     che parte da una classe di pagina (.lp-pagina .lp-onda) va bene. */
  const definite = new Set(css('lifepak.css').match(/\.[a-z][\w-]*/gi));
  const bordo = css('bordo.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const prime = [...bordo.matchAll(/(?:^|[}\n])\s*([^@{}\n][^{}]*)\{/g)]
    .flatMap((m) => m[1].split(',').map((sel) => /^\s*(\.[a-z][\w-]*)/i.exec(sel)?.[1]))
    .filter(Boolean);
  const doppie = [...new Set(prime.filter((c) => definite.has(c) && c !== '.lp-pagina'))];
  assert.deepEqual(doppie, [], `bordo.css riusa classi di lifepak.css: ${doppie.join(', ')}`);
});

test('nessun foglio di stile contiene una recinzione di codice', () => {
  /* Tre apici inversi incollati dal piano si attaccano al selettore
     seguente e la regola cade senza errori. */
  for (const f of readdirSync(new URL('../assets/css/', import.meta.url))) {
    assert.ok(!css(f).includes('```'), `${f} contiene una recinzione di codice`);
  }
});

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
