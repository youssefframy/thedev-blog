---
title: "I taught my coding agent to deploy static sites to AWS securely"
description: "Hosting a static site properly on AWS is a long ritual. I turned it into an agent skill: ask in plain words, say yes, get an HTTPS link."
pubDate: 2026-06-08
updatedDate: 2026-12-23
category: Projects
tags: [projects, aws, agents, skills]
glyph: "⚑"
readMins: 3
---

I've deployed enough static sites to AWS that I can do it with my eyes closed, and that's exactly the problem. Private S3 bucket, block public access, Origin Access Control, CloudFront, bucket policy, cache headers, SPA routing, wait, and pray I didn't fat-finger a policy.

First I wrapped all of that in a Go CLI. Then coding agents got good at running commands, and the better question became: why am I typing anything at all? So the project is now [`site-skills`](https://github.com/youssefframy/site-skills), a small collection of agent skills.

<video controls preload="none" playsinline poster="/videos/site-skills.jpg" width="1920" height="1080" style="width:100%;height:auto;border:3px solid var(--border-color);border-radius:6px;box-shadow:var(--shadow)" aria-label="Animated summary: the manual AWS checklist, asking an agent to deploy, picking a portfolio style, approving the resources, and the Starstruck badge">
  <source src="/videos/site-skills.mp4" type="video/mp4">
</video>

*The 21-second version, with sound.*

## Install it, then just ask

You need Node.js to install, and the AWS CLI to publish.

```bash
npx skills add youssefframy/site-skills --skill portfolio-studio --skill aws-site-deploy -g
```

Start a new agent session and say what you want: *"Build me a portfolio site."* or *"Deploy the site in ./dist to AWS."* It works with Claude Code, Kiro and other agents that support the Agent Skills format.

## aws-site-deploy: your account, your yes

The agent runs the AWS CLI itself. There is no extra deploy tool to install. Before it creates anything, it asks for your AWS profile and region, shows the account ID for you to confirm, lists what it is about to create, and waits for a **yes**.

What you get:

- **A private S3 bucket**, never public
- **CloudFront with Origin Access Control**, so only the CDN can read the bucket
- **HTTPS**, on a free `cloudfront.net` address
- **Cache headers** that keep assets for a year and always revalidate HTML
- **SPA routing**, if your app needs it

The link takes 5 to 15 minutes to go live. Later changes go to the same site: it uploads again and invalidates the cache instead of creating a second one. It can also tear everything down, when you ask. The site is in your account, so the bill is yours too, usually cents a month for a small one.

## portfolio-studio: for when there is no site yet

This one interviews you, offers 9 design styles (from neo-brutalism to zine-magazine), builds a static site and previews it on your machine. It is told never to invent projects, numbers or testimonials. When you like it, say *"put it online"* and the deploy skill takes over.

## Prefer to do it by hand?

The original [Go CLI](https://github.com/youssefframy/site-skills/blob/HEAD/docs/go-cli.md) is still in the repo:

```bash
git clone https://github.com/youssefframy/site-skills.git
cd site-skills
go run main.go
```

## I got my first Starstruck ⭐

The repo passed 16 stars and GitHub gave me the Starstruck badge. It's a small number and I'm ridiculously happy about it. Thank you to everyone who clicked that button.

![GitHub Starstruck achievement unlocked on December 8 for the site-skills repository](/images/blog/starstruck.png)

## Come break it

[The repo is here](https://github.com/youssefframy/site-skills). Each skill ships with test prompts and graders, so if you add one or change one, there is something to check it against. Issues and pull requests are welcome. Leave your credentials out of them, obviously.
