/* =====================================================================
   Collaudo della faccia: carta, inchiostro, un rosso solo.

   Si legge il CSS come testo, come in stili.test.mjs. Quello che si
   controlla sono le promesse della specifica del rinnovo (decisione 2)
   che si rompono senza che nessuno se ne accorga: un grigio che scende
   sotto il 4,5:1 di notte, un font che torna a scaricarsi da Google, un
   maiuscoletto che rientra dalla finestra.
   ===================================================================== */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { CHIAVE } from '../assets/js/core/preferenze.js';

const testo = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const TOKENS = testo('assets/css/tokens.css');
/* Tutti i fogli della cartella, non un elenco scritto a mano: uno
   nuovo entra nei controlli da solo, uno cancellato ne esce. */
const FOGLI = readdirSync(new URL('../assets/css/', import.meta.url))
  .filter((f) => f.endsWith('.css')).sort();

/** [giorno, notte] di un token scritto come light-dark(#xxxxxx, #yyyyyy). */
function coppia(nome) {
  const m = new RegExp(`--${nome}:\\s*light-dark\\((#[0-9A-Fa-f]{6}),\\s*(#[0-9A-Fa-f]{6})\\)`).exec(TOKENS);
  assert.ok(m, `--${nome} non è una coppia light-dark() di esadecimali`);
  return [m[1].toUpperCase(), m[2].toUpperCase()];
}

/** Un token che non cambia fra giorno e notte. */
function fisso(nome) {
  const m = new RegExp(`--${nome}:\\s*(#[0-9A-Fa-f]{6})\\s*;`).exec(TOKENS);
  assert.ok(m, `--${nome} non è un esadecimale fisso`);
  return m[1].toUpperCase();
}

/* Contrasto WCAG 2: luminanza relativa delle due tinte. */
function luminanza(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrasto(a, b) {
  const [chiaro, scuro] = [luminanza(a), luminanza(b)].sort((x, y) => y - x);
  return (chiaro + 0.05) / (scuro + 0.05);
}

test('i testi si leggono sul fondo e sulle superfici, di giorno e di notte', () => {
  const TESTI = ['ink', 'ink-2', 'ink-3', 'cri', 'blue', 'phos', 'amber', 'violet'];
  const FONDI = ['bg', 'surface'];
  [0, 1].forEach((tema) => TESTI.forEach((t) => FONDI.forEach((f) => {
    const c = contrasto(coppia(t)[tema], coppia(f)[tema]);
    assert.ok(c >= 4.5, `${tema ? 'notte' : 'giorno'}: --${t} su --${f} fa ${c.toFixed(2)}:1`);
  })));
});

test('il bianco si legge sul rosso pieno e sulle criticità piene', () => {
  assert.ok(contrasto('#FFFFFF', fisso('cri-pieno')) >= 4.5, 'bianco sul rosso pieno');
  assert.ok(contrasto('#FFFFFF', fisso('cod-rosso')) >= 4.5, 'bianco sul codice rosso');
  assert.ok(contrasto('#FFFFFF', fisso('cod-verde')) >= 4.5, 'bianco sul codice verde');
  assert.ok(contrasto(coppia('ink')[0], fisso('cod-giallo')) >= 4.5, 'inchiostro sul codice giallo');
});

test('è la faccia approvata: carta, inchiostro, rosso CRI, blu cartellino', () => {
  assert.equal(coppia('bg')[0], '#F6F4EF');
  assert.equal(coppia('ink')[0], '#1B1E22');
  assert.equal(coppia('line')[0], '#E4E0D8');
  assert.equal(fisso('cri-pieno'), '#C8202F');
  assert.equal(coppia('blue')[0], '#1F4FA0');
  assert.equal(fisso('cod-giallo'), '#F4D03F');
});

test('lo schermo del monitor resta scuro in tutti e due i temi', () => {
  assert.equal(fisso('scope-bg'), '#0B0F12');
  assert.match(testo('assets/css/lifepak.css'), /\.lp15 \{[^}]*background:\s*#000/);
});

test('nessun carattere da scaricare', () => {
  FOGLI.forEach((f) => assert.doesNotMatch(testo(`assets/css/${f}`),
    /Barlow|IBM Plex|'Inter'|@font-face|@import/, f));
  assert.match(TOKENS, /--body:\s*-apple-system, system-ui/);
});

test('il manuale si legge in serif, a 18 px', () => {
  assert.match(TOKENS, /--serif:\s*ui-serif/);
  assert.match(TOKENS, /--fs-prosa:\s*1\.125rem/);
  const prosa = /\.prose \{([^}]*)\}/.exec(testo('assets/css/base.css'))[1];
  assert.match(prosa, /font-family:\s*var\(--serif\)/);
  assert.match(prosa, /font-size:\s*var\(--fs-prosa\)/);
});

test('niente maiuscoletto e niente monospazio decorativo, in nessun foglio', () => {
  /* Le scritte del LIFEPAK e del cartellino sono in maiuscolo perché
     così sono scritte nel testo, come sullo schermo vero: nessuna regola
     le trasforma. */
  FOGLI.forEach((f) => {
    const css = testo(`assets/css/${f}`);
    assert.doesNotMatch(css, /text-transform:\s*uppercase/, `${f}: maiuscoletto`);
    assert.doesNotMatch(css, /var\(--mono\)|var\(--disp\)/, `${f}: usa ancora i caratteri di prima`);
  });
  assert.doesNotMatch(TOKENS, /--mono:|--disp:/, 'i nomi dei caratteri di prima sono ancora definiti');
});

test('nemmeno negli stili scritti nel JavaScript', () => {
  ['modules', 'core'].forEach((dir) => {
    const cartella = new URL(`../assets/js/${dir}/`, import.meta.url);
    readdirSync(cartella).filter((f) => f.endsWith('.js')).forEach((f) => {
      assert.doesNotMatch(testo(`assets/js/${dir}/${f}`), /textTransform|var\(--mono\)|var\(--disp\)/, `${dir}/${f}`);
    });
  });
});

test('il testo segue la dimensione scelta nel telefono', () => {
  [...TOKENS.matchAll(/--fs-[\w-]+:\s*([^;]+);/g)]
    .forEach(([riga, v]) => assert.match(v.trim(), /rem$/, riga));
  FOGLI.forEach((f) => {
    [...testo(`assets/css/${f}`).matchAll(/(?:^|\})\s*(:root|html)\s*\{([^}]*)\}/gm)]
      .forEach(([, sel, corpo]) => assert.doesNotMatch(corpo, /(?:^|[;\s])font-size\s*:/,
        `${f}: ${sel} fissa la dimensione del testo, e il telefono non la può più cambiare`));
  });
});

