// Page transition: a purple panel wipes up with the destination typed on it like a command.
// Overlaps with fetching the next page, so it adds little latency. Article <-> list navigation
// skips it on purpose and keeps the shared-element title morph (see astro.ts).
import { gsap } from 'gsap';
import { ease, prefersReducedMotion } from './env';

const curtain = () => document.getElementById('curtain') as HTMLElement | null;
const panel = (c: HTMLElement) => c.querySelector<HTMLElement>('.curtain__panel')!;
const label = (c: HTMLElement) => c.querySelector<HTMLElement>('[data-curtain-label]')!;

let target = '';
export const setTarget = (pathname: string) => { target = pathname; };

function command(pathname: string) {
  const p = pathname.replace(/^\/(fr|es)(?=\/|$)/, '').replace(/\/$/, '');
  return p === '' ? 'cd ~' : `cd ~${p}`;
}

export function playLeave(): Promise<unknown> {
  const c = curtain();
  if (!c) return Promise.resolve();
  if (prefersReducedMotion()) {
    return Promise.resolve(gsap.timeline().set(c, { autoAlpha: 1 }).fromTo(c, { opacity: 0 }, { opacity: 1, duration: 0.15 }));
  }
  const text = command(target);
  const l = label(c);
  l.textContent = '';
  const typed = { n: 0 };
  return Promise.resolve(
    gsap.timeline()
      .set(c, { autoAlpha: 1 })
      .fromTo(panel(c), { yPercent: 100 }, { yPercent: 0, duration: 0.5, ease: ease.inOut })
      .to(typed, {
        n: text.length, duration: Math.min(0.32, text.length * 0.03), ease: 'steps(' + text.length + ')',
        onUpdate: () => { l.textContent = text.slice(0, Math.round(typed.n)); },
      }, 0.18),
  );
}

export function playEnter(): Promise<unknown> {
  const c = curtain();
  if (!c) return Promise.resolve();
  if (prefersReducedMotion()) return Promise.resolve(gsap.to(c, { autoAlpha: 0, duration: 0.15 }));
  return Promise.resolve(
    gsap.timeline()
      .to(panel(c), { yPercent: -100, duration: 0.55, ease: ease.inOut }, 0.08)
      .set(c, { autoAlpha: 0 }),
  );
}
