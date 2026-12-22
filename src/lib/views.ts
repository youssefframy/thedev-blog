import { DEFAULT_LOCALE, isLocale } from './locales.ts';

export type PathRow = { name: string; pageviews: number | string };
export type ViewMap = Record<string, number>;

/** "/blog/x", "/blog/x/", "/fr/blog/x/" → "x"; any other path → null. */
function articleSlug(path: string): string | null {
	const parts = path.split('/').filter(Boolean);
	if (parts.length > 1 && parts[0] !== DEFAULT_LOCALE && isLocale(parts[0])) parts.shift();
	const [section, ...slug] = parts;
	return section === 'blog' && slug.length ? slug.join('/') : null;
}

function isPathRow(row: unknown): row is PathRow {
	const r = row as PathRow | null;
	return typeof r?.name === 'string' && r.pageviews !== undefined;
}

/** Sums Umami per-path page views into one total per article, across languages. */
export function viewsBySlug(rows: unknown): ViewMap {
	// An unknown shape must fail loudly: an empty result would show 0 on every article.
	if (!Array.isArray(rows) || (rows.length && !rows.some(isPathRow))) {
		throw new Error('Unrecognised Umami response');
	}
	const totals: ViewMap = {};
	for (const { name, pageviews } of rows.filter(isPathRow)) {
		const slug = articleSlug(name);
		const count = Number(pageviews);
		if (slug && Number.isFinite(count)) totals[slug] = (totals[slug] ?? 0) + count;
	}
	return totals;
}

export function formatViews(n: number): string {
	return new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
}
