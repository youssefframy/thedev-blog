// Home-page motion. Everything is created inside onPage(), so the engine reverts it on navigation.
// The concept ("the blog is a live process") lives in three places that share one clock:
//   hero    the headline stamps in, the terminal types the real post list, uptime ticks at rest
//   stage   one variable (active post index) drives the sticky terminal, the meter and row states
//   band    topic words drift at rest and lean into scroll velocity
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ease, onPage, onScroll, prefersReducedMotion, scrollState } from '../engine';

const pad2 = (n: number) => String(n).padStart(2, '0');
const clock = (s: number) => `${pad2(Math.floor(s / 3600))}:${pad2(Math.floor(s / 60) % 60)}:${pad2(Math.floor(s) % 60)}`;

/** Type `text` into `el` on the GSAP clock; returns the tween so callers can kill it. */
function typeInto(el: HTMLElement, text: string, perChar: number) {
  const p = { n: 0 };
  return gsap.to(p, {
    n: text.length,
    duration: Math.max(0.08, text.length * perChar),
    ease: 'none',
    onUpdate: () => { el.textContent = text.slice(0, Math.round(p.n)); },
    onComplete: () => { el.textContent = text; },
  });
}

function hero(intro: gsap.core.Timeline) {
  const root = document.querySelector<HTMLElement>('[data-hero]');
  if (!root) return;
  const reduced = prefersReducedMotion();
  const q = <T extends HTMLElement>(s: string) => Array.from(root.querySelectorAll<T>(s));

  // Uptime: the idle state of the concept. One tick a second on the shared clock.
  const up = root.querySelector<HTMLElement>('[data-uptime]');
  if (up && !reduced) {
    const t0 = performance.now();
    let last = -1;
    const tick = () => {
      const s = Math.floor((performance.now() - t0) / 1000);
      if (s !== last) { last = s; up.textContent = clock(s); }
    };
    gsap.ticker.add(tick);
    cleanups.push(() => gsap.ticker.remove(tick));
  }

  // Stats count up
  q('[data-count]').forEach((el) => {
    const to = parseInt(el.dataset.count || '0', 10);
    if (reduced || to < 1) return;
    const p = { v: 0 };
    el.textContent = '0';
    intro.add(gsap.to(p, { v: to, duration: 0.9, ease: ease.out, snap: { v: 1 }, onUpdate: () => { el.textContent = String(p.v); } }), 1.1);
  });
  if (reduced) return;

  // Supporting copy lands first, then the box stamps, then "developer." types
  intro.fromTo(q('[data-hero-in]'), { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, ease: ease.out, stagger: 0.09, clearProps: 'transform' }, 0.1);
  intro.fromTo(q('[data-hero-box]'), { scale: 1.6, y: -34, autoAlpha: 0 }, { scale: 1, y: 0, autoAlpha: 1, duration: 0.55, ease: ease.stamp, clearProps: 'transform' }, 0.55);
  intro.fromTo(q('[data-hero-type]'), { clipPath: 'inset(-0.15em 100% -0.15em 0)', autoAlpha: 1 }, { clipPath: 'inset(-0.15em 0% -0.15em 0)', duration: 0.8, ease: 'steps(10)', clearProps: 'clipPath' }, 0.95);
  intro.fromTo(q('[data-hero-visual]'), { y: 50, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, ease: ease.out, clearProps: 'transform' }, 0.35);

  // Terminal types the real post list
  const body = root.querySelector<HTMLElement>('[data-term-body]');
  if (!body) return;
  const lines = Array.from(body.querySelectorAll<HTMLElement>('[data-type]'));
  const final = Array.from(body.querySelectorAll<HTMLElement>('[data-line]'));
  const texts = lines.map((l) => l.textContent || '');
  body.style.minHeight = `${body.offsetHeight}px`; // no layout shift while typing
  lines.forEach((l) => { l.textContent = ''; });
  gsap.set(final, { autoAlpha: 0 });

  const term = gsap.timeline();
  let at = 0;
  lines.forEach((l, i) => {
    const cmd = l.classList.contains('nb-prompt');
    const speed = cmd ? 0.034 : 0.009;
    const tw = typeInto(l, texts[i], speed);
    term.add(tw, at);
    at += tw.duration() + (cmd ? 0.22 : 0.07);
  });
  term.to(final, { autoAlpha: 1, duration: 0.2 }, at);
  intro.add(term, 1.0);

  cleanups.push(() => {
    lines.forEach((l, i) => { l.textContent = texts[i]; });
    body.style.minHeight = '';
  });
}

