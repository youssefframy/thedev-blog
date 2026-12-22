// Plain module (no astro:content) so Node can import it in tests.
export const LOCALES = ['en', 'fr', 'es'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';
export const NON_DEFAULT_LOCALES = ['fr', 'es'] as const;

export function isLocale(x: string): x is Locale {
	return (LOCALES as readonly string[]).includes(x);
}
