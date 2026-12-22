import { formatViews, type ViewMap } from '../lib/views';

let totals: Promise<ViewMap | null> | undefined;

function load(): Promise<ViewMap | null> {
  return fetch('/api/views.json')
    .then((res) => (res.ok ? (res.json() as Promise<ViewMap>) : null))
    .catch(() => null)
    .then((map) => {
      if (!map) totals = undefined; // try again on the next navigation
      return map;
    });
}

/** Call once; fills every view slot on first load and after each client-side navigation. */
export function initViewCounts(): void {
  document.addEventListener('astro:page-load', async () => {
    if (!document.querySelector('[data-views]')) return;
    const map = await (totals ??= load());
    if (!map) return;
    document.querySelectorAll<HTMLElement>('[data-views]').forEach((el) => {
      const count = el.querySelector('[data-views-count]');
      if (!count) return;
      count.textContent = formatViews(map[el.dataset.views!] ?? 0);
      el.hidden = false;
    });
  });
}
