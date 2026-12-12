/* =====================================================================
   codici-soccorso.js — i codici che si scrivono sulla scheda di soccorso.

   Trascritti dal foglio «Codici soccorso» che gira sui mezzi del Lazio
   (Regione Lazio · ARES 118 · CRI Area Metropolitana di Roma Capitale),
   due facciate. È il foglio che si tiene accanto al tablet per compilare
   la scheda: dove porti il paziente, in che reparto, cosa gli hai fatto,
   come è successo e cosa pensi che abbia.

   Le voci sono trascritte COME SONO STAMPATE, anche dove il foglio ha
   l'aria di sbagliare: chi compila la scheda ha in mano quel foglio, e il
   banco non deve dargli un codice diverso. I punti strani sono segnati
   con `nota`, e il test li conosce uno per uno.

   La classe di patologia (C01…C20) sta in classi-patologia.js con il nome
   che ha sulla scheda cartacea; qui ci sono le voci di dettaglio, che il
   foglio raggruppa sotto un titolo suo (es. «Intossicazione» dove la
   scheda dice «Tossicologica»).
   ===================================================================== */

/* Le strutture: il codice a sei cifre è quello della destinazione. */
export const STRUTTURE = [
  { codice: '120045', nome: 'Osp. San Paolo', luogo: 'Civitavecchia' },
  { codice: '120059', nome: 'Osp. Padre Pio', luogo: 'Bracciano' },
  { codice: '120046', nome: 'Osp. L. Parodi Delfino', luogo: 'Colleferro' },
  { codice: '120049', nome: 'Osp. Ss. Gonfalone', luogo: 'Monterotondo' },
  { codice: '120051', nome: 'Osp. Civ. Coniugi Bernardini', luogo: 'Palestrina' },
  { codice: '120052', nome: 'Osp. A. Angelucci', luogo: 'Subiaco' },
  { codice: '120053', nome: 'Osp. San Giovanni Evangelista', luogo: 'Tivoli' },
  { codice: '120043', nome: 'Osp. Anzio', luogo: 'Nettuno' },
  { codice: '120044', nome: 'Osp. Riuniti Albano', luogo: 'Genzano' },
  { codice: '120047', nome: 'Osp. San Sebastiano', luogo: 'Frascati' },
  { codice: '120048', nome: 'Osp. San Giuseppe', luogo: 'Marino',
    nota: 'Sul foglio ha lo stesso codice di Velletri.' },
  { codice: '120048', nome: 'Osp. Paolo Colombo', luogo: 'Velletri',
    nota: 'Sul foglio ha lo stesso codice di Marino.' },
  { codice: '120134', nome: 'Casa di Cura Sant\'Anna', luogo: 'Pomezia' },
  { codice: '120165', nome: 'Policlinico Casilino', luogo: 'Roma' },
  { codice: '120920', nome: 'Az. Osp. Policlinico Tor Vergata', luogo: 'Roma' },
  { codice: '120267', nome: 'Ospedale Sandro Pertini', luogo: 'Roma' },
  { codice: '120058', nome: 'Osp. C.T.O. Andrea Alesini', luogo: 'Roma' },
  { codice: '120066', nome: 'Ospedale Sant\'Eugenio', luogo: 'Roma' },
  { codice: '120076', nome: 'Ospedale Generale M.G. Vannini', luogo: 'Roma' },
  { codice: '120061', nome: 'Ospedale G.B. Grassi', luogo: 'Roma' },
  { codice: '120901', nome: 'Az. Osp. San Camillo-Forlanini', luogo: 'Roma' },
  { codice: '120072', nome: 'Ospedale Gemelli - Isola Tiberina', luogo: 'Roma' },
  { codice: '120026', nome: 'Ospedale Generale Santo Spirito', luogo: 'Roma' },
  { codice: '120030', nome: 'Ospedale Regionale Oftalmico', luogo: 'Roma' },
  { codice: '120071', nome: 'Ospedale San Pietro Fatebenefratelli', luogo: 'Roma' },
  { codice: '120073', nome: 'Ospedale San Carlo di Nancy', luogo: 'Roma' },
  { codice: '120180', nome: 'Aurelia Hospital', luogo: 'Roma' },
  { codice: '120903', nome: 'Az. Compl. Osp. San Filippo Neri', luogo: 'Roma' },
  { codice: '120904', nome: 'Osp. Pediatrico Bambino Gesù', luogo: 'Roma' },
  { codice: '120905', nome: 'Policlinico Agostino Gemelli e C.I.C.', luogo: 'Roma' },
  { codice: '120034', nome: 'Istituto Odontoiatrico G. Eastman', luogo: 'Roma' },
  { codice: '120902', nome: 'Az. Osp. San Giovanni Addolorata', luogo: 'Roma' },
  { codice: '120906', nome: 'Policlinico Umberto I', luogo: 'Roma' },
  { codice: '120919', nome: 'Az. Osp. Sant\'Andrea', luogo: 'Roma' },
  { codice: '120074', nome: 'Osp. Gen. di zona Cristo Re', luogo: 'Roma' },
];

