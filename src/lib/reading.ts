export const DEPTHS = [25, 50, 75, 100] as const;

/** Depths newly reached at `fraction` (0–1) of the article; records them in `sent`. */
export function newDepths(fraction: number, sent: Set<number>): number[] {
	const reached = DEPTHS.filter((d) => fraction * 100 >= d && !sent.has(d));
	reached.forEach((d) => sent.add(d));
	return reached;
}
