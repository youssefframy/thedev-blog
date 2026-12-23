# Video script: Moving an agent from Lambda to AgentCore Runtime

21 seconds, 120 BPM, painted storybook look. Film `a` in the renderer's `film.html`, sound `a` in `audio2.py`.
Cuts at 3.5, 7, 12.5 and 17, each a 0.25 s fade out and in through the dark.

## Verdict seal: IT DEPENDS

Supporting sentence from the post: "Move when a single unit of work needs more time than Lambda gives, when you are writing checkpoint code only to dodge the clock, or when your agents spend most of their time waiting on a model and hold state worth keeping."

## Beats

Captions sit at the top in 9:16 and on the left in 16:9. Each fades in over 0.45 s. "Full" is the time it is fully visible.

| Start–end | Painted on screen | What Blip does | Blip's caption | Sound |
|---|---|---|---|---|
| 0.0–3.5<br>1. Cold open | Night sky. A scroll, and an hourglass that drains from 0.3 to 2.3. Tag from 0.7 with the Lambda icon: "AWS Lambda · was 15 min, now 30". | Bobs behind the scroll, eyes wide. | "it was still reading."<br>In 0.4. Full 0.85–3.25. | Signature at 0.0. A tick every 0.25 s from 0.3 to 2.05. Thud at 2.3. |
| 3.5–7.0<br>2. The pain | Dusk. Tag at 4.2: "15 turns, then save and resume". Four scrolls pop in at 4.0, 4.5, 5.0 and 5.5, each with an "S3" tag and icon. | Eyes open, hops from left to right under the scrolls (3.8 to 6.4). | "it worked. every pass carried checkpoint code."<br>In 3.6. Full 4.05–6.75. | Chimes at 4.0, 4.5, 5.0, 5.5. |
| 7.0–12.5<br>3. The fix | Dawn. The architecture diagram on a parchment card (7.1): AWS Step Functions, AWS Lambda dispatcher, Amazon Bedrock AgentCore runtime session, Amazon Bedrock model. A light travels from Step Functions through the dispatcher to AgentCore (7.8 to 9.2). Tag at 9.5: "sync 15 min · stream 60 min · async 8 h". | Off screen. | "on my dev stage, i moved."<br>In 7.1. Full 7.55–9.5.<br>"8 hours? only as a background job."<br>In 9.5. Full 9.95–12.25. | Chimes at 7.1 and 9.5. |
| 12.5–17.0<br>4. The catch | Teal night. A dim house (12.6) and "ghost: 1.5–6 more minutes of model calls" (13.1). A blank note (14.0) and "empty: reasoning ate maxTokens" (14.1). "twins (direct call): same session ID" (15.2). | A faded Blip bobs at the dim house, eyes closed (13.0). Two small Blips appear as the twins, eyes open (15.0). | "then things broke."<br>In 12.5. Full 12.95–16.75. | The same thud at 13.0, 14.0, 15.0. |
| 17.0–21.0<br>5. The verdict | Dawn. A lit house. "Fits comfortably in 30 minutes? Stay on Lambda." (17.3). The IT DEPENDS seal slams in at 18.0. URL at 18.5: thedev-blog.tech/blog/lambda-to-agentcore-runtime | In the doorway, eyes happy. | "i moved. you might not need to."<br>In 17.9. Full 18.35–21.0. | Thud at 18.0. Signature at 20.0. |

Under every beat: wind, soft pads and mallet notes. The signature is E5 then A5, a quarter of a second apart.

## Caption timing

| Caption | Words | Needs (s) | Has (s) |
|---|---|---|---|
| it was still reading. | 4 | 1.2 | 2.4 |
| it worked. every pass carried checkpoint code. | 7 | 2.1 | 2.7 |
| on my dev stage, i moved. | 6 | 1.8 | 1.95 |
| 8 hours? only as a background job. | 7 | 2.1 | 2.3 |
| then things broke. | 3 | 0.9 | 3.8 |
| i moved. you might not need to. | 7 | 2.1 | 2.65 |

## Where the words come from

| On screen | Line in the post |
|---|---|
| "AWS Lambda · was 15 min, now 30" | "when a Lambda invocation stopped at 15 minutes" and "now says 1,800 seconds (30 minutes)" |
| "it was still reading." | "Some steps read for dozens of turns and did not fit in one invocation." |
| "15 turns, then save and resume", "S3", "it worked. every pass carried checkpoint code." | "run 15 turns, save the conversation to S3, resume in a new invocation. It worked, but every pass now carried checkpoint code" |
| "on my dev stage, i moved." | "On my development stage, I moved every model-calling step to Amazon Bedrock AgentCore Runtime." |
| "sync 15 min · stream 60 min · async 8 h", "8 hours? only as a background job." | The quota table, and "You do not get 8 hours by default in a request." |
| "then things broke." | The heading "What broke" |
| "ghost: 1.5–6 more minutes of model calls" | "the session kept calling the model for 1.5 to 6 more minutes" |
| "empty: reasoning ate maxTokens" | "reasoning tokens count against the cap and used all of it before any text appeared" |
| "twins (direct call): same session ID" | "In the direct-call version, my usual `States.Timeout` retry ran a second attempt on the same session" |
| Diagram: Step Functions, Lambda dispatcher, AgentCore runtime session, "waitForTaskToken", "InvokeAgentRuntime", "SendTaskSuccess" | The flow under "Keeping Step Functions" |
| Diagram: Amazon Bedrock "model", "model calls" | "Leaving the Bedrock client outside the bundle brought back a span per model call." |
| "Fits comfortably in 30 minutes? Stay on Lambda." | "The work fits comfortably in 30 minutes." |
| "i moved. you might not need to.", seal | "when I would not bother" and the "When to stay on Lambda" section |

## Share caption

I moved my agent pipeline's model-calling steps from Lambda to AgentCore Runtime on my development stage. Here is what broke, and when I would not bother: https://thedev-blog.tech/blog/lambda-to-agentcore-runtime/