export const REPARTI = [
  { codice: '06', nome: 'Non definita' },
  { codice: '28', nome: 'Unità Spinale' },
  { codice: '30', nome: 'Neurochirurgia' },
  { codice: '32', nome: 'Neurologia' },
  { codice: '36', nome: 'Ortopedia e traumatologia' },
  { codice: '46', nome: 'Grandi ustioni pediatriche' },
  { codice: '47', nome: 'Gravi ustioni' },
  { codice: '49', nome: 'Terapia intensiva e sub-intensiva' },
  { codice: '50', nome: 'U.T.I.C. e Unità coronarica' },
  { codice: '51', nome: 'Breve osservazione' },
  { codice: '73', nome: 'Terapia intensiva e sub-int. neonatale' },
];

/* Quello che hai fatto al paziente. L'ordine è quello del foglio, che
   segue il codice. */
export const PRESTAZIONI = [
  { codice: '34.09', nome: 'Decompressione pneumotorace (PNX)' },
  { codice: '38.93', nome: 'Accesso venoso centrale' },
  { codice: '39.98', nome: 'Controllo emorragia esterna' },
  { codice: '57.94', nome: 'Cateterismo vescicale' },
  { codice: '73.99', nome: 'Clampaggio e taglio cordone ombelicale dopo il parto' },
  { codice: '79.70', nome: 'Riduzione chiusa di lussazione' },
  { codice: '86.59', nome: 'Sutura di ferita' },
  { codice: '89.52', nome: 'Elettrocardiogramma' },
  { codice: '89.61', nome: 'Monitoraggio della pressione arteriosa sistemica' },
  { codice: '89.65.4', nome: 'Capnometria' },
  { codice: '89.65.5', nome: 'Controllo saturazione O₂' },
  { codice: '89.7', nome: 'Visita generale' },
  { codice: '90.27.1', nome: 'Glicemia su sangue capillare' },
  { codice: '93.52', nome: 'Immobilizzazione colonna con collare cervicale' },
  { codice: '93.54', nome: 'Immobilizzazione arti' },
  { codice: '93.54.1', nome: 'Bendaggio arti' },
  { codice: '93.57', nome: 'Medicazioni varie' },
  { codice: '93.57.1', nome: 'Medicazione di ustioni' },
  { codice: '93.59.1', nome: 'Immobilizzazione colonna con estricatore' },
  { codice: '93.59.2', nome: 'Immobilizzazione colonna con materassino a depressione' },
  { codice: '93.59.3', nome: 'Immobilizzazione colonna con tavola spinale' },
  { codice: '93.90', nome: 'Respirazione a pressione positiva continua (c-pap)' },
  { codice: '93.93', nome: 'Ventilazione con pallone autoespandibile' },
  { codice: '93.94', nome: 'Somministrazione farmaci con aerosol' },
  { codice: '93.96', nome: 'Somministrazione ossigeno' },
  { codice: '94.29', nome: 'Gestione paziente in agitazione psicomotoria' },
  { codice: '94.35', nome: 'Gestione paziente in agitazione psicomotoria (in crisi)' },
  { codice: '94.38', nome: 'Supporto psicologico al paziente' },
  { codice: '96.01.1', nome: 'Aspirazione secreti' },
  { codice: '96.02', nome: 'Inserzione tubo orotracheale (o altro presidio sovra- o sotto-glottico)' },
  { codice: '96.04', nome: 'Inserzione di tubo endotracheale' },
  { codice: '96.07', nome: 'Posizionamento sondino nasogastrico' },
  { codice: '96.26', nome: 'Riduzione manuale di prolasso rettale' },
  { codice: '96.27', nome: 'Riduzione manuale di ernia' },
  { codice: '96.70', nome: 'Ventilazione meccanica' },
  { codice: '98.01', nome: 'Disostruzione vie aeree' },
  { codice: '98.14', nome: 'Rimozione corpo estraneo laringe' },
  { codice: '98.15', nome: 'Rimozione corpo estraneo trachea' },
  { codice: '99.10', nome: 'Trombolisi' },
  { codice: '99.18', nome: 'Accesso venoso periferico' },
  { codice: '99.2', nome: 'Iniezione o infusione di farmaci e liquidi' },
  { codice: '99.29.0', nome: 'Infusione intraossea per liquidi e farmaci' },
  { codice: '99.60', nome: 'Rianimazione cardiopolmonare di base' },
  { codice: '99.62', nome: 'Terapie cardiache elettriche (cardioversione, pacing, defibrillazione manuale)' },
  { codice: '99.62.1', nome: 'Defibrillazione semiautomatica' },
  { codice: '99.63', nome: 'Massaggio cardiaco esterno a torace chiuso' },
  { codice: '99.84.1', nome: 'Decontaminazione singola (in caso di evento CBRN)' },
  { codice: '99.88.1', nome: 'Prevenzione ipotermia' },
  { codice: '99.99.2', nome: 'Estricazione di incastrati' },
  { codice: '99.99.3', nome: 'Determinazione CO ambientale' },
];

