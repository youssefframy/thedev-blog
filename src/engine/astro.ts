// Astro adapter (ClientRouter). Call start(setup) once from the layout's <script>.
import { boot, cleanup, enter, leave, setTarget, syncFlags } from './index';

let navigating = false;
let curtained = false;

// Article <-> list navigation keeps Astro's shared-element title morph: no curtain there.
const sharedElement = (from: URL, to: URL) => /\/blog\//.test(from.pathname) || /\/blog\//.test(to.pathname);

export function start(setup?: () => void) {
  document.addEventListener('astro:before-preparation', (e) => {
    navigating = true;
    curtained = !sharedElement(e.from, e.to) && e.navigationType === 'push';
    if (!curtained) return;
    setTarget(e.to.pathname);
    const load = e.loader;
    e.loader = async () => { await Promise.all([leave(), load()]); };
  });
  document.addEventListener('astro:before-swap', () => cleanup());
  document.addEventListener('astro:after-swap', () => syncFlags());
  document.addEventListener('astro:page-load', () => {
    if (!navigating) return; // first load is booted below
    navigating = false;
    void enter({ transition: curtained, scrollTop: curtained });
  });
  boot(setup);
}
