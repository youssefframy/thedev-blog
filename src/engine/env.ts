export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isTouch = () => matchMedia('(hover: none), (pointer: coarse)').matches;
export const isMobile = () => matchMedia('(max-width: 767px)').matches;

// One easing vocabulary for the whole site. "out" is the default landing, "inOut" is for the
// curtain, "stamp" is the brutalist verb: overshoot slightly, then settle hard.
export const ease = {
  out: 'expo.out',
  inOut: 'expo.inOut',
  soft: 'power3.out',
  stamp: 'back.out(2.2)',
} as const;
