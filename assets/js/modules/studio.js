/* =====================================================================
   studio.js — il manuale: l'indice e il capitolo.

   Sul telefono sono due pagine, come in un libro: l'indice, e il
   capitolo con «‹ Indice» in testa e i capitoli vicini in fondo. Su uno
   schermo largo l'indice resta di fianco. Se una missione mette alla
   prova il capitolo, in fondo c'è il rimando: è la strada inversa di
   quella del debriefing, che manda a rileggere.

   Niente «segna come letto» (specifica del rinnovo, decisione 1b): il
   capitolo aperto per ultimo si ricorda finché la pagina resta aperta.
   ===================================================================== */

import { el, mount } from '../core/dom.js';
import { icon, campoCerca } from '../core/ui.js';
import { loadManual } from '../core/manual.js';
import { renderMarkdown } from '../core/markdown.js';
import { filtraCapitoli, perParte, dintorni, missioniDelCapitolo } from '../core/capitoli.js';
import { CASI } from '../data/casi.js';

let ultimoCapitolo = null;
let filtro = '';

const nomeParte = (p) => (p.titolo ? `${p.parte} · ${p.titolo}` : p.parte);

/* ------------------------------ indice ------------------------------ */
/* `titoloParte`: nell'indice è un h2, di fianco al capitolo è solo un'etichetta,
   perché lì il nav sta prima dell'h1 e un h2 senza h1 sopra rompe l'ordine. */
function elencoCapitoli(capitoli, corrente = null, titoloParte = 'h2') {
  if (!capitoli.length) {
    return el('p.man-vuoto', { text: 'Nessun capitolo parla di questo. Prova con un\'altra parola.' });
  }
  return el('div.man-parti', {}, perParte(capitoli).map((p) => el('section.man-parte', {}, [
    el(titoloParte === 'h2' ? 'h2' : 'p.man-parte-nome', { text: nomeParte(p) }),
    el('ol.man-capitoli', {}, p.capitoli.map((c) => el('li', {}, [
      el('a', { href: `#/studio/${c.slug}`, 'aria-current': c.slug === corrente ? 'page' : null }, [
        el('span.n', { text: String(c.n) }),
        el('span', { text: c.title }),
      ]),
    ]))),
  ])));
}

const testoConto = (n) => (n === 0 ? 'Nessun capitolo' : n === 1 ? '1 capitolo' : `${n} capitoli`);

function vistaIndice(manuale) {
  const conto = el('p.man-conto', { 'aria-live': 'polite', text: filtro ? testoConto(filtraCapitoli(manuale.chapters, filtro).length) : '' });
  const elenco = el('div.man-elenco', {}, [elencoCapitoli(filtraCapitoli(manuale.chapters, filtro))]);
  const ripresa = ultimoCapitolo && manuale.chapters.find((c) => c.slug === ultimoCapitolo);

  return el('div.view.man-indice', {}, [
    el('div.view-head', {}, [
      el('h1', { text: 'Manuale' }),
      el('p', { text: `${manuale.chapters.length} capitoli, dall'approccio al paziente al ragguaglio in Pronto Soccorso. Si leggono in ordine, o si cerca quello che serve.` }),
    ]),
    ripresa ? el('a.man-riprendi', { href: `#/studio/${ripresa.slug}` }, [
      el('span', { text: 'Riprendi da dove eri' }),
      el('b', { text: `${ripresa.n}. ${ripresa.title}` }),
    ]) : null,
    campoCerca({
      id: 'man-cerca',
      etichetta: 'Cerca nei capitoli',
      segnaposto: 'ragguaglio, shock, AVPU…',
      valore: filtro,
      oninput: (t) => {
        filtro = t;
        const trovati = filtraCapitoli(manuale.chapters, t);
        mount(elenco, elencoCapitoli(trovati));
        // vuoto senza filtro: non c'è niente da annunciare
        conto.textContent = t.trim() ? testoConto(trovati.length) : '';
      },
    }),
    conto,
    elenco,
  ]);
}