test('il tema segue il telefono, e le impostazioni lo possono fissare', () => {
  assert.match(TOKENS, /:root \{\s*color-scheme:\s*light dark;/);
  assert.match(TOKENS, /meta\[name="color-scheme"\]\[content="light"\]\)\s*\{\s*color-scheme:\s*light;/);
  assert.match(TOKENS, /meta\[name="color-scheme"\]\[content="dark"\]\)\s*\{\s*color-scheme:\s*dark;/);
  FOGLI.forEach((f) => assert.doesNotMatch(testo(`assets/css/${f}`), /data-theme/, f));
});

test('nessuna barra di scorrimento sottile: il pollice deve poterla prendere', () => {
  FOGLI.forEach((f) => assert.doesNotMatch(testo(`assets/css/${f}`), /scrollbar-width:\s*thin/, f));
});

test('la pagina nasce col tema giusto, senza lampeggiare', () => {
  /* Il tema fissato si legge PRIMA dei fogli di stile, in uno script
     normale (non un modulo, che arriverebbe dopo il primo disegno). */
  const html = testo('index.html');
  assert.match(html, /<meta name="color-scheme" content="light dark">/);
  const script = html.indexOf(`'${CHIAVE}'`);
  assert.ok(script > 0, 'lo script in testa non legge le preferenze');
  assert.ok(script < html.indexOf('rel="stylesheet"'), 'lo script deve stare prima dei fogli di stile');
  assert.doesNotMatch(html, /data-theme|type="module">[^<]*consoletssa\.preferenze/);
});

test('la pagina non scarica caratteri e segue il testo del telefono', () => {
  const html = testo('index.html');
  assert.doesNotMatch(html, /fonts\.googleapis|fonts\.gstatic/);
  assert.match(html, /<meta name="text-scale" content="scale">/);
});

test('su iPhone l\'orologio di sistema resta leggibile sulla carta', () => {
  /* «black-translucent» mette l'orologio bianco sopra la pagina: sulla
     carta non si leggerebbe. */
  assert.match(testo('index.html'), /apple-mobile-web-app-status-bar-style" content="default"/);
});

test('la barra del browser e l\'icona installata hanno il colore del fondo', () => {
  const [giorno, notte] = coppia('bg');
  const html = testo('index.html');
  assert.match(html, new RegExp(`name="theme-color" content="${giorno}" media="\\(prefers-color-scheme: light\\)"`));
  assert.match(html, new RegExp(`name="theme-color" content="${notte}" media="\\(prefers-color-scheme: dark\\)"`));
  const manifest = JSON.parse(testo('manifest.webmanifest'));
  assert.equal(manifest.background_color, giorno);
  assert.equal(manifest.theme_color, giorno);
  const tema = testo('assets/js/core/tema.js');
  assert.ok(tema.includes(giorno) && tema.includes(notte), 'tema.js ha colori diversi da tokens.css');
});
