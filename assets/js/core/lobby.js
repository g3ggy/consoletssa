/* =====================================================================
   lobby.js — come si esce, e chi entra nel sorteggio.

   Logica pura: nessun DOM, nessun orologio, nessuno stato di modulo.

   L'idea che tiene tutto: **il casuale è cieco**. Chi vede la chiamata
   prima di partire sceglie il caso che si sente di fare, e il banco
   serve esattamente all'opposto. Per questo qui c'è `estrai` e non
   `anteprima`: il caso lo si conosce quando si è già partiti.
   ===================================================================== */

/** L'assetto di partenza: equipaggio del Lazio, nessun filtro, niente esame. */
export const ASSETTO_INIZIALE = Object.freeze({
  equipaggio: 'msa',   // 'msa' con infermiere · 'msb' soli soccorritori
  tipo: 'tutti',       // 'tutti' · 'medico' · 'trauma'
  livello: 0,          // 0 ogni livello · 1 base · 2 intermedio · 3 difficile
  esame: false,
});

const EQUIPAGGI = ['msa', 'msb'];
const TIPI = ['tutti', 'medico', 'trauma'];
const LIVELLI = [0, 1, 2, 3];

/** Ripulisce un assetto che arriva da fuori — da localStorage, o da una
    versione vecchia dell'applicazione. Quello che non riconosciamo torna
    al valore iniziale invece di propagarsi. */
export function normalizzaAssetto(x) {
  const a = x || {};
  return {
    equipaggio: EQUIPAGGI.includes(a.equipaggio) ? a.equipaggio : ASSETTO_INIZIALE.equipaggio,
    tipo: TIPI.includes(a.tipo) ? a.tipo : ASSETTO_INIZIALE.tipo,
    livello: LIVELLI.includes(a.livello) ? a.livello : ASSETTO_INIZIALE.livello,
    esame: Boolean(a.esame),
  };
}

/** I casi che rispettano tipo e livello. Equipaggio ed esame non
    restringono niente: cambiano come si gioca, non cosa capita. */
export function casiAmmessi(casi = [], assetto = ASSETTO_INIZIALE) {
  const a = normalizzaAssetto(assetto);
  return casi.filter((c) => (a.tipo === 'tutti' || c.tipo === a.tipo)
    && (!a.livello || c.difficolta === a.livello));
}

/** Uno a caso fra quelli ammessi, o `null` se non ne resta nessuno.

    `null` e non un ripiego: chi ha chiesto trauma difficile e non ce n'è
    deve vederselo dire. Ripiegare su un caso qualunque sarebbe mentirgli
    sul filtro.

    `sorteggio` si inietta per i test: un collaudo che dipende da
    `Math.random` non è un collaudo. */
export function estrai(casi = [], assetto = ASSETTO_INIZIALE, sorteggio = Math.random) {
  const mazzo = casiAmmessi(casi, assetto);
  if (!mazzo.length) return null;
  const i = Math.min(mazzo.length - 1, Math.floor(sorteggio() * mazzo.length));
  return mazzo[i];
}

/* ===================== l'assetto dentro l'indirizzo ================== */
/* Le etichette si uniscono col trattino, in ordine fisso. Solo quello
   che si scosta dal normale finisce scritto: l'assetto di tutti i giorni
   lascia l'indirizzo pulito.

   Tipo e livello NON entrano: servono a estrarre, e una volta estratto
   il caso non contano più. */

export function assettoInIndirizzo(assetto) {
  const a = normalizzaAssetto(assetto);
  const parti = [];
  if (a.equipaggio === 'msb') parti.push('msb');
  if (a.esame) parti.push('esame');
  return parti.join('-');
}

/** Legge il pezzo di indirizzo. Restituisce solo quello che l'indirizzo
    può portare — equipaggio ed esame — perché il resto lì non c'è. */
export function assettoDaIndirizzo(pezzo) {
  const parti = String(pezzo || '').split('-').filter(Boolean);
  return {
    equipaggio: parti.includes('msb') ? 'msb' : 'msa',
    esame: parti.includes('esame'),
  };
}
