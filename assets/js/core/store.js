/* =====================================================================
   store.js — le preferenze in localStorage, immutabili in lettura.
   Ogni scrittura produce un nuovo oggetto: niente mutazioni in-place.

   Solo preferenze (tema, suoni, assetto): le regole stanno in
   preferenze.js, che è puro. I progressi della 1.x non ci sono più —
   la chiave vecchia si legge una volta, se ne salvano suoni e assetto,
   e si cancella, così non restano dati fantasma.
   ===================================================================== */

import {
  CHIAVE, CHIAVE_VECCHIA, PREFERENZE_INIZIALI, normalizza, migraDaVecchie,
} from './preferenze.js';

const listeners = new Set();
let state = carica();

function leggiJson(chiave) {
  const grezzo = localStorage.getItem(chiave);
  return grezzo ? JSON.parse(grezzo) : null;
}

function persist(next) {
  try {
    localStorage.setItem(CHIAVE, JSON.stringify(next));
  } catch (err) {
    // archivio pieno o bloccato (navigazione privata): si va avanti in
    // memoria, ma va detto
    console.warn('[store] salvataggio non riuscito', err);
    return false;
  }
  return true;
}

/* Al primo avvio della 2.0: dai progressi vecchi si tengono le due cose
   che sono preferenze, il resto si butta. La chiave vecchia si cancella
   anche se era illeggibile: tenerla non servirebbe a nessuno. */
function migra() {
  let vecchie = null;
  try {
    vecchie = leggiJson(CHIAVE_VECCHIA);
  } catch (err) {
    console.warn('[store] progressi vecchi illeggibili, li cancello', err);
  }
  const preferenze = migraDaVecchie(vecchie);
  try {
    localStorage.removeItem(CHIAVE_VECCHIA);
  } catch (err) {
    console.warn('[store] non riesco a cancellare i progressi vecchi', err);
  }
  if (vecchie) persist(preferenze);
  return preferenze;
}

function carica() {
  try {
    const salvate = leggiJson(CHIAVE);
    return salvate ? normalizza(salvate) : migra();
  } catch (err) {
    console.warn('[store] preferenze illeggibili, riparto da quelle iniziali', err);
    return PREFERENZE_INIZIALI;
  }
}

function notifica() {
  listeners.forEach((fn) => {
    try { fn(state); } catch (err) { console.error('[store] listener in errore', err); }
  });
}

/** Le preferenze correnti (congelate: non si modificano direttamente). */
export const getState = () => state;

/** Aggiornamento immutabile: si salva e si avvisano gli iscritti. */
export function update(patch) {
  const delta = typeof patch === 'function' ? patch(state) : patch;
  state = normalizza({ ...state, ...delta });
  persist(state);
  notifica();
  return state;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Un'altra scheda ha cambiato le preferenze: si rileggono. */
export function ricarica() {
  state = carica();
  notifica();
}
