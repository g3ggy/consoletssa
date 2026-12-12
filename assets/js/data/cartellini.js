/* =====================================================================
   cartellini.js — il cartellino che arriva dalla centrale sul tablet.

   La struttura ricalca il CARTELLINO DI CO118 che vedete sul Toughbook:
   i campi in colonna, il giudizio di sintesi in tre caselle (luogo,
   patologia, criticità), e in fondo il riquadro SCENARIO con il proprio
   codice.

   Luogo e classe sono i codici della scheda ARES: la lettera del luogo
   (data/luoghi-evento.js) e la classe di patologia
   (data/classi-patologia.js). Messi insieme alla criticità danno il
   giudizio di sintesi, che sul cartellino vero sta in tre caselle e,
   attaccato, nello SCENARIO. Il `motivo` è la nota della centrale in
   stampatello: «DOLORE TORACICO DA 40 MIN».
   ===================================================================== */

const CRITICITA_DA_CODICE = { ROSSO: 'R', GIALLO: 'G', VERDE: 'V', BIANCO: 'B' };

/* Quello che cambia da caso a caso. Il resto viene ricavato dallo
   scenario stesso: indirizzo, testo della chiamata, criticità. */
const DETTAGLI = {
  toracico: {
    classe: 'C02', luogo: 'K',
    motivo: 'DOLORE TORACICO DA 40 MIN', collaborativo: 'SI',
    note: 'SECONDO PIANO, SCALE STRETTE, NO ASCENSORE',
    coordinate: '[41.9027 12.4963]', operatore: '50412',
    data: '18/08/2026 07:42:11', persone: 'SOLA',
  },
  bpco: {
    classe: 'C03', luogo: 'K',
    motivo: 'DIFFICOLTA RESPIRATORIA IN BPCO NOTA', collaborativo: 'SI',
    note: 'OSSIGENOTERAPIA DOMICILIARE — APRE LA BADANTE',
    coordinate: '[41.8894 12.5021]', operatore: '50388',
    data: '18/08/2026 05:14:03', persone: 'SOLA',
  },
  arresto: {
    classe: 'C02', luogo: 'P',
    motivo: 'CADUTO A TERRA — RESPIRA STRANO', collaborativo: '-',
    note: 'OPEN SPACE AL PIANO TERRA, ACCESSO DA VIA PRINCIPALE',
    coordinate: '[41.8719 12.4801]', operatore: '50401',
    data: '18/08/2026 10:42:55', persone: 'SOLA',
  },
  shock: {
    classe: 'C19', luogo: 'K',
    motivo: 'SI SENTE FIACCO', collaborativo: 'SI',
    note: 'CHIAMA LA MOGLIE — NIENTE ALTRO RIFERITO',
    coordinate: '[41.8567 12.5334]', operatore: '50377',
    data: '18/08/2026 11:07:20', persone: 'SOLA',
  },
  ipoglicemia: {
    classe: 'C04', luogo: 'S',
    motivo: 'UOMO CONFUSO E AGGRESSIVO SU MARCIAPIEDE', collaborativo: 'NO',
    note: 'PASSANTI RIFERISCONO STATO DI EBBREZZA — VALUTARE FF.OO.',
    coordinate: '[41.9012 12.4877]', operatore: '50366',
    data: '18/08/2026 14:31:09', persone: 'SOLA',
  },
  incidente: {
    classe: 'C01', luogo: 'S',
    motivo: 'INCIDENTE STRADALE AUTO CONTRO PALO', collaborativo: 'SI',
    note: 'UN OCCUPANTE ANCORA IN VETTURA — LIQUIDI A TERRA — VVF NON SUL POSTO',
    coordinate: '[41.9231 12.4402]', operatore: '50415',
    data: '18/08/2026 21:58:44', persone: 'SOLA',
  },
  anticoagulante: {
    classe: 'C01', luogo: 'K',
    motivo: 'CADUTA ACCIDENTALE CON TRAUMA CRANICO', collaborativo: 'SI',
    note: 'PAZIENTE COSCIENTE — PRESENTE LA FIGLIA',
    coordinate: '[41.8802 12.5119]', operatore: '50392',
    data: '18/08/2026 17:22:36', persone: 'SOLA',
  },
  anafilassi: {
    classe: 'C19', luogo: 'K',
    motivo: 'PUNTURA DI IMENOTTERO — SI STA GONFIANDO', collaborativo: 'SI',
    note: 'NIDO DI CALABRONI SEGNALATO NEL GIARDINO',
    coordinate: '[41.9455 12.5688]', operatore: '50404',
    data: '18/08/2026 16:05:12', persone: 'SOLA',
  },
  cocaina: {
    classe: 'C02', luogo: 'K',
    motivo: 'FREQUENZA CARDIACA ELEVATA — MALESSERE', collaborativo: 'SI',
    note: 'CHIAMA UN AMICO — RETICENTE AL TELEFONO',
    coordinate: '[41.8988 12.4712]', operatore: '50381',
    data: '18/08/2026 04:47:58', persone: 'SOLA',
  },
  ictus: {
    classe: 'C04', luogo: 'K',
    motivo: 'NON PARLA BENE E NON MUOVE IL BRACCIO DESTRO', collaborativo: 'SI',
    note: 'MARITO RIFERISCE ESORDIO ORE 09:40 — PREALLERTA STROKE',
    coordinate: '[41.8641 12.5203]', operatore: '50399',
    data: '18/08/2026 10:15:02', persone: 'SOLA',
  },
  sincope: {
    classe: 'C04', luogo: 'P',
    motivo: 'LIPOTIMIA IN FILA — ORA COSCIENTE', collaborativo: 'SI',
    note: 'UFFICIO POSTALE, SALA AFFOLLATA',
    coordinate: '[41.8925 12.4998]', operatore: '50370',
    data: '18/08/2026 09:53:41', persone: 'SOLA',
  },
  schiacciamento: {
    classe: 'C01', luogo: 'L',
    motivo: 'INFORTUNIO SUL LAVORO — ARTI INTRAPPOLATI', collaborativo: 'SI',
    note: 'VVF GIA SUL POSTO — DPI E CASCO OBBLIGATORI — SCHIACCIAMENTO DA OLTRE 60 MIN',
    coordinate: '[41.9310 12.4155]', operatore: '50408',
    data: '18/08/2026 15:36:27', persone: 'SOLA',
  },
  /* casi del motore in tempo simulato */
  'toracico-v3': {
    classe: 'C02', luogo: 'K',
    motivo: 'DOLORE TORACICO DA 40 MIN', collaborativo: 'SI',
    note: 'SECONDO PIANO, SCALE STRETTE, NO ASCENSORE',
    coordinate: '[41.9027 12.4963]', operatore: '50412',
    data: '18/08/2026 07:42:11', persone: 'SOLA',
  },
  'shock-v3': {
    classe: 'C19', luogo: 'K',
    motivo: 'SI SENTE FIACCO', collaborativo: 'SI',
    note: 'CHIAMA LA MOGLIE — NIENTE ALTRO RIFERITO',
    coordinate: '[41.8567 12.5334]', operatore: '50377',
    data: '18/08/2026 11:07:20', persone: 'SOLA',
  },
  'ipoglicemia-v3': {
    classe: 'C04', luogo: 'S',
    motivo: 'UOMO CONFUSO E AGGRESSIVO SU MARCIAPIEDE', collaborativo: 'NO',
    note: 'PASSANTI RIFERISCONO STATO DI EBBREZZA — VALUTARE FF.OO.',
    coordinate: '[41.9012 12.4877]', operatore: '50366',
    data: '18/08/2026 14:31:09', persone: 'SOLA',
  },
  'incidente-v3': {
    classe: 'C01', luogo: 'S',
    motivo: 'INCIDENTE STRADALE AUTO CONTRO PALO', collaborativo: 'SI',
    note: 'UN OCCUPANTE ANCORA IN VETTURA — LIQUIDI A TERRA — VVF NON SUL POSTO',
    coordinate: '[41.9231 12.4402]', operatore: '50415',
    data: '18/08/2026 21:58:44', persone: 'SOLA',
  },
  'sincope-v3': {
    classe: 'C19', luogo: 'P',
    motivo: 'SVENUTA IN FILA — ORA COSCIENTE', collaborativo: 'SI',
    note: 'UFFICIO POSTALE — SALA AFFOLLATA E CALDA — CHIAMA IL PERSONALE',
    coordinate: '[41.8902 12.4823]', operatore: '50392',
    data: '18/08/2026 10:18:33', persone: 'SOLA',
  },
  'ictus-v3': {
    /* Nelle note NON si scrive che il marito sa dire l'ora di esordio:
       quello è il pezzo che il soccorritore deve andarsi a prendere, ed
       è la lezione del caso. La centrale dice chi c'è, non cosa sa. */
    classe: 'C04', luogo: 'K',
    motivo: 'NON PARLA BENE E NON MUOVE IL BRACCIO DESTRO', collaborativo: 'SI',
    note: 'CHIAMA IL MARITO — PRESENTE IN CASA — PIANO TERRA',
    coordinate: '[41.8798 12.5155]', operatore: '50384',
    data: '18/08/2026 08:26:52', persone: 'SOLA',
  },
  'cocaina-v3': {
    /* Stessa regola: «musica e più persone in casa» è quello che si
       sente al telefono. La sostanza la si scopre chiedendola, e in
       disparte. */
    classe: 'C02', luogo: 'K',
    motivo: 'BATTITO ACCELERATO — RIFERITO MALESSERE', collaborativo: 'SI',
    note: 'CHIAMA UN AMICO — MUSICA E PIU PERSONE IN CASA',
    coordinate: '[41.9134 12.4688]', operatore: '50399',
    data: '19/08/2026 03:47:15', persone: 'SOLA',
  },
};

