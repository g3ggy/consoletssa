/* =====================================================================
   intervento.js — interfaccia dell'intervento.

   Qui non ci sono regole cliniche: tutto quello che il paziente fa lo
   decide sim-engine.js. Questo modulo disegna il diario, il monitor, la
   squadra e la palette delle azioni. La schermata di fine intervento
   sta in debriefing.js.

   Sul telefono il monitor è una striscia in testa (core/striscia-
   monitor.js) che apre il LIFEPAK intero in un foglio; le domande che
   bloccano il gesto successivo stanno in un foglio modale. Tutti e due
   in intervento-fogli.js.
   ===================================================================== */

import { el, mount, $, formatSeconds, clamp, quandoInPagina } from '../core/dom.js';
import { icon, toast } from '../core/ui.js';
import { creaLifepak } from '../core/lifepak.js';
import { creaIntervento } from '../core/sim-engine.js';
import { NOMI_MEMBRO } from '../core/squadra.js';
import { assettoDaIndirizzo } from '../core/lobby.js';
import { TIPO_CASO } from '../data/scenari.js';
import { AZIONI } from '../data/azioni.js';
import { costruisciTabs, costruisciLista } from './intervento-palette.js';
import { CASI, CASI_INDICE } from '../data/casi.js';
import { cartellino, badgeCriticita, bottoneCartellino } from '../core/cartellino.js';
import { statoPaziente } from '../core/valori-monitor.js';
import { creaStriscia } from '../core/striscia-monitor.js';
import {
  creaFoglioBloccante, creaFoglioMonitor, contenutoImpressione, contenutoDecisione,
} from './intervento-fogli.js';
import { foglioEcg12 } from '../core/ecg12.js';
import { mostraDebriefing as disegnaDebriefing, ICONA_RIGA } from './debriefing.js';
import { GRUPPI_CLASSI, nomeClasse } from '../data/classi-patologia.js';

let sim = null;
let chiusure = [];
let n = null;              // riferimenti ai nodi che si aggiornano
let categoriaAperta = 'valutazione';
let paletteAperta = false;
/* Cosa c'è scritto nella casella di ricerca della palette. Con testo
   dentro, l'elenco scavalca la categoria aperta e mostra tutte le
   corrispondenze insieme — è il punto della ricerca. */
let ricercaTesto = '';
/* Quale famiglia di presidi è aperta, e per chi. Si apre toccando «Fallo
   tu»: prima si sceglie chi lo fa, poi quale pezzo prende in mano. */
let famigliaAperta = null;
let membroFamiglia = 'tu';
let modalitaEsame = false;


/* Quali parametri del monitor si rilevano con quale azione. */
const AZIONE_PER_PARAMETRO = {
  fc: 'monitor',
  pa: 'misura-pa',
  fr: 'conta-fr',
  spo2: 'monitor',
  temp: 'misura-temp',
  glicemia: 'misura-glicemia',
  refill: 'refill',
  cute: 'colorito',
  sete: 'chiedi-sete',
  pupille: 'pupille',
};

/* Il testo che invita al gesto sulla tessera non ancora rilevata: viene
   dall'etichetta della sua azione (`AZIONI[id].label`), minuscola — non
   si inventa. Quattro non ci stanno nella riga stretta sotto la tessera
   e si accorciano qui a mano, tenendo il verbo e l'oggetto e buttando
   il resto (temperatura, glicemia e pupille ci stanno già così come
   sono nel catalogo). */
const ACCORCIA_TESSERA = {
  fr: 'conta il respiro',
  refill: 'misura il refill',
  cute: 'tocca la cute',
  sete: 'chiedi se ha sete',
};

function gestoTessera(k) {
  const azione = AZIONI[AZIONE_PER_PARAMETRO[k]];
  if (!azione) return '';
  return ACCORCIA_TESSERA[k] || azione.label.charAt(0).toLowerCase() + azione.label.slice(1);
}

