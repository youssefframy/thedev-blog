import { track } from '../lib/analytics';

let bound = false;

/** One delegated listener (document survives SPA swaps); safe to call repeatedly. */
export function initOutboundLinks(): void {
  if (bound) return;
  bound = true;
  document.addEventListener('click', (e) => {
    const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
    if (!a || !/^https?:$/.test(a.protocol)) return;
    if (a.origin !== location.origin) track('outbound-click', { url: a.href });
  });
}
