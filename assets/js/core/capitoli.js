/* =====================================================================
   capitoli.js — l'indice del manuale: filtrarlo, dividerlo in parti,
   sapere cosa viene prima e dopo, e quali missioni mettono alla prova
   un capitolo. Puro: riceve i capitoli già letti da markdown.js.
   ===================================================================== */

import { fold } from './dom.js';

/** I capitoli che parlano di qualcosa: nel titolo o nel testo. */
export function filtraCapitoli(capitoli, testo) {
  const t = fold(testo || '').trim();
  if (!t) return capitoli;
  return capitoli.filter((c) => fold(c.title).includes(t) || c.plain.includes(t));
}

/** Le parti nell'ordine del manuale, ognuna coi suoi capitoli. */
export function perParte(capitoli) {
  return capitoli.reduce((parti, c) => {
    const ultima = parti[parti.length - 1];
    if (ultima && ultima.parte === c.part) {
      return [...parti.slice(0, -1), { ...ultima, capitoli: [...ultima.capitoli, c] }];
    }
    return [...parti, { parte: c.part, titolo: c.parteTitolo || '', capitoli: [c] }];
  }, []);
}

/** Dove sei: il capitolo prima, quello dopo, e a che punto del manuale. */
export function dintorni(capitoli, slug) {
  const i = capitoli.findIndex((c) => c.slug === slug);
  if (i < 0) return null;
  return {
    prima: capitoli[i - 1] || null,
    dopo: capitoli[i + 1] || null,
    posizione: i + 1,
    totale: capitoli.length,
  };
}

/** Le missioni che mettono alla prova un capitolo: sono quelle che, nel
    debriefing, mandano a rileggerlo. Il rimando va nei due sensi. */
export function missioniDelCapitolo(slug, casi) {
  return casi.filter((c) => (c.capitoli || []).includes(slug));
}