/* --------------------------- valutazioni --------------------------- */
function gravitaTessera(k, valore, stato) {
  if (valore === undefined || valore === null) return '';
  const num = parseFloat(String(valore));
  if (k === 'pa') {
    const sist = parseFloat(String(valore).split('/')[0]);
    if (sist < 90 || sist > 180) return 'alarm';
    if (sist < 100 || sist > 160) return 'warn';
    return '';
  }
  if (k === 'fc') { if (num > 140 || num < 45) return 'alarm'; if (num > 110 || num < 55) return 'warn'; return ''; }
  if (k === 'spo2') { if (num < 90) return 'alarm'; if (num < 95) return 'warn'; return ''; }
  if (k === 'fr') { if (num > 28 || num < 9) return 'alarm'; if (num > 22 || num < 11) return 'warn'; return ''; }
  if (k === 'glicemia') { if (num < 60 || num > 250) return 'alarm'; if (num < 70 || num > 180) return 'warn'; return ''; }
  if (k === 'temp') { if (num > 39 || num < 35) return 'alarm'; if (num > 37.5 || num < 36) return 'warn'; return ''; }
  /* I segni del compenso si accendono mentre il monitor è ancora
     tranquillo: è tutto il senso del modello, e va visto a colpo
     d'occhio. Refill normale sotto i due secondi — Bolognin :6489. */
  if (k === 'refill') { if (num > 3) return 'alarm'; if (num > 2) return 'warn'; return ''; }
  if (k === 'cute') return String(valore) === 'normale' ? '' : 'warn';
  if (k === 'sete') return String(valore) === 'no' ? '' : 'warn';
  if (k === 'pupille') return String(valore) === 'normali' ? '' : 'warn';
  return stato ? '' : '';
}

/* ============================== MONITOR ============================= */
/* Il monitor è quello di bordo: HR, saturazione e pressione stanno sullo
   schermo del LIFEPAK; frequenza respiratoria, temperatura e glicemia
   sono rilevazioni manuali e stanno sotto, con l'età della misura. */
const MANUALI = [
  { k: 'fr', label: 'FR', unita: 'atti/min', rif: '12-16' },
  { k: 'temp', label: 'T', unita: '°C', rif: '36-37' },
  { k: 'glicemia', label: 'Glicemia', unita: 'mg/dl', rif: '70-110' },
  { k: 'refill', label: 'Refill', unita: '', rif: 'sotto 2 s' },
  { k: 'cute', label: 'Cute', unita: '', rif: 'colorito e temperatura' },
  { k: 'sete', label: 'Sete', unita: '', rif: 'glielo chiedi tu' },
  { k: 'pupille', label: 'Pupille', unita: '', rif: 'isocoriche, reattive' },
];

function costruisciMonitor() {
  const lp = creaLifepak({ energia: 200 });
  const griglia = el('div.vitals.rilevazioni');
  const cronometro = el('b', { text: '0s' });
  const statoBox = el('span');

  const pannello = el('div.pannello-monitor', {}, [
    lp.schermo,
    griglia,
    el('div.pmon-foot', {}, [
      el('span', {}, [document.createTextNode('sul posto da '), cronometro]),
      el('span', { style: { flex: '1' } }),
      statoBox,
    ]),
  ]);

  return { pannello, lp, griglia, cronometro, statoBox, precedenti: {}, letturaVista: {} };
}

/* La riga piccola della tessera. Finché il numero non c'è dice il
   gesto che lo farebbe comparire: è l'unico posto dove si legge anche
   al tocco, perché il `title` del bottone su un telefono non compare
   mai. Una volta che il numero c'è, la riga torna a dire da quanto,
   perché è da lì che si capisce se va rifatto. */
function rigaSotto(p, val, eta, scaduta) {
  if (val === undefined || val === null) return gestoTessera(p.k);
  if (scaduta) return `${formatSeconds(eta)} fa · rifai`;
  return eta === 0 ? `${p.rif} · ora` : `${p.rif} · ${formatSeconds(eta)} fa`;
}

