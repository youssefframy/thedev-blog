---
title: "Moving an agent from Lambda to AgentCore Runtime"
description: "Agent sessions of up to 8 hours: what changes when you leave Lambda, what it costs, and the problems I hit."
pubDate: 2026-12-23
updatedDate: 2026-12-23
category: AWS
tags: [aws, agentcore, lambda, agents, serverless]
glyph: "☁"
readMins: 9
---

I had a pipeline of LLM agent steps running on Lambda, orchestrated by Step Functions. Some steps read for dozens of turns and did not fit in one invocation. On my development stage, I moved every model-calling step to Amazon Bedrock AgentCore Runtime. This is what changed, what broke, and when I would not bother.

<video controls preload="none" playsinline poster="/videos/lambda-to-agentcore.jpg" width="1920" height="1080" style="width:100%;height:auto;border:3px solid var(--border-color);border-radius:6px;box-shadow:var(--shadow)" aria-label="Animated summary: an agent step that did not fit in one Lambda invocation, the move to AgentCore Runtime, three problems and their fixes, and the verdict">
  <source src="/videos/lambda-to-agentcore.mp4" type="video/mp4">
</video>

*The 15-second version, with sound.*

## Why I moved

I designed the pipeline when a Lambda invocation stopped at 15 minutes. To get around it I had cut long agent passes into slices with Lambda durable functions: run 15 turns, save the conversation to S3, resume in a new invocation. It worked, but every pass now carried checkpoint code, and provider outages and hung model calls still had to fit inside one slice's clock.

**Check the limit before you copy that reasoning.** The [Lambda limits page](https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html) now says 1,800 seconds (30 minutes), and it applies to synchronous invocations too. If your longest job is 20 minutes, the case for moving is much weaker than it was for me.

AgentCore Runtime gives each session its own microVM for [up to 8 hours](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/bedrock-agentcore-limits.html). That is sixteen times Lambda's 30 minutes, and it was one of the main reasons I moved. This post is about those microVMs; AgentCore's separate Instances compute type has longer limits.

## The 8-hour session

What it changed for me: an agent pass no longer has to be cut to fit a clock. It can read for as many turns as the job needs, and wait out a provider outage, inside one session. I still run it in slices to cap the number of turns, but a new slice no longer needs a new invocation.

**You do not get 8 hours by default in a request.** The [quotas](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/bedrock-agentcore-limits.html) are different per call style:

| How the work runs | Limit |
|---|---|
| Synchronous request | 15 minutes |
| Streaming response | 60 minutes |
| [Background (async) job](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-long-run.html) | 8 hours |

A synchronous invoke is shorter than Lambda's 30 minutes. For long work, answer at once, keep running, and report `HealthyBusy` on `/ping` so the session is not ended after 15 idle minutes. With the Python SDK, registering the task does that for you:

```python
@app.entrypoint
def invoke(payload, context):
    task = app.add_async_task("long_job")

    def work():
        try:
            run_agent(payload)          # report the result yourself: database, queue, task token
        finally:
            app.complete_async_task(task)

    threading.Thread(target=work).start()
    return {"accepted": True}
```

Plan for three things:

- **Nobody is waiting for the answer.** The job has to deliver its own result.
- **A long limit is a long bill.** Give every job its own deadline and stop the session when it passes.
- **8 hours is a ceiling, not a guarantee.** Keep progress somewhere outside the session so a lost one is not a lost day.

My runs took 101 and 166 minutes across many sessions; I have not pushed a single session near 8 hours.

## What changes

| | Lambda | AgentCore Runtime |
|---|---|---|
| Entry point | a handler function | an HTTP server on port 8080 with `POST /invocations` and `GET /ping` ([contract](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-http-protocol-contract.html)) |
| Packaging | zip or image | code zip or container, ARM64 by default |
| Max duration | 30 minutes | 8 hours per session |
| Conversation state | external (S3, database) | can stay in memory for the life of the session |
| Background work | stops when the handler returns | continues while `/ping` answers `HealthyBusy` |
| Idle | environment frozen, not billed | session ends after 15 minutes idle by default |