/* Come è successo. */
export const DINAMICHE = [
  { codice: '00', nome: 'Non definita' },
  { codice: '01', nome: 'Precipitato da < 3 m' },
  { codice: '02', nome: 'Precipitato da > 3 m' },
  { codice: '03', nome: 'Aggressione' },
  { codice: '04', nome: 'Arma bianca' },
  { codice: '05', nome: 'Arma da fuoco' },
  { codice: '06', nome: 'Violenza sessuale' },
  { codice: '07', nome: 'Morso di animale' },
  { codice: '08', nome: 'Esplosione' },
  { codice: '09', nome: 'Incendio' },
  { codice: '10', nome: 'Incidente d\'auto' },
  { codice: '11', nome: 'Incidente moto' },
  { codice: '12', nome: 'Incidente mezzo pesante' },
  { codice: '13', nome: 'Incidente bicicletta' },
  { codice: '14', nome: 'Incidente pedone' },
  { codice: '15', nome: 'Proiettato' },
  { codice: '16', nome: 'Incastrato' },
  { codice: '17', nome: 'Tuffo / immersione' },
  { codice: '18', nome: 'Altra dinamica' },
  { codice: '19', nome: 'Soccorso a persona' },
];

/* Cosa pensi che abbia: la condizione clinica di dettaglio. `classe` è la
   chiave in classi-patologia.js; `gruppo` è il titolo che il foglio
   stampa sopra le voci. */
