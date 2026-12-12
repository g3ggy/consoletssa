/* =====================================================================
   tema.js — giorno, notte, o come il telefono.

   Il tema non è una classe sulla pagina: è il <meta name="color-scheme">,
   che tokens.css legge con `light-dark()` e che dice anche al browser di
   che colore fare barre di scorrimento e campi (guida dark-mode-toggle).
   Lo script in testa a index.html fa la stessa cosa al caricamento,
   prima di disegnare; qui la si rifà quando cambi idea dalle
   impostazioni o da un'altra scheda.

   I due colori sono il --bg di tokens.css: tests/faccia.test.mjs
   controlla che restino uguali.
   ===================================================================== */

import { schemaColore } from './preferenze.js';

const FONDO = Object.freeze({ light: '#F6F4EF', dark: '#141619' });

export function applicaTema(tema) {
  const schema = schemaColore(tema);
  document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', schema);
  /* La barra del browser. Col tema che segue il telefono ogni meta tiene
     il suo colore e decide la sua media query; con un tema fissato tutte
     e due prendono quello. */
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
    m.setAttribute('content', FONDO[schema] || FONDO[m.dataset.schema]);
  });
}