function aggiornaMonitor() {
  const s = sim.stato;
  const collegato = s.tag.includes('monitor');
  const lp = n.mon.lp;

  if (collegato) {
    lp.collega(s.ritmo);
    lp.collegaSpo2(s.fc);
    lp.setMessaggio('');
  }

  const pa = sim.valore('pa');
  const etaPa = sim.etaLettura('pa');
  lp.aggiorna({
    orologio: formatSeconds(sim.t),
    hr: collegato ? sim.valore('fc') : undefined,
    spo2: collegato ? sim.valore('spo2') : undefined,
    pa,
    paOra: etaPa === null ? '' : (etaPa === 0 ? 'ora' : `${formatSeconds(etaPa)} fa`),
    ritmo: s.ritmo,
  });

  /* La striscia del telefono copia quello che il LIFEPAK ha appena
     scritto, scarti compresi: i due non devono mai dire numeri diversi. */
  const stato = statoPaziente(s);
  n.striscia.aggiorna(lp.letture(), { tempo: formatSeconds(sim.t), stato });

  /* Quello che cambia lampeggia: è così che si vede l'effetto
     dell'ossigeno o della posizione, senza doverlo scrivere. */
  ['fc', 'spo2', 'pa'].forEach((k) => {
    const ora = sim.valore(k);
    const prima = n.mon.precedenti[k];
    if (ora !== undefined && prima !== undefined && ora !== prima) {
      const chiave = k === 'fc' ? 'hr' : (k === 'pa' ? 'nibp' : k);
      lp.evidenzia(chiave);
      n.striscia.evidenzia(chiave);
    }
    if (k === 'pa' && ora !== undefined && prima === undefined) lp.segnalaNibp();
    n.mon.precedenti[k] = ora;
  });

  if (s.tag.includes('arresto')) lp.setMessaggio('ANALIZZARE IL RITMO — RCP IN CORSO');
  else if (s.esito === 'morto') lp.setMessaggio('NESSUNA ATTIVITA');

  n.mon.cronometro.textContent = formatSeconds(sim.t);

  mount(n.mon.griglia, ...MANUALI.map((p) => {
    const val = sim.valore(p.k);
    const scaduta = sim.letturaScaduta(p.k);
    const eta = sim.etaLettura(p.k);
    const cls = ['vit'];
    if (val !== undefined && val !== null) cls.push('on');
    const stato = gravitaTessera(p.k, val, s);
    if (stato && !scaduta) cls.push(stato);
    if (scaduta && val !== undefined) cls.push('vecchia');

    /* Una rilevazione ripetuta va vista anche quando il numero non
       cambia: senza il lampeggio sembra che il tocco sia andato perso,
       e la temperatura di prima e quella di adesso si somigliano quasi
       sempre. Il confronto è sull'ora della lettura, non sul valore. */
    const lettura = sim.letture[p.k];
    if (lettura && n.mon.letturaVista[p.k] !== lettura.t) {
      n.mon.letturaVista[p.k] = lettura.t;
      cls.push('appena');
    }

    const azione = AZIONE_PER_PARAMETRO[p.k];
    /* "pallida, fredda, sudata" non sta nello spazio di un numero a tre
       cifre: la tessera cambia corpo invece di sbordare. */
    const lungo = String(val ?? '').length;
    return el(`button.${cls.join('.')}`, {
      type: 'button',
      'data-lungo': lungo > 12 ? '2' : (lungo > 6 ? '1' : '0'),
      title: val === undefined || val === null
        ? `Non ancora rilevato — ${AZIONI[azione]?.label || ''}`
        : `Rilevato ${formatSeconds(eta)} fa`,
      onclick: () => eseguiRapido(azione),
    }, [
      el('div.k', {}, [p.label]),
      el('div.v', { html: (val === undefined || val === null) ? '— —' : `${val}<span class="u">${p.unita}</span>` }),
      el('div.ref', { text: rigaSotto(p, val, eta, scaduta) }),
    ]);
  }));

  n.mon.statoBox.textContent = stato.testo;
  n.mon.statoBox.style.color = stato.critico ? 'var(--cri)' : 'var(--ink-3)';
}

/* ============================== SQUADRA ============================= */
/* Il numero accanto a chi è occupato NON è un conto alla rovescia: qui
   l'orologio è a turni, e scorre solo quando qualcuno agisce. Chi guarda
   «40s» fermo per tre secondi veri pensa che il banco sia rotto, e invece
   sta funzionando: il tempo è condiviso, e cala quando lo fai passare tu.
   Per questo si scrive «gli restano 40s» e non «40s». */
function aggiornaSquadra() {
  mount(n.squadra, ...Object.entries(sim.squadra).map(([id, m]) => {
    const occupato = m.liberoA > sim.t;
    const az = m.azione ? AZIONI[m.azione] : null;
    return el(`div.membro${occupato ? '.occupato' : ''}`, {}, [
      el('b', { text: NOMI_MEMBRO[id] }),
      el('span', {
        text: occupato && az
          ? `${az.label} · ${id === 'tu' ? 'ti' : 'gli'} restano ${m.liberoA - sim.t}s`
          : 'libero',
      }),
    ]);
  }));
}

