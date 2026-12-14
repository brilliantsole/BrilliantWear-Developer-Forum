---
title: Guide index for apps and AI agents
audience: [build, ai]
product: platform
last_verified: "2026-12-14 portal@4161fd39"
related:
  - docs/start/start-as-a-builder.md
  - docs/start/start-as-a-wearer.md
  - docs/start/start-as-an-operator.md
---

# Guide index for apps and AI agents

`docs/reference/guides.json` is a machine-readable map from each BrilliantWear feature to the page that explains it, the place in the product where a person meets it, and the kind of reader who needs it. An app, an assistant or a script can read it to find the right page for a feature without searching.

## File layout

The file is JSON, version `brilliantwear-guides/1`. It has these top-level keys:

| Key | Holds |
|---|---|
| `schema` | The format version, `brilliantwear-guides/1`. |
| `generated` | The date the file was built, as `YYYY-MM-DD`. |
| `about` | One sentence on what the file is for. |
| `kb` | `repo`, `blob_base` and `raw_base`. Add an article path to `blob_base` to get the page on GitHub. Add it to `raw_base` to get the Markdown. |
| `groups` | The three kinds of reader: `wear`, `run`, `build`, each with a short description. |
| `checklists` | One short set-up list for each kind of reader. See below. |
| `page_help` | A map from a portal route to the `id` of the feature whose page a "Help" link on that route opens. |
| `features` | One entry per feature. |

## A feature entry

| Field | Meaning |
|---|---|
| `id` | A stable identifier, such as `portal.devices.setup`. The first part names the place: `portal`, `devices`, `privacy` or `app.<name>`. |
| `name` | What the feature is called. |
| `surface` | Where it lives: `portal`, `device`, or `app:<name>` for a BrilliantWear web app. |
| `article` | The path of the main page, relative to the repository root. |
| `also` | Other pages worth showing next to it, such as a troubleshooting page. Optional. |
| `appears_in` | The places a person meets the feature. Each has `surface` (`portal`, `site`, `email` or `app:<name>`), `route`, `element` and `kind`. |
| `keywords` | Words a person might use to ask about the feature. |
| `groups` | Which kinds of reader need it: `wear`, `run`, `build`. |

## A checklist

Each of `wear`, `run` and `build` has a list of first steps in the order a new person does them.

| Field | Meaning |
|---|---|
| `title` | The list's heading, such as `Get started`. |
| `for_group` | The kind of reader the list is for. |
| `steps` | The steps. Each has `n` (its place, from 1), `signal` (the name of what the app counts as done, such as `device` or `recording`), `feature` (an `id` from `features`), `label` (the words to show), `done_when` (what counts as done) and `to` (the portal path that does it). |

A path in `to` can hold a placeholder such as `:id`. The app fills it in for the person it is showing the list to.

## Use it

1. Find the feature by `id`, or search `name` and `keywords`.
2. Read the page at `raw_base` plus `article`.
3. Show or link the page where the person is. The `appears_in` list says which screen that is.

An app can show a help link beside a control by looking up the feature for that control and linking its `article`.

## Limits

- It lists only features a customer can use today, and only features that have a page. A feature missing from the file has no page yet or is not available.
- `route` values are portal paths as of the date in `last_verified`. A screen can move before this file is rebuilt.
- The file maps features to pages. It does not hold the page text or the person's progress.

## Check the file

`node scripts/check-guides.mjs` confirms that every `article` and `also` page exists, that every feature has a place in the product, and that every checklist step names a real feature. Add `--routes FILE` with a list of the product's routes to confirm that every `route` and `to` is a screen that exists.

## Errors

- **A page path in `article` does not exist.** The file is out of date. Report it in Discussions, in Q&A, with the feature `id`.

## Related

- [Start if you wear BrilliantWear](../start/start-as-a-wearer.md)
- [Start if you run BrilliantWear for other people](../start/start-as-an-operator.md)
- [Start if you build on BrilliantWear](../start/start-as-a-builder.md)
