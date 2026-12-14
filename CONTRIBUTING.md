# Contributing

Thank you for helping keep this knowledge base correct. You can fix a page, add one, or tell us a page is wrong. A reader or an AI agent will act on what a page says, so a wrong page is worse than a missing one.

## Report a mistake or a gap

- **A page is wrong or out of date.** Open a [Discussion](https://github.com/brilliantsole/BrilliantWear-Developer-Forum/discussions/new?category=q-a) in Q&A, or a pull request with the fix. Name the page, the sentence, and what you saw instead.
- **You are stuck.** Ask in Q&A if it is about wearing a device, running a team or using the portal, and in Developers if it is about the SDK, relay, API or webhooks. Say which device or SDK version you use, what you ran, what you expected and what happened. A short code sample that fails is the fastest way to an answer.
- **You have an idea.** Post it in Ideas. One idea per post.
- **You built something.** Show it in Show and tell.
- **A security problem.** Do not post it in a Discussion or an issue. Use the **Report a vulnerability** button on this repository's Security tab, so the report stays private until it is fixed.

## Change or add a page

1. Read the [style guide](docs/style-guide.md) first. It sets the page format, the headings and what must never go in a page.
2. Copy the front matter from any page in `docs/`. All five fields are required.
3. Write one topic per page. Run every code example before you commit it. On a developer or partner page, put a test comment above every code block (see the style guide, Accuracy checks).
4. Run the checks:

   ```bash
   node scripts/check-docs.mjs
   node scripts/check-links.mjs
   node scripts/doctest.mjs
   node scripts/build-index.mjs
   ```

   The first fails on a broken link, a missing field, a pasted secret, an internal hostname or a banned word. The second fails on a link, anchor or API route that does not exist, or an outside page that no longer answers. The third runs the code blocks of the developer and partner pages against the mock servers in `examples/`. The last regenerates `docs/index.md`, `docs/index.json`, `llms.txt` and `llms-full.txt`. Commit what it writes.
5. Open a pull request. Say what you checked the page against, and put the same in `last_verified`.

The scripts need Node 20 or later (CI runs Node 20). The doc tests install the two packages in `examples/` and fetch TypeScript with `npx` the first time they run. The other scripts have no dependencies.

## What we accept

- Facts that are public and live today, checked against the package, the API or the product.
- Examples that run.
- Fixes to wording, structure and accuracy.

## What we do not accept

- Anything about a product, app or feature that is not available to customers today.
- Names of partners or customers, or anything they told us in confidence.
- Keys, tokens, internal hostnames or account details of any kind.
- Anything copied from device firmware.
- Marketing language. See the voice rules in the style guide.

## License

Contributions are made under this repository's [MIT license](LICENSE). The SDKs and the cloud platform have their own licenses, stated on the [Licenses](docs/developers/licenses.md) page.

## Conduct

Be kind and be specific. Critique the page, not the person. We remove posts that harass people, publish other people's private data, or advertise.