function stage() {
  const root = document.querySelector<HTMLElement>('[data-stage]');
  if (!root) return;
  const items = Array.from(root.querySelectorAll<HTMLElement>('[data-stage-item]'));
  const cmd = root.querySelector<HTMLElement>('[data-stage-cmd]')!;
  const out = root.querySelector<HTMLElement>('[data-stage-out]')!;
  const meter = root.querySelector<HTMLElement>('[data-stage-meter]')!;
  const count = root.querySelector<HTMLElement>('[data-stage-count]')!;
  const reduced = prefersReducedMotion();
  let active = 0;
  let typing: gsap.core.Tween | undefined;

  // The one variable: the active index. Everything visual below is a function of it.
  function setActive(i: number) {
    if (i === active) return;
    active = i;
    const it = items[i];
    items.forEach((el, k) => el.classList.toggle('is-active', k === i));

    const line = `cat ${it.dataset.slug}.md`;
    typing?.kill();
    if (reduced) cmd.textContent = line; else typing = typeInto(cmd, line, 0.02);

    const rows: [string, string][] = [
      ['category', it.dataset.cat || ''],
      ['date', it.dataset.date || ''],
      ['read', `${it.dataset.mins} min`],
      ['tags', it.dataset.tags || ''],
    ];
    out.replaceChildren(...rows.map(([k, v]) => {
      const row = document.createElement('span');
      row.className = 'row';
      const key = document.createElement('span');
      key.className = 'k';
      key.textContent = k;
      row.append(key, document.createTextNode(v));
      return row;
    }));
    if (!reduced) gsap.fromTo(out, { autoAlpha: 0.2, x: -6 }, { autoAlpha: 1, x: 0, duration: 0.35, ease: ease.out, clearProps: 'transform' });

    const filled = Math.round(((i + 1) / items.length) * 8);
    meter.textContent = `[${'█'.repeat(filled)}${'░'.repeat(8 - filled)}]`;
    count.textContent = `${pad2(i + 1)}/${pad2(items.length)}`;
  }

  // Active index = the row whose centre is nearest a reading line at 55% of the viewport.
  // Derived from scroll position alone, so a fast jump (anchor, end key) lands on the right row.
  let centers: number[] = [];
  const measure = () => {
    centers = items.map((el) => {
      const r = el.getBoundingClientRect();
      return r.top + window.scrollY + r.height / 2;
    });
  };
  const pick = (scrollY: number) => {
    const line = scrollY + window.innerHeight * 0.55;
    let best = 0;
    for (let i = 1; i < centers.length; i++) {
      if (Math.abs(centers[i] - line) < Math.abs(centers[best] - line)) best = i;
    }
    setActive(best);
  };
  const st = ScrollTrigger.create({
    trigger: root, start: 'top bottom', end: 'bottom top',
    onRefresh: (self) => { measure(); pick(self.scroll()); },
    onUpdate: (self) => pick(self.scroll()),
  });
  cleanups.push(() => st.kill());
}

function band() {
  const root = document.querySelector<HTMLElement>('[data-band]');
  if (!root || prefersReducedMotion()) return;
  const track = root.querySelector<HTMLElement>('[data-band-track]')!;
  const set = root.querySelector<HTMLElement>('[data-band-set]')!;
  const setX = gsap.quickSetter(track, 'x', 'px');
  const setSkew = gsap.quickSetter(track, 'skewX', 'deg');
  let x = 0;
  let skew = 0;
  let visible = true;
  const tick = (_t: number, dt: number) => {
    if (!visible) return;
    const w = set.offsetWidth;
    if (!w) return;
    const v = scrollState().velocity;
    x -= (0.7 + Math.min(Math.abs(v), 40) * 0.25) * (dt / 16.67); // idle drift + scroll lean
    if (x <= -w) x += w;
    setX(x);
    skew += (gsap.utils.clamp(-7, 7, v * -0.35) - skew) * 0.12;
    setSkew(skew);
  };
  gsap.ticker.add(tick);
  const st = ScrollTrigger.create({ trigger: root, start: 'top bottom', end: 'bottom top', onToggle: (s) => { visible = s.isActive; } });
  cleanups.push(() => { gsap.ticker.remove(tick); st.kill(); });
}

const cleanups: (() => void)[] = [];

export function setupHome() {
  // The hero terminal and any [data-open-shell] opens the interactive shell (was unwired).
  const open = () => (window as unknown as { thedevOpenShell?: () => void }).thedevOpenShell?.();
  document.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('[data-open-shell]')) open(); });
  document.addEventListener('keydown', (e) => {
    const t = e.target as HTMLElement;
    if ((e.key === 'Enter' || e.key === ' ') && t.matches?.('[data-open-shell]')) { e.preventDefault(); open(); }
  });

  onPage(({ intro }) => {
    hero(intro);
    stage();
    band();
    return () => cleanups.splice(0).forEach((c) => c());
  });
  void onScroll; // scroll feed is read through scrollState() inside the ticker
}