For a chat agent the biggest code difference is state. On AgentCore you can keep one `Agent` object per session:

```python
agents = {}

@app.entrypoint
def invoke(payload, context):
    agent = agents.get(context.session_id)
    if agent is None:
        agent = agents[context.session_id] = Agent(model=model, tools=tools)
    return str(agent(payload["prompt"]))
```

On Lambda the next request can land anywhere, so you load and save the history every time:

```python
def handler(event, context):
    session = SnapshotSessionManager(session_id=event["sessionId"], storage=S3Storage(BUCKET))
    agent = Agent(model=model, tools=tools, session_manager=session)
    return str(agent(event["prompt"]))
```

Do not send two requests for one session at the same time on Lambda: nothing locks that history.

## Keeping Step Functions

I did not move orchestration into the runtime. The state machine keeps its fan-out, `Retry` and `Catch`; only the target of each task changed.

```
Step Functions ── lambda:invoke.waitForTaskToken ──► dispatcher (small Lambda)
                                                        │ InvokeAgentRuntime (new session)
                                                        ▼
                                                     runtime: answers 202, works in the background
                                                        │ SendTaskSuccess / SendTaskFailure
Step Functions ◄────────────────────────────────────────┘
```

Three rules made it behave:

1. **One session per unit of work.** I gave each retry a new session ID. Reusing it also works if a running call is never duplicated ([below](#a-retry-ran-on-top-of-the-first-attempt)).
2. **The runtime reports the outcome itself**, with the same error names the Lambda used, so `Retry` and `Catch` did not change.
3. **Each step has a host flag** (`lambda` or `agentcore`) set at deploy time, so rollback is a redeploy.

You may not need the dispatcher. In a short test, Step Functions called `invokeAgentRuntime.waitForTaskToken` directly: the 202 showed up as `TaskSubmitted` and the state waited for the runtime's report. I kept the dispatcher until I had mapped the direct call's error names for every step.

## What broke, and how to fix it

None of these stopped the migration. For each one: what I did, and what the Strands and AgentCore docs offer. I ran the Strands Python behaviors below locally against a stub model. The docs options that I mark as new to me have not run on my pipeline.

### Sessions outlived their Step Functions state

A state timed out and Step Functions moved on, but the session kept calling the model for 1.5 to 6 more minutes and then reported to a dead token. That is model spend nobody receives, and stopping the state machine does not stop a session.

**What I did:** I send the state's own time limit with the job, and the runtime ends its container when the limit passes or the task token is gone. One unit runs per session, so nothing else is lost.

```typescript
if (Date.now() >= job.hardStopMs || taskTokenIsGone) {
  process.exit(0); // also cuts an in-flight model call
}
```

Cancelling from inside was not enough for my code: the SDK sleeps through its retries, and a nested agent had no signal.

**What Strands offers for simpler agents:** a stop signal and a budget [per call](https://strandsagents.com/docs/user-guide/sdk/agents/agent-loop/index.md), which end the run cleanly instead of killing the process.

```python
stop = threading.Event()
watchdog = threading.Timer(job["limitSeconds"] - 30, stop.set)  # before the state times out
watchdog.start()

result = await agent.invoke_async(
    job["prompt"],
    cancel_signal=stop,
    limits={"turns": 40, "total_tokens": 500_000},
)
watchdog.cancel()
# result.stop_reason: "cancelled", "limit_turns" or "limit_total_tokens"
```

Cancellation is checked between steps. For a tool that hangs, [`StopRuntimeSession`](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-stop-session.html) is the hard stop from outside. TypeScript has the same pair as `cancelSignal` and `limits`.

### A retry ran on top of the first attempt

In the direct-call version, my usual `States.Timeout` retry ran a second attempt on the same session while the first could still be running.

**What I did:** dropped that retry and called `stopRuntimeSession` on timeout.

**What the docs offer, new to me:** AWS [recommends a stable session ID across retries](https://aws.amazon.com/blogs/machine-learning/asynchronous-patterns-for-calling-amazon-bedrock-agentcore-agents-in-serverless-pipelines/), so a retry comes back to the session that holds the conversation. Keep the ID, and deduplicate the call:

```python
agent = agents.get(context.session_id)
if agent is None:
    agent = agents[context.session_id] = Agent(model=model, tools=tools)

result = await agent.invoke_async(job["prompt"], idempotency_token=job["unitId"])
```

While the first call is still running, a second one with the same [token](https://strandsagents.com/docs/user-guide/sdk/agents/agent-loop/index.md) waits for it and gets the same result, with one model run. It only covers calls in flight: once the first has finished, the same token runs again. If the first attempt was stopped before the retry, the retry continues the same conversation. TypeScript has no `idempotency_token`; keep a map of running promises per unit.

### Every assistant call returned an empty answer

I had copied `maxTokens` caps of 200 to 600 from the Lambdas. With reasoning on, reasoning tokens count against the cap and used all of it before any text appeared. My own fallback path hid the failure.

**Fix, new to me: let the error through.** Strands raises when a response hits the cap, so catch that case by name and fail the step:

```python
from strands.types.exceptions import MaxTokensReachedException

try:
    result = agent(prompt)
except MaxTokensReachedException:
    raise  # no fallback here: an empty answer is a failure
```

Then size the cap for the reasoning budget plus the answer. In TypeScript the error is `MaxTokensError`.

### The log group already existed

AgentCore creates a runtime's log group itself, with no retention, so declaring it in infrastructure code failed with `ResourceAlreadyExists`.

**What I did, and the fix:** do not create it. Set retention on it after the runtime exists, from a deploy step or a custom resource, and point your alarms there (mine still watched only Lambda groups):

```bash
aws logs put-retention-policy \
  --log-group-name /aws/bedrock-agentcore/runtimes/<runtime-id>-DEFAULT \
  --retention-in-days 30
```

### The runtime's identity could not fetch API keys

This is by design: [runtime-managed identities cannot request their own tokens](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/get-workload-access-token.html). My runtime loads its keys at start-up, outside any request.

**What I did:** created a second workload identity for the key lookup. A workload identity you create yourself can request its own token, so this is a supported route and I kept it.

**What the docs offer, new to me:** when callers sign in with a JWT, Runtime passes a token with each request, and `requires_api_key` (or `withApiKey` in TypeScript) picks it up with no second identity:

```python
from bedrock_agentcore.identity.auth import requires_api_key

@requires_api_key(provider_name="my-provider")
async def call_vendor(payload, *, api_key: str):
    ...
```

My dispatcher calls the runtime with IAM, and I found nothing saying a token arrives that way.

### No model-call spans

My container bundled the AWS SDK into one file, so auto-instrumentation could not patch it.

**What I did:** left the Bedrock client outside the bundle, which brought back a span per model call.

Strands also [emits its own model and tool spans](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/supported-frameworks-strands.html), which Runtime exports with the AWS Distro for OpenTelemetry. My model calls already went through Strands when I saw none, so check your traces rather than assume.

## What it looked like in production-style runs

In two pipeline runs on a development stage:

- 556 sessions were started. None were orphaned or lost to a dead task token.
- 555 succeeded. One failed, and its retry succeeded.
- The two runs took 101 and 166 minutes end to end, with every step inside them well under the session limit.

This is **not** a comparison with Lambda. I did not benchmark the two side by side on those workloads.

Quotas to check before a wide fan-out: new session creation (25 per second per account) and active sessions (2,500 in most Regions, 5,000 in two US Regions).

## What it costs

List prices, ARM64:

| | CPU | Memory |
|---|---|---|
| [AgentCore Runtime v2](https://aws.amazon.com/bedrock/agentcore/pricing/) | $0.1276 per vCPU-hour, not billed during I/O wait | $0.0169 per GB-hour |
| [Lambda](https://aws.amazon.com/lambda/pricing/) | included in the duration price | $0.0000133334 per GB-second (about $0.048 per GB-hour), billed for the whole invocation |

Model tokens are the same on both and are usually most of the bill.

**Worked example, a 10-minute agent step** that keeps one CPU busy for a tenth of the time (arithmetic from list prices, not a measurement). The answer depends on how much memory each host needs:

| Assumption | AgentCore | Lambda |
|---|---|---|
| Both use 2 GB | about $0.008 | about $0.016 |
| AgentCore meters 2 GB, Lambda runs in 1 GB | about $0.008 | about $0.008 |

With equal memory, the two cost the same when the CPU is busy about half the time. With the second set of numbers, which is closer to what I measured below, they already break even at about a tenth.

Short chats can go the other way, as the measurement below shows. A session also stays alive after it answers, and memory is billed for a session's lifetime, idle periods included. Runtime v2 reclaims idle memory after a while, but I have not measured how that shows on the bill. Stop sessions you are done with, or set a shorter idle timeout.

### Same agent, both hosts

The comparison uses a small helpdesk agent (three tools, Amazon Nova 2 Lite, DynamoDB), with the same tools and prompt on both hosts.

| | Cold p50 | Cold p95 | Warm p50 | Warm p95 | Compute per 1,000 two-turn sessions |
|---|---|---|---|---|---|
| Lambda (1,024 MB, ARM64) | 4.81 s | 5.01 s | 1.55 s | 1.78 s | $0.073 |
| AgentCore Runtime (V2) | 3.36 s | 4.58 s | 1.35 s | 2.05 s | $0.203 |

*Measured on 22 December 2026 in us-east-1: 20 runs per host, alternating, each a new session with two turns (open a ticket, then ask for its status). Both hosts were called directly, without API Gateway. A cold Lambda run means a freshly updated function; a cold AgentCore run means a new session. Tokens per turn were the same on both (about 2,590).*

AgentCore started faster from cold and the warm times were close. With 20 runs, the p95 figures are rough.

**On compute, AgentCore cost about 2.8 times as much.** This surprised me, because the usual pitch is that you do not pay while waiting for the model. The AgentCore figure is its usage telemetry priced at list rates, not a bill. Each session was metered for about 7 seconds, using 3.6 vCPU-seconds and 15.7 GB-seconds, which is around 2 GB of memory for a small Python agent that ran in a 1 GB Lambda function. CPU was $0.129 of the $0.203 per 1,000 and memory the other $0.074. About 70% of the CPU went in the first two seconds of each session, so a session this short is mostly start-up and there is little waiting to save on. Every Lambda session here also included a forced cold start, which counts against Lambda.

I stopped every session right after its second turn. Leaving them to reach the idle timeout would have added idle memory time, which I did not measure.

In absolute terms both are small: model tokens cost far more than either.

## When to stay on Lambda

- The work fits comfortably in 30 minutes.
- Sessions are short. In the test above, Lambda's compute was about a third of the price.
- It is request and response, with no need to keep state in memory.
- It is CPU-bound. The AgentCore saving comes from not paying for CPU while waiting on a model. My one heavy batch job never waits on a model, so I left it on Lambda.
- You rely on event sources, layers, SnapStart or other things the Lambda ecosystem gives you.
- You want scale to zero with nothing left alive between requests.

Move when a single unit of work needs more time than Lambda gives, when you are writing checkpoint code only to dodge the clock, or when your agents spend most of their time waiting on a model and hold state worth keeping.

## Checklist before you move

1. Check today's Lambda limits.
2. Decide who stops a session when the caller gives up.
3. Decide what a retry does: resume the same session (stable ID and `idempotency_token`) or start fresh (new ID).
4. Re-test token caps and fallbacks on the new host.
5. Set log retention and move the alarms.
6. Instrument the container and confirm you see model spans.
7. Keep a flag to go back.
