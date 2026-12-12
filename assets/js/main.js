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
import { vociCodici } from './data/codici-soccorso.js';
import { cercaCodici } from './core/ricerca-codici.js';

/* ------------------------------ rotte ------------------------------- */
/* Il turno, per ora, è la lobby: la catena delle missioni arriva con la
   fase 4 del rinnovo. */
defineRoute('turno', () => import('./modules/simulazioni.js'));
defineRoute('intervento', () => import('./modules/intervento.js'));
defineRoute('monitor', () => import('./modules/monitor.js'));
defineRoute('codici', () => import('./modules/codici.js'));
defineRoute('tablet', () => import('./modules/tablet.js'));
defineRoute('studio', () => import('./modules/studio.js'));
defineRoute('corpo', () => import('./modules/corpo.js'));
defineRoute('ripasso', () => import('./modules/ripasso.js'));
defineRoute('ritmi', () => import('./modules/ritmi.js'));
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

/* I codici della scheda: i primi otto bastano a capire se c'è, e il
   tocco apre il foglio già filtrato su quel codice. */
const CODICI = vociCodici();
function cercaNeiCodici(termine) {
  return cercaCodici(CODICI, { testo: termine }).slice(0, 8).map((v) => ({
    group: 'codice della scheda',
    title: `${v.codice} · ${v.nome}`,
    subtitle: v.dettaglio || '',
    run: () => navigate('codici', encodeURIComponent(v.codice), v.sezione),
  }));
}

function searchProvider(term) {
  const t = fold(term || '');
  if (!t) return VOCI.map(vaiA);
  return [
    ...cercaNelManuale(t),
    ...CARTE.filter((c) => fold(`${c.tema} ${c.q} ${c.a}`).includes(t))
      .map((c) => ({ group: 'carta', title: c.tema, subtitle: c.q, run: () => navigate('ripasso') })),
    ...cercaNeiCasi(t),
    ...cercaNeiCodici(term),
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
