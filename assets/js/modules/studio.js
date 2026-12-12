/* =====================================================================
   studio.js — il manuale: indice e capitolo.

   Fino alla 1.16 c'erano il «segna come letto» e la barra
   dell'avanzamento. Sono spariti con i progressi (specifica del rinnovo,
   decisione 1b): Safari cancella i dati di un sito dopo sette giorni
   senza visite, e un avanzamento che si azzera da solo mente. La faccia
   nuova del manuale arriva con la fase 2.
   ===================================================================== */

import { el, $, fold } from '../core/dom.js';
import { renderMarkdown } from '../core/markdown.js';
import { loadManual } from '../core/manual.js';
import { icon } from '../core/ui.js';
import { navigate } from '../core/router.js';

let manual = null;
/* Il capitolo aperto per ultimo, solo per questa visita: se dal Turno
   torni al Manuale ritrovi il segno. Non si salva. */
let ultimoCapitolo = null;

/* ------------------------------ indice ------------------------------ */
function buildToc(chapters, activeSlug, filter) {
  const term = fold(filter || '');
  const wrap = el('div.toc-body');
  let lastPart = null;

  const visible = term
    ? chapters.filter((c) => fold(c.title).includes(term) || c.plain.includes(term))
    : chapters;

  if (!visible.length) {
    wrap.append(el('p', { class: 'study-empty', text: 'Nessun capitolo trovato.' }));
    return wrap;
  }

  visible.forEach((c) => {
    if (c.part !== lastPart) {
      lastPart = c.part;
      wrap.append(el('p.toc-part', { text: c.part }));
    }
    wrap.append(el('a', {
      href: `#/studio/${c.slug}`,
      class: c.slug === activeSlug ? 'active' : '',
    }, [
      el('span.n', { text: String(c.n) }),
      el('span', { text: c.title }),
    ]));
  });
  return wrap;
}

/* ----------------------------- capitolo ----------------------------- */
function chapterView(chapter) {
  const body = el('article.prose');
  body.innerHTML = renderMarkdown(chapter.markdown);

  const idx = manual.chapters.indexOf(chapter);
  const prev = manual.chapters[idx - 1];
  const next = manual.chapters[idx + 1];

  const nav = el('div.chapter-nav', {}, [
    prev
      ? el('button.btn', { type: 'button', onclick: () => navigate('studio', prev.slug) },
        [icon('prev'), `${prev.n}. ${prev.title}`])
      : el('span', { style: { flex: '1' } }),
    next
      ? el('button.btn.pri', { type: 'button', onclick: () => navigate('studio', next.slug) },
        [`${next.n}. ${next.title}`, icon('next')])
      : el('button.btn.pri', { type: 'button', onclick: () => navigate('ripasso') },
        ['Vai alle carte', icon('next')]),
  ]);

  return el('div.chapter', {}, [
    el('p.lbl', { text: `${chapter.part} · capitolo ${chapter.n}` }),
    el('h2', { text: chapter.title }),
    body,
    nav,
  ]);
}

/* ------------------------------ vista ------------------------------- */
export async function render(params) {
  manual = await loadManual();

  const slug = params?.[0] || ultimoCapitolo || manual.chapters[0].slug;
  const chapter = manual.chapters.find((c) => c.slug === slug) || manual.chapters[0];
  ultimoCapitolo = chapter.slug;

  const search = el('input.toc-search', {
    type: 'search', placeholder: 'Filtra i capitoli…', 'aria-label': 'Filtra i capitoli',
  });
  // Su schermo stretto l'indice parte chiuso: senza questo pulsante
  // resterebbe irraggiungibile.
  const tocToggle = el('button.btn.sm.toc-toggle', {
    type: 'button', 'aria-expanded': 'false',
  }, ['Indice dei capitoli', icon('next')]);
  const tocHost = el('nav.toc', { 'aria-label': 'Indice del manuale' }, [
    tocToggle, search, buildToc(manual.chapters, chapter.slug, ''),
  ]);
  tocToggle.addEventListener('click', () => {
    const open = tocHost.classList.toggle('open');
    tocToggle.setAttribute('aria-expanded', String(open));
  });
  search.addEventListener('input', () => {
    $('.toc-body', tocHost).replaceWith(buildToc(manual.chapters, chapter.slug, search.value));
  });

  return el('div.view', {}, [
    el('div.study', {}, [tocHost, el('div.study-main', {}, [chapterView(chapter)])]),
  ]);
}
