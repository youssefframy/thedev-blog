// Declarative motion through data attributes (one reveal system for the whole site):
//   data-split="lines|words|chars"   masked text reveal (SplitText, text stays real text)
//   data-reveal="up|stamp|clip"      block reveal; "stamp" lands hard and collapses its shadow
//   data-intro                       play with the page intro instead of on scroll
//   data-delay="0.2"                 extra seconds
//   data-stagger                     on a parent: reveal its direct children in sequence
// Everything is skipped under reduced motion; CSS keeps content visible without JS.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { ease, prefersReducedMotion } from './env';

gsap.registerPlugin(ScrollTrigger, SplitText);

const durations = { lines: 1.1, words: 0.9, chars: 0.7 } as const;
const staggers = { lines: 0.08, words: 0.04, chars: 0.02 } as const;

function splitTween(el: HTMLElement, isIntro: boolean) {
  const type = (el.dataset.split || 'lines') as keyof typeof durations;
  const delay = parseFloat(el.dataset.delay || '0');
  const s = { tween: undefined as gsap.core.Tween | undefined, done: false, requested: false };
  SplitText.create(el, {
    type: type === 'lines' ? 'lines' : `lines,${type}`,
    mask: 'lines',
    autoSplit: true,
    linesClass: 'split-line',
    onSplit(self) {
      gsap.set(el, { visibility: 'visible' });
      if (s.done) return;
      const targets = type === 'lines' ? self.lines : type === 'words' ? self.words : self.chars;
      s.tween = gsap.from(targets, {
        yPercent: 105,
        duration: durations[type],
        stagger: staggers[type],
        ease: ease.out,
        delay,
        paused: isIntro && !s.requested,
        onComplete: () => { s.done = true; },
        scrollTrigger: isIntro ? undefined : { trigger: el, start: 'top 90%', once: true },
      });
      return s.tween;
    },
  });
  return () => { s.requested = true; s.tween?.play(); };
}

function blockTween(el: HTMLElement, paused: boolean) {
  const kind = el.dataset.reveal || 'up';
  const delay = parseFloat(el.dataset.delay || '0');
  const from: gsap.TweenVars =
    kind === 'clip' ? { clipPath: 'inset(0% 100% 0% 0%)', autoAlpha: 1 }
    : kind === 'stamp' ? { scale: 1.07, y: -14, autoAlpha: 0 }
    : { y: 36, autoAlpha: 0 };
  const to: gsap.TweenVars = kind === 'clip' ? { clipPath: 'inset(0% 0% 0% 0%)' } : { scale: 1 };
  gsap.set(el, { visibility: 'visible' });
  return gsap.fromTo(el, from, {
    ...to, y: 0, autoAlpha: 1,
    duration: kind === 'stamp' ? 0.7 : 1,
    ease: kind === 'stamp' ? ease.stamp : ease.out,
    delay, paused,
    clearProps: 'transform,clipPath',
    scrollTrigger: paused ? undefined : { trigger: el, start: 'top 92%', once: true },
  });
}

/** Wire every reveal inside `root`. Returns the (paused) intro timeline for the page entrance. */
export function initReveals(root: ParentNode = document) {
  const intro = gsap.timeline({ paused: true });
  if (prefersReducedMotion()) return intro;

  root.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
    const isIntro = el.hasAttribute('data-intro');
    const play = splitTween(el, isIntro);
    if (isIntro) intro.add(play, 0);
  });

  // data-stagger: children reveal as a sequence, one trigger per group
  root.querySelectorAll<HTMLElement>('[data-stagger]').forEach((group) => {
    const kids = Array.from(group.children) as HTMLElement[];
    const isIntro = group.hasAttribute('data-intro');
    gsap.set(group, { visibility: 'visible' });
    const t = gsap.fromTo(kids, { y: 28, autoAlpha: 0 }, {
      y: 0, autoAlpha: 1, duration: 0.8, ease: ease.out, stagger: 0.07,
      delay: parseFloat(group.dataset.delay || '0'),
      paused: isIntro, clearProps: 'transform',
      scrollTrigger: isIntro ? undefined : { trigger: group, start: 'top 92%', once: true },
    });
    if (isIntro) intro.add(() => t.play(), 0);
  });

  root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
    const isIntro = el.hasAttribute('data-intro');
    const t = blockTween(el, isIntro);
    if (isIntro) intro.add(() => t.play(), 0);
  });
  return intro;
}
