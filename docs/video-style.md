# Blog video style

One technical look for every post video: **live architecture**. The diagram is the video.

## Look

- A dark engineering canvas from the `/stack-diagram` template (`data-theme="dark"`), Geist for text, JetBrains
  Mono for code, commands, numbers and URLs.
- The camera zooms to the part in play. Nodes light up, requests travel the edges, a failing part turns red and
  its fix turns green.
- Real commands and code appear beside the diagram, a few lines at most, with the line that matters highlighted.
- Every picture is a diagram, code, a terminal, a number or an official icon.

## Voice

Captions: first person, short, lowercase, dry. Labels keep normal case and name the real service or API.

## Diagrams and icons: the `stack-diagram` skill

- The architecture is drawn with `/stack-diagram`, and icons come from its `fetch_icons.py`. AWS services use
  `name:aws/<Name>` and follow the skill's AWS drawing rules.
- Icon files and built diagrams stay outside this repo (AWS does not confirm that redistribution is allowed).
- The diagram shows only what the post says exists.
- On macOS, if the icon download fails with a certificate error, set `SSL_CERT_FILE=/etc/ssl/cert.pem`.
- Sharing to the skill's public gallery needs the user's explicit yes.

## Shape

| Beat | About | What happens |
|---|---|---|
| 1. Hook | 0–2 s | The failure or the ask. Readable within 2 seconds. |
| 2. System | 2–5 s | The architecture, lit along the request path. |
| 3. Work | 5–12 s | Problems flipping to their fixes, or the steps being run. |
| 4. Verdict | last 2.5 s | One verdict line, then the post's URL. |

## Verdict

One per video, one to four words in monospace, supported by the post's own conclusion.

| Post | Verdict |
|---|---|
| lambda-to-agentcore-runtime | IT DEPENDS |
| strands-decider-2b | SMALL LLM WINS |
| deploy-static-sites-to-aws | SHIP IT |

## Formats, pace and sound

- About 15 seconds, two cuts from the same scenes: 9:16 (1080x1920, for social) and 16:9 (1920x1080, in the post).
- Hard cuts, something always moving. A line meant to be read stays settled 0.3 s per word.
- In 9:16, keep anything meant to be read between 13% and 80% of the height.
- 128 BPM, cuts on the beat: tight kick and clicks under a pulse bass. The same two-note signature (E5, A5) opens
  and closes every video.

## Truth

- Every number, claim, command and line of code on screen is in the post, with the same scope. A fix the post has
  not run in production is labelled "from the docs".
- Account IDs, profiles, emails and customer data appear as obvious placeholders.
- Work done for an employer or client stays anonymous: no product, company, internal agent or domain names.

## Building

The renderer is outside this repo, in `../aws-blogs/brag-output/work/live/`. Finished videos are in
`../aws-blogs/brag-output/live-films/`. `docs/videos/` records what each video does.
