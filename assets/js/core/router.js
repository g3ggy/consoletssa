/* =====================================================================
   router.js — routing su hash, un modulo alla volta.
   Ogni modulo espone { render(params) -> Node, destroy?(), update?() }.
   Il modulo precedente viene sempre distrutto: niente loop di
   animazione orfani che continuano a girare in sottofondo.

   I rimandi: gli indirizzi vecchi (#/simulazioni, #/progressi) e i nomi
   delle sezioni (#/bordo) portano a una pagina vera, e l'indirizzo si
   corregge al posto, senza un passo in più nella cronologia — il tasto
   indietro non deve rimbalzare sul rimando.
   ===================================================================== */

const routes = new Map();
const alias = new Map();
let outlet = null;
let current = null;      // { name, mod, node }
let onChange = () => {};
let iniziale = 'studio';
let primaVolta = true;

export function defineRoute(name, loader) {
  routes.set(name, loader);
}

export function defineAlias(da, a) {
  alias.set(da, a);
}

export function parseHash(hash = location.hash) {
  const clean = hash.replace(/^#\/?/, '');
  const [name, ...rest] = clean.split('/').filter(Boolean);
  return { name: name || iniziale, params: rest };
}

export const currentRoute = () => parseHash();

export function navigate(name, ...params) {
  const target = `#/${[name, ...params].filter(Boolean).join('/')}`;
  if (location.hash === target) { resolve(); return; }
  location.hash = target;
}

function seguiRimando({ name, params }) {
  if (!alias.has(name)) return { name, params };
  const vero = alias.get(name);
  history.replaceState(null, '', `#/${[vero, ...params].join('/')}`);
  return { name: vero, params };
}

/* La pagina nuova entra con una dissolvenza breve dove il browser sa
   farla (View Transitions: Safari 18, Chrome 111, Firefox 144) e al volo
   dove no. In una scheda nascosta il browser salta la dissolvenza ma
   esegue lo stesso il cambio: `ready` allora fallisce, e va ignorato. */
async function sostituisci(node) {
  const cambia = () => outlet.replaceChildren(node);
  if (!document.startViewTransition) { cambia(); return; }
  const transizione = document.startViewTransition(cambia);
  transizione.ready.catch(() => {});
  await transizione.updateCallbackDone;
}

/* Il fuoco va sul contenuto, perché chi naviga da tastiera o col
   lettore di schermo sappia che la pagina è cambiata. Non al primo
   caricamento, e non se il modulo ha già messo il fuoco dove serve. */
function spostaFuoco() {
  if (!primaVolta && !outlet.contains(document.activeElement)) outlet.focus({ preventScroll: true });
  primaVolta = false;
}

async function resolve() {
  const { name, params } = seguiRimando(parseHash());
  const loader = routes.get(name) || routes.get(iniziale);
  if (!loader) return;

  if (current && current.name !== name) {
    try { current.mod.destroy?.(); } catch (err) { console.error('[router] destroy fallito', err); }
    current = null;
  }

  try {
    if (current && current.name === name) {
      // stessa vista, parametri diversi: lasciamo aggiornare il modulo
      if (current.mod.update) { current.mod.update(params); onChange(name, params); return; }
      current.mod.destroy?.();
      current = null;
    }
    const mod = await loader();
    const node = await mod.render(params);
    await sostituisci(node);
    outlet.scrollTop = 0;
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    spostaFuoco();
    current = { name, mod, node };
    onChange(name, params);
  } catch (err) {
    console.error('[router] impossibile aprire la vista', name, err);
    outlet.replaceChildren(errorView(name, err));
  }
}

function errorView(name, err) {
  const messaggio = String(err && err.message ? err.message : err);
  /* Un errore di import quasi sempre significa che il browser tiene in
     cache un file vecchio accanto a uno nuovo: ricaricare risolve. */
  const versioniMescolate = /does not provide an export|failed to fetch|Importing a module|MIME/i.test(messaggio);

  const div = document.createElement('div');
  div.className = 'card';
  div.innerHTML = `<p class="lbl">Errore</p>
    <p>La sezione <b>${name}</b> non si è caricata.</p>
    ${versioniMescolate
    ? `<p>Il browser sta tenendo in memoria una versione precedente della console accanto a
       quella nuova. <b>Ricarica la pagina</b> e si sistema.</p>
       <p><button class="btn pri" id="ricarica-ora" type="button">Ricarica adesso</button></p>`
    : `<p><small>Se stai aprendo il file con doppio clic (protocollo <code>file://</code>) il browser
       blocca il caricamento dei moduli e dei contenuti: serve un piccolo server locale
       (<code>python3 -m http.server</code>) oppure la versione pubblicata su GitHub Pages.</small></p>`}
    <p><small>${messaggio}</small></p>`;
  div.querySelector('#ricarica-ora')?.addEventListener('click', () => {
    // svuota le cache prima di ricaricare, così non si ripresenta
    if ('caches' in window) {
      caches.keys().then((k) => Promise.all(k.map((x) => caches.delete(x))))
        .finally(() => window.location.reload(true));
    } else window.location.reload(true);
  });
  return div;
}

/** @param {{ iniziale?: string }} opzioni  la pagina di un indirizzo vuoto */
export function startRouter(outletEl, changeHandler, opzioni = {}) {
  outlet = outletEl;
  onChange = changeHandler || onChange;
  if (opzioni.iniziale) iniziale = opzioni.iniziale;
  window.addEventListener('hashchange', resolve);
  resolve();
}
