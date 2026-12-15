// Smooth scroll on ONE clock: Lenis is driven by gsap.ticker and feeds ScrollTrigger.
// Only enabled on pages that opt in (`data-smooth` on <main>), so reading pages keep native scroll.
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './env';

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;
let tickerBound = false;

export type ScrollState = { y: number; velocity: number; progress: number };
const state: ScrollState = { y: 0, velocity: 0, progress: 0 };
const listeners = new Set<(s: ScrollState) => void>();

const raf = (time: number) => lenis?.raf(time * 1000);

export function setSmooth(on: boolean) {
  if (on && !lenis && !prefersReducedMotion()) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, touchMultiplier: 1.2, anchors: true });
    lenis.on('scroll', (l: Lenis) => {
      state.y = l.scroll;
      state.velocity = l.velocity;
      state.progress = l.limit > 0 ? l.scroll / l.limit : 0;
      ScrollTrigger.update();
      listeners.forEach((fn) => fn(state));
    });
    if (!tickerBound) {
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      tickerBound = true;
    }
  } else if (!on && lenis) {
    lenis.destroy();
    lenis = null;
  }
}

export const onScroll = (fn: (s: ScrollState) => void) => {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
};
export const scrollState = () => state;
export const stopScroll = () => lenis?.stop();
export const startScroll = () => lenis?.start();
export const resetScroll = () => {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else scrollTo(0, 0);
  state.y = 0; state.velocity = 0;
};