export const CONDIZIONI = [
  { classe: 'C01', gruppo: 'Traumatica', voci: [
    ['C0101', 'Cranio'], ['C0102', 'Torace'], ['C0103', 'Addome'], ['C0104', 'Arti'],
    ['C0105', 'Rachide'], ['C0106', 'Emorragia'], ['C0107', 'Amputazione'],
    ['C0108', 'Ferita'], ['C0109', 'Frattura'], ['C0110', 'Contusione'],
    ['C0111', 'Ustione'], ['C0112', 'Folgorazione / elettrocuzione'],
    ['C0113', 'Lesioni da freddo'], ['C0114', 'Lesione agli occhi'],
    ['C0115', 'Politraumatismo'], ['C0116', 'Altra traumatica'],
  ] },
  { classe: 'C02', gruppo: 'Cardiologica', voci: [
    ['C0201', 'Crisi ipertensiva'], ['C0202', 'Scompenso cardiocircolatorio'],
    ['C0203', 'Dolore toracico'], ['C0204', 'Cardiopalmo / aritmia'],
    ['C0205', 'Arresto cardio-circolatorio'], ['C0206', 'Sindrome coronarica acuta'],
    ['C0209', 'Altra cardio-circolatoria'],
  ] },
  { classe: 'C03', gruppo: 'Respiratoria', voci: [
    ['C0301', 'Distress respiratorio'], ['C0302', 'Corpo estraneo'],
    ['C0303', 'Crisi asmatica'], ['C0304', 'Immersione / sommersione'],
    ['C0305', 'Insufficienza respiratoria cronica'], ['C0309', 'Altra respiratoria'],
  ] },
  { classe: 'C04', gruppo: 'Neurologica', voci: [
    ['C0401', 'Convulsioni'], ['C0402', 'Cefalea'], ['C0403', 'Coma'], ['C0404', 'Ictus'],
    ['C0405', 'Decadimento psichico'], ['C0406', 'Perdita di coscienza'],
    ['C0409', 'Altra neurologica'],
  ] },
  { classe: 'C05', gruppo: 'Psichiatrica', voci: [
    ['C0501', 'Tentato suicidio'], ['C0502', 'Agitazione psicomotoria'],
    ['C0509', 'Altra psichiatrica'],
  ] },
  { classe: 'C06', gruppo: 'Neoplastica', voci: [['C0601', 'Neoplasia']] },
  { classe: 'C07', gruppo: 'Intossicazione', voci: [
    ['C0700', 'Intossicazione etilica'], ['C0701', 'Ossido di carbonio'],
    ['C0702', 'Farmaci'], ['C0703', 'Alimenti'], ['C0704', 'Sostanze chimiche'],
    ['C0705', 'Overdose / stupefacenti'], ['C0709', 'Altra intossicazione'],
  ] },
  { classe: 'C08', gruppo: 'Metabolica', voci: [
    ['C0801', 'Iperglicemia'], ['C0802', 'Ipoglicemia'], ['C0809', 'Altra metabolica'],
  ] },
  { classe: 'C09', gruppo: 'Gastroenterologica', voci: [
    ['C0901', 'Emorragia digestiva'], ['C0902', 'Dolore addominale'],
    ['C0909', 'Altra gastroenterologica'],
  ] },
  { classe: 'C10', gruppo: 'Urologica', voci: [
    ['C1001', 'Colica renale'], ['C1002', 'Ritenzione urinaria'], ['C1009', 'Altra urologica'],
  ] },
  { classe: 'C11', gruppo: 'Oftalmologica', voci: [
    ['C1101', 'Corpo estraneo'], ['C1109', 'Altra oftalmologica'],
  ] },
  { classe: 'C12', gruppo: 'Otorinolaringoiatrica', voci: [
    ['C1201', 'Ferita penetrante occhio', 'Sul foglio sta sotto l\'otorinolaringoiatrica.'],
    ['C1209', 'Altra otorinolaringoiatrica'],
  ] },
  { classe: 'C13', gruppo: 'Dermatologica', voci: [
    ['C1301', 'Parassitosi'], ['C1302', 'Reazione orticaloide'], ['C1309', 'Altra dermatologica'],
  ] },
  { classe: 'C14', gruppo: 'Ostetrico-ginecologica', voci: [
    ['C1401', 'Parto'], ['C1402', 'Metrorragia'], ['C1403', 'Minaccia aborto'],
    ['C1409', 'Altra ostetrico-ginecologica'],
  ] },
  { classe: 'C15', gruppo: 'Infettiva', voci: [
    ['C1501', 'Stato febbrile'], ['C1509', 'Altra infettiva'],
  ] },
  { classe: 'C19', gruppo: 'Contaminazione', voci: [
    ['C1901', 'Stato febbrile', 'Così sul foglio, ripetuto dall\'infettiva.'],
    ['C1902', 'Esposizione agenti contaminanti CBRN'],
    ['C1909', 'Altra patologia'],
  ] },
  { classe: 'C20', gruppo: 'Patologia non identificata', voci: [
    ['C2001', 'Patologia non identificata'],
  ] },
];

/* Le cinque sezioni nell'ordine in cui si compila la scheda. */
export const SEZIONI_CODICI = [
  { key: 'dinamica', titolo: 'Dinamica dell\'evento' },
  { key: 'condizione', titolo: 'Condizione clinica' },
  { key: 'prestazioni', titolo: 'Prestazioni sanitarie' },
  { key: 'strutture', titolo: 'Strutture sanitarie' },
  { key: 'reparti', titolo: 'Reparti specialistici' },
];

/* Tutte le voci in una lista piatta, per la ricerca: { sezione, codice,
   nome, dettaglio?, nota? }. Pura: costruisce oggetti nuovi ogni volta. */
export function vociCodici() {
  return [
    ...DINAMICHE.map((v) => ({ sezione: 'dinamica', ...v })),
    ...CONDIZIONI.flatMap((g) => g.voci.map(([codice, nome, nota]) => ({
      sezione: 'condizione', codice, nome, dettaglio: g.gruppo, ...(nota ? { nota } : {}),
    }))),
    ...PRESTAZIONI.map((v) => ({ sezione: 'prestazioni', ...v })),
    ...STRUTTURE.map(({ luogo, ...v }) => ({ sezione: 'strutture', ...v, dettaglio: luogo })),
    ...REPARTI.map((v) => ({ sezione: 'reparti', ...v })),
  ];
}
