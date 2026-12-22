type UmamiWindow = Window & {
  umami?: { track?: (event: string, data?: Record<string, string | number>) => void };
};

/** Safe wrapper: no-op when Umami isn't loaded (dev, unset env, ad-blocker). */
export function track(event: string, data?: Record<string, string | number>): void {
  if (typeof window === 'undefined') return;
  const u = (window as UmamiWindow).umami;
  if (typeof u?.track === 'function') u.track(event, data);
}

/** Which article (and language) the reader is on; empty elsewhere. */
export function articleContext(): Record<string, string> {
  const { slug, lang } = document.getElementById('prose')?.dataset ?? {};
  return slug && lang ? { slug, lang } : {};
}
