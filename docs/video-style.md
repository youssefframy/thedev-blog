# Blog video style

One look and one character for every post video.

## Look: painted 2D storybook

Gouache textures, warm sunrise rim light, paper grain, mist over hills. The sky carries the mood: night for
the problem, dusk for the workaround, dawn for the fix and the verdict, teal for the catch. Text is an italic
storybook serif; benchmark figures and URLs are monospace. Objects are painted (hourglass, scroll, house, boat, coins,
lantern, star), and every picture in a video is painted, a diagram or an official icon.

## Persona: Blip, a deadpan dev who learns by breaking things

A small painted creature in the blog cursor's green, with two eyes, rosy cheeks and two feet. Blip has no human
face and no spoken voice; its eyes carry the jokes (wide on a shock, closed when something breaks, happy on a
win). Blip speaks in captions: first person, short, lowercase, dry. "it was still reading."
Labels keep normal case and name the real service or project, so a stranger knows what the video is about.

## Diagrams and icons: the `stack-diagram` skill

- Every video that describes a system shows its architecture as a `/stack-diagram` diagram, on a parchment card,
  with a light travelling the main request path.
- Service and brand icons come from that skill's `fetch_icons.py`, on the diagram and on labels alike. AWS
  services use `name:aws/<Name>` and follow the skill's AWS drawing rules. Concepts with no brand use Lucide.
- Icon files and built diagrams stay outside this repo (AWS does not confirm that redistribution is allowed).
- The diagram shows only what the post says exists.
- On macOS, if the icon download fails with a certificate error, set `SSL_CERT_FILE=/etc/ssl/cert.pem`.
- Sharing to the skill's public gallery needs the user's explicit yes.

## Five beats, in this order

| Beat | What happens |
|---|---|
| 1. Cold open | Blip meets the problem. Readable within 2 seconds. |
| 2. The pain | What was annoying. |
| 3. The fix | The architecture diagram, or the thing being used. |
| 4. The catch | What broke or what it costs, each item landing with the same soft thud. |
| 5. The verdict | One painted seal, then the post's URL. |

## Verdict seal

One per video, one to four words, supported by the post's own conclusion.

| Post | Seal |
|---|---|
| lambda-to-agentcore-runtime | IT DEPENDS |
| strands-decider-2b | SMALL LLM WINS |
| deploy-static-sites-to-aws | SHIP IT |

## Formats and sound

- About 20 seconds, two cuts from the same scenes: 9:16 (1080x1920, the main cut, for social) and 16:9
  (1920x1080, embedded in the post).
- In 9:16, keep anything meant to be read between 13% and 80% of the height.
- 120 BPM, every cut on a beat: soft pads, mallet notes and wind, effects quieter than the music. The same
  two-note signature opens and closes every video.

## Truth

- Every number, claim and quote on screen is in the post, with the same scope ("on my development stage").
- Jokes are about the dev and the machines.
- Account IDs, profiles, emails and customer data appear as obvious placeholders.
- Work done for an employer or client stays anonymous: no product, company, internal agent or domain names.

## Building

The renderer is outside this repo, in `../aws-blogs/brag-output/work/painted/`: `film.html` (scenes as pure
functions of time), `kit.js` (painting), `gen.py` (diagrams), `film.mjs` (render), `audio2.py`. Finished
videos are in `../aws-blogs/brag-output/painted-films/`. `docs/videos/` records what each video does.