/* ----------------------------- capitolo ----------------------------- */
function provaSulCampo(capitolo) {
  const missioni = missioniDelCapitolo(capitolo.slug, CASI);
  if (!missioni.length) return null;
  return el('aside.man-prova', { 'aria-labelledby': 'man-prova-titolo' }, [
    el('h2', { id: 'man-prova-titolo', text: 'Mettiti alla prova' }),
    el('p', {
      text: missioni.length === 1
        ? 'Una missione chiede proprio quello che hai appena letto.'
        : `${missioni.length} missioni chiedono proprio quello che hai appena letto.`,
    }),
    el('ul', {}, missioni.map((m) => el('li', {}, [
      el('a', { href: `#/intervento/${m.id}` }, [
        el('b', { text: m.titolo }),
        el('span', { text: m.dispatch.testo }),
      ]),
    ]))),
  ]);
}

function vicino(capitolo, verso) {
  if (!capitolo) return el('span');
  return el(`a.man-vicino.${verso}`, { href: `#/studio/${capitolo.slug}` }, [
    el('span', { text: verso === 'prima' ? 'Capitolo prima' : 'Capitolo dopo' }),
    el('b', { text: `${capitolo.n}. ${capitolo.title}` }),
  ]);
}

/* L'indice laterale ha uno scorrimento suo: senza questo si apre in cima
   anche quando il capitolo è il trentesimo. setTimeout e non rAF: Chrome
   congela rAF nelle schede in secondo piano. Il nav è `sticky`, quindi è
   l'offsetParent del link; a schermo stretto è display:none e clientHeight
   vale 0, e lì non c'è niente da scorrere. */
/* Quando la vista nasce, il nav non è ancora nella pagina: il router la
   inserisce dentro una transizione, dopo. Un timer a zero arriva prima e
   trova un'altezza nulla (provato nel browser). Si aspetta che il nav
   abbia una misura vera — il ResizeObserver scatta proprio lì — e si
   centra una volta sola. Sotto i 1100 il nav è nascosto e non scatta
   mai: niente da centrare. */
function centraCorrente(lato) {
  const osservatore = new ResizeObserver(() => {
    const link = lato.querySelector('a[aria-current="page"]');
    if (!link || !lato.clientHeight) return;
    osservatore.disconnect();
    // offsetTop del link è rispetto alla lista che lo contiene: si risale al nav
    let y = 0;
    for (let n = link; n && n !== lato; n = n.offsetParent) y += n.offsetTop;
    lato.scrollTop = y - lato.clientHeight / 2;
  });
  osservatore.observe(lato);
}

function vistaCapitolo(manuale, capitolo) {
  const { prima, dopo, posizione, totale } = dintorni(manuale.chapters, capitolo.slug);
  const prosa = el('div.prose.capitolo');
  prosa.innerHTML = renderMarkdown(capitolo.markdown, { alza: 1 });

  /* Dopo l'ultimo capitolo si passa alle carte: è il ripasso di quello
     che si è appena letto. */
  const avanti = dopo ? vicino(dopo, 'dopo') : el('a.man-vicino.dopo', { href: '#/ripasso' }, [
    el('span', { text: 'Finito il manuale' }),
    el('b', { text: 'Passa alle carte' }),
  ]);

  const lato = el('nav.man-lato', { 'aria-label': 'Indice del manuale' }, [elencoCapitoli(manuale.chapters, capitolo.slug, 'etichetta')]);
  centraCorrente(lato);

  return el('div.view.man', {}, [
    lato,
    el('article.man-capitolo', {}, [
      el('div.man-testa', {}, [
        el('a.man-indietro', { href: '#/studio' }, [icon('indietro'), 'Indice']),
        el('span', { text: `${capitolo.part} · capitolo ${posizione} di ${totale}` }),
      ]),
      el('h1', { text: capitolo.title }),
      prosa,
      provaSulCampo(capitolo),
      el('nav.man-scorri', { 'aria-label': 'Capitoli vicini' }, [vicino(prima, 'prima'), avanti]),
    ]),
  ]);
}

/* ------------------------------ vista ------------------------------- */
export async function render(params) {
  const manuale = await loadManual();
  const capitolo = params?.[0] && manuale.chapters.find((c) => c.slug === params[0]);
  if (!capitolo) return vistaIndice(manuale);
  ultimoCapitolo = capitolo.slug;
  return vistaCapitolo(manuale, capitolo);
}
