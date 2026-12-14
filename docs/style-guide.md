---
title: Documentation style guide
audience: [build, run, ai]
product: platform
last_verified: "2026-12-14 brilliantwear-kb@kb-dev-1214"
related:
  - CONTRIBUTING.md
  - docs/index.md
---

# Documentation style guide

Every page in this repo follows one page format, one set of headings, one voice and one set of rules, so readers and AI agents can find and trust what a page says. Both halves of the knowledge base follow it: the wearer and operator pages, and the developer and partner pages.

## Who the pages are for

Every page names one audience in its front matter. There are four.

| `audience` value | Reader | Typical question |
|---|---|---|
| `wear` | A person who wears BrilliantWear devices | "How do I set this up and what does it do with my data?" |
| `run` | Someone who runs devices for other people: a clinic, a team, a coach, a site | "How do I enroll people, see their data and keep it private?" |
| `build` | A developer or a hardware partner who builds on the platform | "How do I get data into my app, and what can I rely on?" |
| `ai` | An AI agent answering for, or acting for, one of the other three | "What is the exact, current answer, and how sure is it?" |

A page may name more than one audience as a list, for example `audience: [build, ai]`. Write for the first one. AI agents read every page, so every page must be correct on its own, without a human filling gaps.

## Page format

Every page is a Markdown file that starts with this front matter. All five fields are required.

```yaml
---
title: Connect an insole over Web Bluetooth
audience: build
product: sdk
last_verified: "2026-12-14 brilliantwear@0.0.10"
related:
  - docs/developers/data-formats.md
---
```

| Field | Rule |
|---|---|
| `title` | Sentence case. Names the task or the thing. It is also the H1. Never changes once published, because links and AI indexes use it. |
| `audience` | `wear`, `run`, `build` or `ai`, or a list of them. |
| `product` | One of: `platform`, `insoles`, `sense`, `hub`, `portal`, `fleet`, `api`, `relay`, `webhooks`, `sdk`, `partner-sdk`, `apps`. A named app is written `app:<name>`, for example `app:steady`, and is allowed only when the app is live to everyone. |
| `last_verified` | The date you checked the page, then one or more `repo@sha` or `package@version` of what you checked it against, separated by spaces. Quote the value. Update it whenever you re-check, even with no edit. |
| `related` | Paths from the repo root to pages a reader or agent should open next. Every path must exist. |

### File names and places

- Use lower-case words joined by hyphens: `connect-over-web-bluetooth.md`.
- One topic per page. If a page needs "and" in its title, split it.
- Folders: `docs/start/`, `docs/guides/`, `docs/troubleshooting/`, `docs/privacy/` for wearers and operators; `docs/developers/`, `docs/partners/` for builders and partners; `docs/reference/` for lookup tables shared by both. `docs/index.md` is generated: never edit it by hand.
- Link with relative paths and `.md` extensions: `[Rate limits](rate-limits.md)`. Link to a heading with its GitHub anchor.

### Headings

Headings are the retrieval index, so keep them stable and plain.

- One H1, equal to `title`. Then H2 and H3 only.
- Sentence case. Name what the section holds ("Rate limits"), not a flourish.
- Never rename a heading that other pages or posts link to. Add a new one and keep the old one.
- The first paragraph under the H1 is a complete answer in one or two sentences: what the page covers and the one thing to know. Do not open with "This page".

Use the headings of the page type that fits.

| Type | H2 headings, in order |
|---|---|
| Task (how to do one thing) | `Before you start`, `Steps`, `Result`, `If it does not work`, `Related` |
| Reference (look something up) | `Summary` is the first paragraph; then one H2 per group of facts, then `Limits`, `Errors`, `Related` |
| Concept (how something works) | `How it works`, `What it means for you`, `Limits`, `Related` |
| Troubleshooting | One H2 per symptom, worded as the reader sees it. Under each: `Cause`, `Fix` as bold lead-ins |

Number the steps in a task page. One action per step. Say what the reader should see after the last step, under `Result`.

## Voice

- Lead with the answer, then the detail. Say what the person can do, then give the reading behind it.
- Write about people, not devices: "you see your weight shift", not "the pressure subsystem reports".
- Short sentences. Active voice. Present tense. "You" for the reader.
- US spelling: organization, license, behavior, center, catalog, color. Field names and error codes stay exactly as the API spells them.
- A model output or an AI suggestion is a suggestion with a stated confidence, never a verdict.
- Do not use: revolutionary, seamless, cutting-edge, game-changing, unlock, leverage, robust, world-class, simply, just, easily, obviously. <!-- check:skip -->
- No emoji, no icons-as-words, no marketing adjectives. Use plain bold only for UI labels and for the lead-ins named above.
- Define a term the first time it appears on a page, even if another page defines it. Do not write "as above" or "see earlier": an agent may read only this page.
- Write "Bluetooth", not "BLE", on wearer pages. Developer pages may say "BLE" once the first use is spelled out.

## Names

