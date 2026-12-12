/* =====================================================================
   striscia-monitor.js — il monitor ridotto a una riga, per il telefono.

   Su 390 punti il LIFEPAK intero, con le sette tessere sotto, prendeva
   tutta la prima schermata: per leggere il diario lo facevi scorrere
   via, e i numeri non li vedevi più proprio mentre agivi. La striscia
   sta incollata sotto la testata con quello che il monitor misura
   davvero — frequenza, saturazione, pressione — più da quanto sei sul
   posto e com'è la coscienza. Toccata, apre il LIFEPAK intero.

   Scrive quello che il LIFEPAK ha già scritto (`lp.letture()`), scarti
   compresi: i due schermi non devono mai dire due numeri diversi.
   ===================================================================== */

import { el } from './dom.js';
import { icon } from './ui.js';
import { TRATTINI, lunghezzaValore } from './valori-monitor.js';

function cella(chiave, nome) {
  const valore = el('b.str-v', { text: TRATTINI });
  const nota = el('span.str-nota');
  const nodo = el(`span.str-cella.str-${chiave}`, {}, [el('span.str-k', { text: nome }), valore, nota]);
  return { nodo, valore, nota };
}

function scrivi(c, testo, { spento = false, allarmato = false, nota = '', critico = false } = {}) {
  c.valore.textContent = testo;
  c.nodo.dataset.lungo = lunghezzaValore(testo);
  c.nodo.classList.toggle('spento', spento);
  c.nodo.classList.toggle('allarmato', allarmato);
  c.nota.textContent = nota;
  c.nota.classList.toggle('critico', critico);
}

/* Per il lettore di schermo: «trattino trattino trattino» non dice niente. */
const detto = (r, testo) => (r.spento ? 'non rilevata' : testo);

/**
 * @param {object} opzioni  { onApri } — cosa fa il tocco
 */
export function creaStriscia({ onApri }) {
  const celle = {
    hr: cella('hr', 'FC'),
    spo2: cella('spo2', 'SpO₂'),
    nibp: cella('nibp', 'PA'),
  };
  const sulPosto = cella('tempo', 'Sul posto');
  const tasto = el('button.str-tasto', { type: 'button', 'aria-label': 'Apri il monitor', onclick: onApri }, [
    celle.hr.nodo, celle.spo2.nodo, celle.nibp.nodo, sulPosto.nodo,
    el('span.str-apri', {}, [icon('avanti')]),
  ]);

  return {
    nodo: el('div.int-striscia', {}, [tasto]),

    /**
     * @param {object} letture  quello che ha scritto il LIFEPAK
     * @param {object} piede    { tempo: '2:30', stato: { testo, critico } }
     */
    aggiorna(letture, { tempo, stato }) {
      scrivi(celle.hr, letture.hr.testo, letture.hr);
      scrivi(celle.spo2, letture.spo2.testo, letture.spo2);
      /* Qui c'è posto per la minima accanto alla massima: la pressione si
         legge intera, e sotto c'è da quanto è stata misurata — è così che
         una pressione vecchia si riconosce. */
      const pa = letture.nibp;
      const paTesto = pa.minima ? `${pa.testo}/${pa.minima}` : pa.testo;
      scrivi(celle.nibp, paTesto, { spento: pa.spento, allarmato: pa.allarmato, nota: pa.ora });
      scrivi(sulPosto, tempo, { nota: stato.testo, critico: stato.critico });
      tasto.setAttribute('aria-label', [
        `Apri il monitor. Frequenza ${detto(letture.hr, letture.hr.testo)}`,
        `saturazione ${detto(letture.spo2, letture.spo2.testo)}`,
        `pressione ${detto(pa, paTesto)}${pa.ora ? `, misurata ${pa.ora}` : ''}`,
        `${stato.testo}.`,
      ].join(', '));
    },

    /** Un valore appena cambiato lampeggia, come sul LIFEPAK: è così che
        si vede l'effetto dell'ossigeno senza doverlo scrivere. */
    evidenzia(chiave) {
      const c = celle[chiave];
      if (!c) return;
      c.nodo.classList.remove('str-cambiato');
      void c.nodo.offsetWidth; // riavvia l'animazione
      c.nodo.classList.add('str-cambiato');
    },
  };
}