/** Costruisce i dati del cartellino di uno scenario, senza inventare
    nulla: quello che non è dichiarato viene dal caso stesso. Un caso può
    portarsi la scheda con sé (`caso.cartellino`): è il cartellino
    d'esempio del tablet, che non è una missione. */
export function cartellinoDi(caso) {
  const d = caso.cartellino || DETTAGLI[caso.id] || {};
  const codice = (caso.dispatch?.codice || '').toUpperCase();
  const criticita = d.criticita || CRITICITA_DA_CODICE[codice] || 'V';
  /* Senza scheda la Centrale non sa dove né cosa: «altri luoghi» e
     «patologia non identificata» sono le risposte che la scheda stessa
     prevede per questo. */
  const luogo = d.luogo || 'Z';
  const classe = d.classe || 'C20';
  return {
    criticita,
    luogo,
    classe,
    sintesi: `${luogo}${classe}${criticita}`,
    collaborativo: d.collaborativo || '-',
    motivo: d.motivo || (caso.dispatch?.testo || '').toUpperCase(),
    note: d.note || '-',
    indirizzo: (caso.dispatch?.luogo || '-').toUpperCase(),
    coordinate: d.coordinate || '-',
    categoria: d.categoria || 'ORDINARIO',
    operatore: d.operatore || '-',
    data: d.data || '-',
    /* Sul tablet vero dice se chi chiama ha visto succedere la cosa, e
       spesso la Centrale non lo compila: lì c'è un trattino. */
    vede: d.vede || '-',
    persone: d.persone || 'SOLA',
  };
}

export const CRITICITA_ESTESA = { R: 'ROSSO', G: 'GIALLO', V: 'VERDE', B: 'BIANCO' };
