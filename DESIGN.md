# thedev — design system and motion brief

This extends the existing **Terminal Brutalism** system (purple `--main`, green, hard offset
shadows, grid paper, mono UI). Nothing here repaints it; it adds a motion layer and one signature.

## Concept card

```
Idea:        The blog is a live process: it boots, you `cd` between pages, posts are files you `ls`.
Metaphor:    A shell session. Commands type, output stamps in.
Anchor:      The site already ships an interactive shell (backtick) and the line
             "Not your traditional developer. the developer."
Signature:   The post stage on the home page: a sticky terminal "opens" whichever post is
             centred while you scroll the index (one driver: the active index).
Emotion:     Confident, a little cheeky, fast. Nothing precious.
Motion verb: TYPE and STAMP. Text types in stepped (steps() ease). Blocks land with a small
             overshoot (ease.stamp) and settle, like the existing button press.
Screenshot:  Hero frame: headline stamped, "the" box landed, terminal mid-typing real posts.
```

## Decisions

- **No blocking loader.** The hero terminal typing is the intro. A blog should show text immediately.
- **No WebGL, no custom cursor.** The brutalist look is flat and physical; GL would fight it.
- **Lenis only on the home page** (`<BaseLayout smooth>`). Reading pages keep native scroll.
- **One reveal system:** `data-split`, `data-reveal`, `data-stagger`, `data-intro` (src/engine/reveal.ts).
  The old `.reveal` class and `scripts/reveal.ts` are gone.
- **One clock:** GSAP ticker. No scroll listeners or rAF loops in new code.
  (Existing exception: the article TOC scrollspy still uses a scroll listener.)
- **Transition:** purple curtain with the destination typed as `cd ~/path`, overlapping the fetch.
  Article <-> list navigation skips it to keep Astro's shared-element title morph.
- **Idle state:** hero uptime clock ticks, status dot pulses, topic band drifts, terminal floats.
  Inner pages (articles, about, contact, article, 404) are **still at rest by decision**: they are
  reading pages, and their life comes from entrances, hover/press feedback and the curtain. Only the
  brand cursor blinks (CSS, steps).
- **Reduced motion:** no Lenis, no reveals (all content visible), no typing, no band drift,
  curtain becomes a 150 ms fade.

## Tokens added

`--z-curtain: 150`, `--ease-expo`. Everything else reuses `tokens.css`.

## Motion language

| Role | Treatment |
|---|---|
| Entrance (text) | masked line reveal, `expo.out`, 80 ms stagger |
| Entrance (block) | `stamp`: scale 1.07 + y -14 to rest, `back.out(2.2)`, 0.7 s |
| Typing | stepped, 9 to 34 ms per char |
| Primary link hover (post rows) | purple wipe from left, text flips to `--main-foreground`, arrow slides in |
| Buttons | existing press mechanic (lift on hover, collapse shadow on active) |
| Curtain | 0.5 s in, 0.55 s out, `expo.inOut` |

## Placeholders and claims to verify

- `news-note` says "joined by 3,100+ builders" (pre-existing copy; not verified by this pass).
- The Footer is commented out in `BaseLayout.astro` (pre-existing; left as is).