/* ============================== SOSPETTO ============================ */
/* Cosa pensi di avere davanti. Un `select` nativo e non una griglia di
   bottoni: diciassette voci su un telefono le sa mostrare solo il
   selettore di sistema, e per giunta gratis. */
function costruisciSospetto() {
  const sel = el('select.sospetto-sel', { 'aria-label': 'Cosa sospetti' });
  sel.append(el('option', { value: '', text: '— cosa sospetti? —' }));
  GRUPPI_CLASSI.forEach((g) => {
    const gruppo = el('optgroup', { label: g.label });
    g.codici.forEach((c) => {
      gruppo.append(el('option', { value: c, text: nomeClasse(c) }));
    });
    sel.append(gruppo);
  });
  sel.addEventListener('change', () => {
    if (!sel.value) return;
    sim.dichiaraSospetto(sel.value);
    aggiornaTutto();
  });
  return sel;
}

function aggiornaSospetto() {
  if (!n.sospetto) return;
  /* Senza una classe giusta dichiarata dal caso non c'è niente da
     correggere, e un campo che non viene mai valutato è peggio che
     assente. */
  const attivo = Boolean(sim.caso.classe);
  n.sospetto.box.hidden = !attivo;
  if (!attivo) return;
  const s = sim.sospetto;
  n.sospetto.sel.value = s?.codice || '';
  n.sospetto.quando.textContent = s ? `dalle ${formatSeconds(s.t)}` : '';
}

/* =============================== DIARIO ============================= */
function aggiornaDiario() {
  /* In modalità esame nessuno ti corregge mentre lavori. Le righe del
     giudizio il motore le scrive comunque: si vedono tutte alla fine,
     nel debriefing, che il diario lo mostra per intero. */
  const righe = sim.diario.filter((r) => !(modalitaEsame && r.tipo === 'giudizio'));
  mount(n.diario, ...righe.map((r) => el(`div.riga.${r.tipo}`, {}, [
    el('span.ora', { text: formatSeconds(r.t) }),
    el('span.seg', { text: ICONA_RIGA[r.tipo] || '·' }),
    el('span.txt', { text: r.testo }),
  ])));
  n.diarioBox.scrollTop = n.diarioBox.scrollHeight;
}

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

/* ============================== PALETTE ============================= */
function eseguiRapido(id) {
  if (!id || !sim) return;
  const az = AZIONI[id];
  if (!az) return;
  /* `az.chi` non conosce il medico dell'automedica: chi può farlo davvero
     lo sa il motore, ed è `membriLiberi` a dirlo. */
  const liberi = sim.membriLiberi(az);
  esegui(id, liberi.includes('tu') ? 'tu' : (liberi[0] || az.chi[0]));
}

function esegui(id, chi) {
  const esito = sim.esegui(id, chi);
  if (!esito.ok) { toast('Non ora', esito.motivo, 'warn'); return; }
  /* Fatto il gesto, la carta delle misure si chiude: se resta aperta la
     riga successiva la trova aperta su una famiglia che non c'entra. */
  famigliaAperta = null;
  aggiornaTutto();
}

/* Un esito del motore che non richiede altro che dirlo: le domande e il
   girarsi verso un'altra persona non cambiano niente della palette. */
function riferisci(esito) {
  if (!esito.ok) { toast('Non ora', esito.motivo, 'warn'); return; }
  aggiornaTutto();
}

/* La palette sta in `intervento-palette.js`: qui resta solo il contesto
   che le serve — cosa sa del motore, e cosa può cambiare della vista. */
function contestoPalette() {
  return {
    sim, esegui,
    chiedi: (id) => riferisci(sim.chiedi(id)),
    rivolgitiA: (id) => riferisci(sim.rivolgitiA(id)),
    categoriaAperta, famigliaAperta, membroFamiglia, ricercaTesto,
    apriCategoria: (id) => {
      categoriaAperta = id;
      ricercaTesto = '';
      if (n.ricercaInput) n.ricercaInput.value = '';
      aggiornaPalette();
    },
    apriFamiglia: (idFamiglia, chi) => {
      famigliaAperta = idFamiglia;
      membroFamiglia = chi;
      aggiornaPalette();
    },
  };
}

function aggiornaPalette() {
  const ctx = contestoPalette();
  mount(n.paletteTabs, ...costruisciTabs(ctx));
  mount(n.paletteLista, ...costruisciLista(ctx));
}