- The company and platform are **BrilliantWear**. It was named BrilliantSole until 17 Apr 2026, and some public package names, URLs and repo names still say `brilliantsole`. Use the old name only when quoting a package, URL or repo exactly, and say once on the page that it is the same product.
- Package names are exactly as published, always in code font: `brilliantwear` (the device SDK: Bluetooth straight to a device, from a browser or Node) and `@brilliantwear/sdk` (the hub and relay client). The device SDK was published as `brilliantsole` until version 0.0.79 and its public repository is still named `BrilliantWear-JavaScript-SDK` under the `brilliantsole` GitHub organization. Mention the old package name only to help someone who finds it.
- The phone app is "the hub". The web console is "the portal". Sign-in is "Continue with BrilliantWear". Hardware is "insoles" and "Sense". Name other hardware only when it ships to customers.

## Numbers, units and dates

- Metric first, imperial in brackets for people-facing values: "180 cm (5 ft 11 in)". APIs, files and stored values are metric only, and the page says so. (BrilliantWear rule: every measurement offers metric and imperial; storage and APIs stay metric.)
- Every number has a unit. Say which axis, frame or scale it is in when a number is a sensor value. The motion frame is described once in [Data formats and units](developers/data-formats.md); link to it, do not restate it.
- Sample rates: write **up to 200 Hz**, never a flat 200 Hz. 200 Hz is the rate you ask for, and a device does not always deliver exactly that. A rate you measured is written as measured, with the date and the device. <!-- check:skip -->
- Dates in prose: `14 Dec 2026`. Dates in code, front matter and API examples: ISO 8601, `2026-12-14T09:30:01.234Z`.
- Do not write relative dates ("recently", "last month", "soon").

## What never goes in a page

This repo is public. A page may contain only what is public or live today.

- **Nothing unreleased.** No product, app, device or feature that customers cannot use today. Do not write "coming soon", "next" or "planned", and do not tag a capability "Next". If a thing is not live, leave it out. Only name an app that is live to everyone, which is the list `GET https://api.brilliantwear.com/v1/registry/apps` returns when you are not signed in. <!-- check:skip -->
- **No partner or customer names**, and no quotes from them. Say "a hardware partner" or "a clinic".
- **No internal detail.** No internal hostnames, account IDs, ARNs, cluster or queue names, repository names that are private, or infrastructure beyond the public endpoints `api.brilliantwear.com` and `portal.brilliantwear.com`.
- **No secrets.** No real keys, tokens, cookies or passwords, including expired ones. Use the placeholder forms below.
- **No firmware.** Describe a device by what the SDK and the API expose. Never describe its firmware, memory map or boot behavior.
- **No claims you have not run.** If you did not run it or read it in the current source, do not write it.

Placeholders for secrets and IDs in examples:

| Thing | Write |
|---|---|
| API key | `bw_live_<your-api-key>` |
| Access token | `<access-token>` |
| App registration ID | `<app-id>` |
| Recording ID | `<recording-id>` |
| Webhook secret | `<webhook-secret>` |

Never call the live API with real credentials from an example that other people will copy. Examples run against the local mock server in `examples/`, or say plainly that they need your own account.

## Code examples

- Every example is run before it is committed, against the published package or the local mock server in `examples/`. State what you ran it against in `last_verified`.
- Keep examples short enough to read on a phone. Put longer runnable versions in `examples/` and link to them.
- Tag every fence with its language: `js`, `ts`, `bash`, `http`, `json`. Show a command and its expected output in separate fences.
- Print the result the reader should see, with real values from the run, under `Result`.
- Use the `https://api.brilliantwear.com` base URL in prose and `http://localhost:8787` for the mock server.
- Never show a placeholder that looks like a real secret, such as a full-length hex key.

## Accuracy checks

- Run `node scripts/check-docs.mjs` before every commit. It checks front matter, relative links and anchors, that every `related` path exists, banned words, a flat "200 Hz", pasted secrets and internal hostnames. <!-- check:skip -->
- Run `node scripts/check-links.mjs` before every commit. It checks the links and anchors of every page and example, links to this repository on GitHub, every API route a page names against `docs/reference/openapi.json`, and that outside pages still answer.
- Every code block on a page under `docs/developers/` or `docs/partners/` has a test comment on the line above it, such as `<!-- doctest: http as=wearer target=mock,stack expect=201 -->`. `node scripts/doctest.mjs` runs each block against the mock servers in `examples/`, compares printed output with the run (times, ids and numbers are ignored, but HTTP status codes must match), and fails on a block that has no comment. A block that cannot run, such as a command that changes the reader's own settings, gets `<!-- doctest: skip reason="..." -->`. The kinds and options are listed at the top of `scripts/doctest.mjs`.
- A table or list of rules the API enforces, such as the scopes a registration can hold, can carry `<!-- doctest: check hook=<name> target=stack -->` on the line above it. A hook in `scripts/doctest-hooks.mjs` then checks what it states against the real API.
- Run `node scripts/build-index.mjs` after adding, renaming or removing a page. It regenerates `docs/index.md`, `llms.txt` and `llms-full.txt`.
- A page not re-verified for 90 days is stale. The check prints a warning; re-run the steps and update `last_verified`.
- An inline `<!-- check:skip -->` at the end of a line silences the line checks for that line. Use it only for text that quotes a banned word to forbid it.
- Put a project-specific list of terms that must never appear (for example unreleased names) in a local file named `.private-terms`, one per line. The file is ignored by git. The check reads it when it is present, and a maintainer runs it before every publish.

## Related

- [Contributing](../CONTRIBUTING.md)
- [Documentation index](index.md)
