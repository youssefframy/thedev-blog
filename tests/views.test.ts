import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatViews, viewsBySlug } from '../src/lib/views.ts';

test('merges slash variants and every language into one slug', () => {
	const rows = [
		{ name: '/blog/post-a/', pageviews: 5 },
		{ name: '/blog/post-a', pageviews: 2 },
		{ name: '/fr/blog/post-a/', pageviews: 3 },
		{ name: '/es/blog/post-a', pageviews: 1 },
		{ name: '/blog/post-b/', pageviews: 4 },
	];
	assert.deepEqual(viewsBySlug(rows), { 'post-a': 11, 'post-b': 4 });
});

test('ignores paths that are not articles', () => {
	const rows = ['/', '/articles', '/fr/articles', '/blog', '/blog/', '/de/blog/post-a', '/x/blog/post-a'].map(
		(name) => ({ name, pageviews: 9 }),
	);
	assert.deepEqual(viewsBySlug(rows), {});
});

test('accepts string counts and skips unusable ones', () => {
	const rows = [
		{ name: '/blog/post-a', pageviews: '7' },
		{ name: '/blog/post-b', pageviews: 'oops' },
	];
	assert.deepEqual(viewsBySlug(rows), { 'post-a': 7 });
});

test('handles empty input', () => {
	assert.deepEqual(viewsBySlug([]), {});
});

test('shortens large numbers', () => {
	assert.equal(formatViews(0), '0');
	assert.equal(formatViews(999), '999');
	assert.equal(formatViews(1200), '1.2K');
});

test('rejects an unrecognised payload instead of reporting zeros', () => {
	assert.throws(() => viewsBySlug({ data: [] }));
	assert.throws(() => viewsBySlug([{ x: '/blog/post-a', y: 3 }]));
});