/* ========================== BARRA DEL TEMPO ========================= */
function aggiornaTempo() {
  const durata = 15 * 60;
  const pct = clamp((sim.t / durata) * 100, 0, 100);
  n.tempoBarra.style.width = `${pct}%`;
  n.tempoTxt.textContent = formatSeconds(sim.t);
  mount(n.tempoTacche, ...sim.diario
    .filter((r) => r.tipo === 'evento' || r.tipo === 'allarme')
    .map((r) => el('i', {
      class: r.tipo === 'allarme' ? 'rossa' : '',
      style: { left: `${clamp((r.t / durata) * 100, 0, 100)}%` },
      title: `${formatSeconds(r.t)} — ${r.testo}`,
    })));
}

/* ============================ AGGIORNAMENTO ========================= */
function aggiornaEcg() {
  if (!n?.ecg) return;
  const fatto = sim.stato.tag.includes('ecg-fatto');
  if (!fatto || n.ecg.dataset.pronto) return;
  n.ecg.dataset.pronto = '1';
  n.ecg.hidden = false;
  mount(n.ecg, foglioEcg12({
    pattern: sim.caso.ecg?.pattern || 'normale',
    fc: Number(sim.valore('fc')) || sim.stato.fc,
    paziente: sim.caso.titolo,
    ora: `acquisito a ${formatSeconds(sim.t)} dall'arrivo`,
  }));
}

function aggiornaTutto() {
  if (!sim || !n) return;
  aggiornaMonitor();
  aggiornaSquadra();
  aggiornaSospetto();
  aggiornaDiario();
  aggiornaBloccanti();
  aggiornaPalette();
  aggiornaTempo();
  aggiornaEcg();

  if (sim.stato.esito === 'morto') { chiudiFogli(); disegnaDebriefing(sim, n); }
}

