/* =====================================================================
   tablet.js — il tablet di bordo, e come si legge il cartellino.

   Quando il tablet suona, la prima cosa da leggere è il giudizio di
   sintesi: tre pezzi che dicono dove, cosa e quanto è grave. Qui c'è un
   cartellino d'esempio dentro il Toughpad, cosa vuol dire ogni riga, e
   una casella dove scrivere un giudizio e vederlo sciolto
   (core/sintesi.js).
   ===================================================================== */

import { el, mount } from '../core/dom.js';
import { cartellino } from '../core/cartellino.js';
import { leggiSintesi, CRITICITA } from '../core/sintesi.js';
import { LUOGHI } from '../data/luoghi-evento.js';
import { CLASSI } from '../data/classi-patologia.js';
import { ESEMPIO, LETTURA } from '../data/guida-cartellino.js';

/* Un giudizio di sintesi completo ha cinque segni (S C01 G). Finché ne
   mancano, chi sta scrivendo non ha sbagliato niente: gli si dà il
   suggerimento, non l'errore ambra a ogni tasto. */
const SEGNI_COMPLETI = 5;
const segniScritti = (testo) => String(testo ?? '').replace(/[\s.-]/g, '').length;

function esito(testo) {
  const letto = leggiSintesi(testo);
  if (!letto || segniScritti(testo) < SEGNI_COMPLETI) {
    return el('p.tab-suggerimento', { text: 'Prova con SC01G, quello del cartellino d\'esempio.' });
  }
  if (letto.errore) return el('p.tab-errore', { text: letto.errore });
  return el('dl.tab-tre', {}, [
    el('dt', { text: 'Luogo' }),
    el('dd', {}, [el('b', { text: letto.luogo.codice }), letto.luogo.nome]),
    el('dt', { text: 'Patologia' }),
    el('dd', {}, [el('b', { text: letto.classe.codice }), letto.classe.nome]),
    el('dt', { text: 'Criticità' }),
    el('dd', {}, [el(`b.crt-pieno.crt-${letto.criticita.codice}`, { text: letto.criticita.codice }), letto.criticita.nome]),
  ]);
}

function comeSiLegge() {
  return el('section.card.tab-guida', { 'aria-labelledby': 'tab-guida-titolo' }, [
    el('h2.card-titolo', { id: 'tab-guida-titolo', text: 'Come si legge' }),
    el('ol.tab-voci', {}, LETTURA.map((v) => el('li', {}, [
      el('b', { text: v.campo }),
      el('p', { text: v.testo }),
    ]))),
  ]);
}

function decifra() {
  const uscita = el('div.tab-esito', { role: 'status' }, [esito('')]);
  const campo = el('input.tab-campo', {
    id: 'tab-codice', type: 'text', maxlength: '8', placeholder: 'SC01G',
    autocomplete: 'off', autocorrect: 'off', autocapitalize: 'characters', spellcheck: 'false',
    enterkeyhint: 'done',
    oninput: (e) => mount(uscita, esito(e.target.value)),
    onkeydown: (e) => { if (e.key === 'Enter' && !e.isComposing) e.target.blur(); },
  });
  return el('section.card.tab-leggi', { 'aria-labelledby': 'tab-leggi-titolo' }, [
    el('h2.card-titolo', { id: 'tab-leggi-titolo', text: 'Leggi un giudizio di sintesi' }),
    el('label', { for: 'tab-codice', text: 'Il codice dello scenario' }),
    campo,
    uscita,
  ]);
}

function tabella(titolo, righe) {
  return el('details', {}, [
    el('summary', { text: titolo }),
    el('dl.tab-elenco', {}, righe.flatMap(([codice, nome]) => [
      el('dt', {}, [codice]),
      el('dd', { text: nome }),
    ])),
  ]);
}

function tabelle() {
  return el('section.card.tab-tabelle', { 'aria-labelledby': 'tab-tabelle-titolo' }, [
    el('h2.card-titolo', { id: 'tab-tabelle-titolo', text: 'Le lettere e i numeri' }),
    tabella('Il luogo: sette lettere', Object.entries(LUOGHI)),
    tabella('La patologia: diciassette classi', Object.values(CLASSI).map((c) => [c.codice, c.label])),
    tabella('La criticità: quattro colori', Object.entries(CRITICITA)
      .map(([k, nome]) => [el(`span.crt-pieno.crt-${k}`, { text: k }), nome])),
  ]);
}

export function render() {
  return el('div.view.tab', {}, [
    el('div.view-head', {}, [
      el('h1', { text: 'Il tablet di bordo' }),
      el('p', { text: 'Quando la Centrale manda la missione, il cartellino arriva qui. Questo è un esempio inventato: leggilo dall\'alto, come se avesse appena suonato.' }),
    ]),
    el('div.tab-griglia', {}, [
      el('div.tab-strumento', {}, [cartellino(ESEMPIO, { cornice: true })]),
      el('div.tab-colonna', {}, [comeSiLegge(), decifra(), tabelle()]),
    ]),
  ]);
}
