// Read-only view totals. Server-side so the Umami API key never reaches the browser.
import type { APIRoute } from 'astro';
import { PUBLIC_UMAMI_SCRIPT_URL, PUBLIC_UMAMI_WEBSITE_ID } from 'astro:env/client';
import { UMAMI_API_KEY } from 'astro:env/server';
import { viewsBySlug } from '../../lib/views';

export const prerender = false;

const fail = (status: number) => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });

export const GET: APIRoute = async () => {
	if (!UMAMI_API_KEY || !PUBLIC_UMAMI_SCRIPT_URL || !PUBLIC_UMAMI_WEBSITE_ID) return fail(503);

	// The API lives next to the tracker script: https://host/script.js → https://host/api/…
	const url = new URL(`api/websites/${PUBLIC_UMAMI_WEBSITE_ID}/metrics/expanded`, PUBLIC_UMAMI_SCRIPT_URL);
	url.search = new URLSearchParams({
		type: 'path',
		startAt: '0',
		endAt: String(Date.now()),
		limit: '5000',
	}).toString();

	try {
		const res = await fetch(url, {
			headers: { Authorization: `Bearer ${UMAMI_API_KEY}` },
			signal: AbortSignal.timeout(8000),
		});
		if (!res.ok) throw new Error(`Umami responded ${res.status}`);
		return Response.json(viewsBySlug(await res.json()), {
			headers: { 'Cache-Control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=600' },
		});
	} catch (error) {
		console.error('[views]', error);
		return fail(502);
	}
};
