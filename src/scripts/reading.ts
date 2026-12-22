import { articleContext, track } from '../lib/analytics';
import { newDepths } from '../lib/reading';

let listener: AbortController | null = null;

/** Call once; sends `read-depth` as the reader scrolls through each article. */
export function initReadDepth(): void {
  document.addEventListener('astro:page-load', () => {
    listener?.abort();
    const prose = document.getElementById('prose');
    if (!prose) return;
    const sent = new Set<number>();
    const context = articleContext();
    listener = new AbortController();
    // Only real scrolling counts, so opening a page never reports depth by itself.
    window.addEventListener('scroll', () => {
      const { top, height } = prose.getBoundingClientRect();
      if (!height) return;
      for (const depth of newDepths((window.innerHeight - top) / height, sent)) {
        track('read-depth', { ...context, depth });
      }
    }, { passive: true, signal: listener.signal });
  });
  // Stop before the next page swaps in, so its scroll reset isn't counted here.
  document.addEventListener('astro:before-swap', () => listener?.abort());
}
