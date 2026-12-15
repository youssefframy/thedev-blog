// Article pages: the reading progress bar and section headings, both on the GSAP clock.
import { gsap } from 'gsap';
import { ease, onPage, prefersReducedMotion } from '../engine';

export function setupArticle() {
  onPage(() => {
    const bar = document.getElementById('progress');
    if (bar) {
      gsap.set(bar, { scaleX: 0, autoAlpha: 1, transformOrigin: 'left center' });
      gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });
    }
    if (prefersReducedMotion()) return;
    // Section headings wipe in left to right, like a line being typed
    document.querySelectorAll<HTMLElement>('.prose h2').forEach((h) => {
      gsap.fromTo(h, { clipPath: 'inset(-0.2em 100% -0.2em 0)' }, {
        clipPath: 'inset(-0.2em 0% -0.2em 0)', duration: 0.8, ease: ease.out, clearProps: 'clipPath',
        scrollTrigger: { trigger: h, start: 'top 88%', once: true },
      });
    });
  });
}
