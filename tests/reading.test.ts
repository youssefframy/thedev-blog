import assert from 'node:assert/strict';
import { test } from 'node:test';
import { newDepths } from '../src/lib/reading.ts';

test('reports each depth once, in order', () => {
	const sent = new Set<number>();
	assert.deepEqual(newDepths(0.1, sent), []);
	assert.deepEqual(newDepths(0.6, sent), [25, 50]);
	assert.deepEqual(newDepths(0.6, sent), []);
	assert.deepEqual(newDepths(1.4, sent), [75, 100]);
});

test('scrolling back up reports nothing', () => {
	const sent = new Set<number>();
	newDepths(1, sent);
	assert.deepEqual(newDepths(0.3, sent), []);
});
