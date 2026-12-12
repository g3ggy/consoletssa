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
   sceglie la prima opzione per sbaglio. Il fatto che la fa nascere sta
   dentro il titolo: il diario, dove è scritto, adesso è sotto il velo, e
   «Cosa fai?» da solo non dice davanti a cosa. */
function titolo(testo, fatto = '') {
  return el('h1', { id: 'int-foglio-titolo', tabindex: '-1', autofocus: true }, [
    fatto ? el('span.int-foglio-fatto', { text: fatto }) : null,
    testo,
  ]);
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
    titolo(d.domanda, d.evento?.testo),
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
