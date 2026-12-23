# Video script: Lambda to AgentCore Runtime

15.0 s, 128 BPM (32 beats of 0.46875 s), live architecture. Cuts at 1.88, 4.69, 7.50, 10.31 and 12.66.

Post: `src/content/blog/lambda-to-agentcore-runtime.md`. Diagrams: `diagram-lambda-before` and `diagram-lambda`, from
`../aws-blogs/brag-output/work/live/gen.py`. Names in the table such as `runtime` are its `data-id`s.

## Verdict: IT DEPENDS

Supporting sentence from the post: "Move when a single unit of work needs more time than Lambda gives, when you are
writing checkpoint code only to dodge the clock, or when your agents spend most of their time waiting on a model and
hold state worth keeping."

## Scenes

Layout. 9:16: caption at the top of the safe area, diagram in the middle, code panel and tags below it, all between 13% and 80%
of the height. 16:9: caption and code panel and tags on the left, diagram on the right.

| Start-end<br>Beat | Diagram and code panel | What moves | Caption | Sound |
|---|---|---|---|---|
| 0.00-1.88<br>Hook | `lambda-before`, zoomed on `step`. Chip under it: "one invocation". | A request runs along `start`; a bar fills on `step`, and the node turns red at 0.94. | it did not fit. | E5, A5 at 0.00. Kick from 0.00. Low hit at 0.94. |
| 1.88-4.69<br>System | `lambda`, whole diagram. Chip by `runtime`: "async: up to 8 hours". | `dispatcher` and `runtime` light in order; a pulse runs `token`, `invoke`, `model`, then `report`. | so i moved it. | Pulse bass enters. A click at each node. |
| 4.69-7.50<br>Work 1 | Camera on `runtime` and `sfn`. Code: `if (Date.now() >= job.hardStopMs || taskTokenIsGone) {` then `process.exit(0);`, highlighted. Tag: "end the container". | `sfn` dims as timed out while `model` keeps pulsing red. At 5.63 the pulse stops, `runtime` turns green and the code appears. | my sessions would not stop. | Low hit at 4.69. Rising two-note blip at 5.63. |
| 7.50-10.31<br>Work 2 | Camera on `runtime` alone. Code: `idempotency_token=job["unitId"]`. Tag: "same ID, deduplicated in flight". | Two red run rings overlap inside `runtime`, one session. At 8.44 they merge into one green ring. No pulse on `invoke`: this happened in the direct-call version, not through the dispatcher. | my retry ran on top. | Low hit at 7.50. Blip at 8.44. |
| 10.31-12.66<br>Work 3 | Camera on `runtime`, `model` and `provider`. Code: `except MaxTokensReachedException:` then `raise`, with `raise` highlighted. Tag: "fail the step". | An empty reply returns along `model`, red. At 11.25 it stops at `runtime` as a named error, and the code turns green. | my answers came back empty. | Low hit at 10.31. Blip at 11.25. |
| 12.66-15.00<br>Verdict | Diagram dimmed. IT DEPENDS in mono, large. URL: thedev-blog.tech/blog/lambda-to-agentcore-runtime | The verdict cuts in at 12.66, the URL at 13.13; a pulse keeps running the request path behind. | long work moves. short stays. | Kick drops out. E5, A5 at 13.13. |

On screen from 7.50 to 12.66, small and fixed: "from the docs · not run on my pipeline".

## Reading time

| Line | Words | Needs (s) | Settled for (s) |
|---|---|---|---|
| it did not fit. | 4 | 1.2 | 1.7 |
| so i moved it. | 4 | 1.2 | 2.6 |
| async: up to 8 hours | 5 | 1.5 | 2.6 |
| my sessions would not stop. | 5 | 1.5 | 2.6 |
| my retry ran on top. | 5 | 1.5 | 2.6 |
| my answers came back empty. | 5 | 1.5 | 2.2 |
| long work moves. short stays. | 5 | 1.5 | 1.8 |
| from the docs · not run on my pipeline | 8 | 2.4 | 5.0 |
| The hard-stop lines (from 5.63) | 4 | 1.2 | 1.7 |
| `idempotency_token=job["unitId"]` (from 8.44) | 1 | 0.3 | 1.7 |
| `except MaxTokensReachedException:` / `raise` (from 11.25) | 3 | 0.9 | 1.3 |

The fix tags and code settle from the flip to the cut: 1.7 s, 1.7 s and 1.3 s. The longest tag needs 1.5 s.

## Where the words come from

| On screen | Line in the post |
|---|---|
| "it did not fit.", "one invocation" | "Some steps read for dozens of turns and did not fit in one invocation." |
| "so i moved it." | "I moved every model-calling step to Amazon Bedrock AgentCore Runtime." |
| "async: up to 8 hours" | "Background (async) job: 8 hours" in the quota table |
| Diagram edges and roles | The "Keeping Step Functions" block: `lambda:invoke.waitForTaskToken`, "dispatcher (small Lambda)", `InvokeAgentRuntime`, `SendTaskSuccess` |
| `provider` node, "model calls" | "provider outages and hung model calls". The post does not name the pipeline's model host. |
| "my sessions would not stop.", code, "stop signal + budget" | "Sessions outlived their Step Functions state" and "the runtime ends its container when the limit passes or the task token is gone" |
| "my retry ran on top.", code, "same ID, deduplicated in flight" | "A retry ran on top of the first attempt", "In the direct-call version", "keep the ID, and deduplicate the call", "It only covers calls in flight" |
| "my answers came back empty.", code, "fail the step" | "Every assistant call returned an empty answer" and "catch that case by name and fail the step" |
| "from the docs · not run on my pipeline" | "The docs options that I mark as new to me have not run on my pipeline." |
| "long work moves. short stays.", verdict | "When to stay on Lambda": "Sessions are short." and the sentence under Verdict |

## Share caption

I moved my agent steps from Lambda to AgentCore Runtime: what broke, how to get past it, and when I would stay.
https://thedev-blog.tech/blog/lambda-to-agentcore-runtime/