/* =============================== VISTA ============================== */
export function render(params) {
  const idCaso = params?.[0];
  const caso = CASI_INDICE[idCaso] || CASI[0];
  /* `#/intervento/shock-v3/msb-esame`: le etichette dell'assetto si
     uniscono col trattino, e chi le sa leggere è `core/lobby.js`. Il
     vecchio `/msb` da solo continua a valere.

     Senza infermiere si parte fuori dal Lazio: l'ambulanza è di soli
     soccorritori, e quando serve una vena o un farmaco si chiama
     l'automedica e la si aspetta. */
  const assetto = assettoDaIndirizzo(params?.[1]);
  const membri = assetto.equipaggio === 'msb'
    ? ['tu', 'autista']
    : ['tu', 'autista', 'infermiere'];
  modalitaEsame = assetto.esame;

  const radice = el('div');
  const mon = costruisciMonitor();
  const squadra = el('div.squadra-box');
  const selSospetto = costruisciSospetto();
  const quandoSospetto = el('span.sospetto-quando');
  const boxSospetto = el('div.sospetto-box', { hidden: true }, [
    el('span.sospetto-eti', { text: 'Sospetti' }), selSospetto, quandoSospetto,
  ]);
  const diario = el('div.diario', { role: 'log', 'aria-live': 'polite', 'aria-relevant': 'additions' });
  const diarioBox = el('div.diario-box', {}, [diario]);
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
  const ecgBox = el('div', { hidden: true });
  /* Sopra la barra delle categorie: sul telefono resta a portata di
     pollice. `type="search"` dà la crocetta di sistema per svuotarla,
     e anche quella fa scattare `oninput`. */
  const ricercaInput = el('input.pal-ricerca', {
    type: 'search',
    autocomplete: 'off',
    placeholder: 'Cerca un gesto — es. «glicemia»',
    'aria-label': 'Cerca un gesto in tutte le categorie',
    oninput: (e) => { ricercaTesto = e.target.value; aggiornaPalette(); },
  });
  const paletteTabs = el('div.palette-tabs');
  const paletteLista = el('div.palette-lista');
  const tempoBarra = el('i');
  const tempoTacche = el('div.tacche');
  const tempoTxt = el('b', { text: '0s' });

  /* Conferma in due tempi invece di una finestra di sistema: resta
     dentro la pagina e non interrompe chi sta usando il telefono. */
  const consegna = el('button.btn.sm', { type: 'button' }, ['Consegna e chiudi']);
  let consegnaArmata = false;
  let timerConsegna = null;
  consegna.addEventListener('click', () => {
    if (consegnaArmata) { clearTimeout(timerConsegna); disegnaDebriefing(sim, n); return; }
    consegnaArmata = true;
    consegna.classList.add('pri');
    consegna.textContent = 'Confermi? Tocca di nuovo';
    timerConsegna = setTimeout(() => {
      consegnaArmata = false;
      consegna.classList.remove('pri');
      consegna.textContent = 'Consegna e chiudi';
    }, 4000);
  });

  const apriPalette = el('button.btn.pri.palette-apri', { type: 'button' }, [icon('layers'), 'Azioni']);
  const paletteBox = el('div.palette', { role: 'dialog', 'aria-label': 'Azioni disponibili', 'aria-hidden': 'true' }, [
    el('div.palette-head', {}, [
      el('span.lbl', { style: { margin: '0' }, text: 'Cosa fai adesso' }),
      el('span.spacer'),
      el('button.btn.sm.palette-chiudi', { type: 'button' }, ['Chiudi']),
    ]),
    el('div.pal-ricerca-box', {}, [icon('search'), ricercaInput]),
    paletteTabs,
    paletteLista,
  ]);
  const togglePalette = (aperta) => {
    paletteAperta = aperta;
    paletteBox.classList.toggle('aperta', aperta);
    paletteBox.setAttribute('aria-hidden', String(!aperta));
    apriPalette.setAttribute('aria-expanded', String(aperta));
    if (aperta) {
      // il fuoco entra nel pannello, altrimenti chi naviga da tastiera
      // continua a muoversi dietro le quinte
      setTimeout(() => paletteBox.querySelector('.pcat')?.focus(), 60);
    } else {
      apriPalette.focus();
    }
  };
  apriPalette.addEventListener('click', () => togglePalette(!paletteAperta));
  $('.palette-chiudi', paletteBox).addEventListener('click', () => togglePalette(false));

  const vista = el('div.view.intervento', {}, [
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

    el('div.tempo', {}, [
      el('div.tempo-barra', {}, [tempoBarra, tempoTacche]),
      el('span.tempo-txt', {}, [document.createTextNode('sul posto da '), tempoTxt]),
    ]),

    el('div.int-corpo', {}, [
      el('div.int-scena', {}, [
        cartellino(caso, { cornice: true }),
        el('div.obs', {}, [
          el('div.box', {}, [el('p.lbl', { text: 'La scena' }), el('p', { text: caso.scena.testo })]),
          el('div.box', {}, [el('p.lbl', { text: 'Colpo d\'occhio' }), el('p', { text: caso.colpoOcchio.testo })]),
        ]),
        ecgBox,
        el('p.lbl', { style: { marginTop: '18px' }, text: 'Diario dell\'intervento' }),
        diarioBox,
        apriPalette,
      ]),
      el('div.int-lato', {}, [
        postoMonitor,
        el('div.card.tight', {}, [el('p.lbl', { text: 'Squadra' }), squadra]),
        el('div.card.tight', {}, [boxSospetto]),
      ]),
    ]),
    paletteBox,
    bloccante.nodo,
    monitorFoglio.nodo,
  ]);

  // Esc chiude il pannello delle azioni
  const suTasto = (e) => {
    /* Con un foglio aperto Esc è suo: la palette dietro resta com'è. */
    if (e.key === 'Escape' && paletteAperta && !document.querySelector('dialog[open]')) {
      e.preventDefault();
      togglePalette(false);
    }
  };
  document.addEventListener('keydown', suTasto);
  chiusure.push(() => document.removeEventListener('keydown', suTasto));

  mount(radice, vista);

  n = {
    radice, mon, squadra, diario, diarioBox, striscia, bloccante, monitorFoglio,
    sospetto: { box: boxSospetto, sel: selSospetto, quando: quandoSospetto },
    paletteTabs, paletteLista, ricercaInput, tempoBarra, tempoTacche, tempoTxt, ecg: ecgBox,
    chiudiPalette: () => togglePalette(false),
  };

  sim = creaIntervento(caso, { azioni: AZIONI, membri });
  categoriaAperta = 'scena';
  famigliaAperta = null;
  membroFamiglia = 'tu';
  ricercaTesto = '';
  /* Il foglio della prima impressione si apre al primo aggiornamento, e
     un <dialog> si apre solo se è già nella pagina. */
  quandoInPagina(radice, aggiornaTutto);

  return radice;
}

export function destroy() {
  chiudiFogli();
  chiusure.forEach((fn) => fn());
  chiusure = [];
  n?.mon?.lp?.distruggi();
  sim = null;
  n = null;
}
