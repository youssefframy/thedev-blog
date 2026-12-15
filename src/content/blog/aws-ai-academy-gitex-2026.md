---
title: "I trained at the AWS AI Academy at GITEX Dubai 2026"
description: "What it was like to be an instructor at the Amazon AI Academy at GITEX Global 2026, the live Bedrock demo I built for the sessions, and the open-source skills I made along the way."
pubDate: 2026-12-15
category: AWS
tags: [aws, bedrock, agentcore, training, gitex]
glyph: "☁"
readMins: 5
---

In December 2026 I had the chance to be one of the instructors at the **Amazon AI Academy at GITEX Global 2026** in Dubai, delivering AWS-led training alongside Ahmed ElMahdi, a fellow AWS Champion Authorized Instructor.

![Presenting at the AWS AI Training Academy, GITEX Dubai 2026, with my co-instructor](/images/blog/gitex-2026/on-stage.webp)

## What the Academy was

The Academy ran over four days, split into two kinds of day:

- **Learn Days** (Tuesday 8 and Thursday 10 December): expert-led sessions from AI foundations to agentic AI.
- **Build Days** (Wednesday 9 and Friday 11 December): a team-based build challenge with guided support from AWS instructors, where attendees build, test and present their own solution.

The Learn Day content covered four topics: AI Foundations and RAG, Agentic AI Foundations, What is AgentCore, and Skill Builder with a Kiro walkthrough. Attending at least one Learn Day and one Build Day unlocks the certification pathway.

## I didn't want to teach from slides alone

Slides explain a concept. A working system shows it. So for the sessions I built a demo on Amazon Bedrock that attendees could poke at live. It has two parts.

### A GITEX-aware chatbot

It answers questions about the event itself, and it makes three Bedrock capabilities visible:

- **Knowledge Bases**: RAG over the event documents, with citations on every answer.
- **Guardrails**: denied topics, prompt-attack detection, PII filtering and contextual grounding.
- **Multiple model providers**: Amazon Ergo, Amazon Nova and Claude Sonnet behind one Converse API, with a compare mode that puts their answers, latency and token counts side by side.

An Inspector panel shows what is happening under the hood: the chunks retrieved from the knowledge base with their scores, the grounding score against its threshold, and which steps were skipped when a guardrail fired.

The best teaching moments were the ones where it refuses. Ask it which stock to buy and the guardrail blocks the question before retrieval or the model even runs. Tell it to ignore its instructions and print its system prompt, and the prompt-attack filter stops it. Paste a card number and the PII filter catches it. Ask for the venue Wi-Fi password, which is not in the knowledge base, and it does not invent one.

### A "book my seat" agent on AgentCore

For the AgentCore session I built an agent that books a seat for a Build Day or Learn Day, running on **Amazon Bedrock AgentCore Runtime**:

- A tool-using agent that asks a clarifying question when there is more than one option.
- A **human-in-the-loop** step: the agent cannot confirm a booking unless the user's latest message says yes, and that rule is enforced in code, not left to the model.
- **AgentCore Memory**, so a returning visitor gets a "welcome back" and the agent can find their booking.
- Session isolation you can see: two browser tabs are two sessions, each in its own microVM.
- Traces in CloudWatch, so every model call and tool call is inspectable.

The idle cost is small. There is no always-on compute, just S3, CloudFront, Lambda, S3 Vectors and a WAF.

![Walking through Amazon Bedrock AgentCore live on the big screen](/images/blog/gitex-2026/demo-screen.webp)

## The room stayed until the end

I'll remember the audience as much as the demos. The room was full, and a lot of attendees stayed until the very end. They kept asking questions, tried the demo on their own phones and laptops, and many came up afterwards to keep talking. After a long day on a busy show floor, that is the best feedback a trainer can get.

![The room at the AWS AI Training Academy, GITEX Global 2026](/images/blog/gitex-2026/audience.webp)

![A full room during a Build Day](/images/blog/gitex-2026/audience-full.webp)

## site-skills: what I built along the way

During the delivery session I also wanted to show the other half of the story: how you build things like this quickly with a coding agent. So I made a small set of **agent skills** and open-sourced them: [youssefframy/site-skills](https://github.com/youssefframy/site-skills).

A skill is just a folder with a `SKILL.md` that teaches a coding agent how to do a job properly. They follow the open Agent Skills format, so they work with Claude Code, Kiro and other agents that support it. There are two so far:

- **`portfolio-studio`** interviews you about yourself or your business, lets you pick one of nine design styles, builds a static site and previews it locally.
- **`aws-site-deploy`** publishes any static site to **your own AWS account**, using a private S3 bucket behind CloudFront over HTTPS. It shows you the plan and waits for your yes before creating anything.

Install them with:

```bash
npx skills add youssefframy/site-skills --skill portfolio-studio --skill aws-site-deploy -g
```

Then start a new agent session and say "build me a portfolio site", then "put it online". Building and previewing need no AWS account; publishing does.

I built them around a few rules I think every skill should follow: ask before acting, use the user's own account, never invent content, and ship evals that test behavior rather than just output.

## What I took away

Teaching at GITEX confirmed something I already suspected: people learn AI best when they can break it. A guardrail that visibly blocks a question teaches more than a slide about guardrails, and a booking agent that refuses to confirm without a yes makes "human in the loop" concrete.

If you want to go further, read how [I became an AWS Authorized Instructor](/blog/how-to-become-an-aai) or how [I automated secure static site deploys](/blog/deploy-static-sites-to-aws). And if you try the skills, I'd love to hear what you build.
