# BrilliantWear Developer Forum and knowledge base

Documentation, examples and a place to ask questions for people who wear, run and build on BrilliantWear: insoles, Sense, the cloud portal, the REST API and the relay. Every page here is written to be read by a person and fetched by an AI agent.

- **Ask a question or share what you built:** [Discussions](https://github.com/brilliantsole/BrilliantWear-Developer-Forum/discussions)
- **Report a mistake in a page:** see [CONTRIBUTING.md](CONTRIBUTING.md)
- **Portal:** <https://portal.brilliantwear.com> · **API:** `https://api.brilliantwear.com/v1`

## Where to start

Pick the line that matches what you want to do.

| I want to | Start here |
|---|---|
| **Wear a device** and see my own data | [Start if you wear BrilliantWear](docs/start/start-as-a-wearer.md) |
| **Run a team or fleet** of devices | [Start if you run a team](docs/start/start-as-an-operator.md). A fleet that BrilliantWear has set up for you: [Fleet console](docs/partners/fleet-console.md) |
| **Build an app** on the SDK, API or relay | [Build on BrilliantWear](docs/developers/overview.md) |
| **Partner with BrilliantWear** (hardware, branded apps, data grants) | [Partner platform overview](docs/partners/overview.md) |
| **Point an AI agent at this knowledge base** | [Use this knowledge base with an AI agent](docs/developers/ai-agents.md) and [`llms.txt`](llms.txt) |
| **Fix something** that is not working | [Troubleshooting](docs/index.md#troubleshooting) |

Not sure which one you are? Read [What you need to use BrilliantWear](docs/start/what-you-need.md). It takes two minutes.

## How long to your first data

| Path | Time | You need |
|---|---|---|
| Relay with the local mock hub | About 3 minutes | Node 18 or later. No device, no account |
| REST ingest with the local mock API | About 5 minutes | Node 18 or later. No device, no account |
| Web Bluetooth straight to a device | About 5 minutes | A device and Chrome or Edge on a laptop or desktop |
| The live API | Not minutes | An account, an organization, a registered app and the wearer's consent. Consent is a step the wearer takes |

The two mock paths were timed from a fresh clone on 14 Dec 2026. The Web Bluetooth time is an estimate: it was walked up to the device chooser only. The mock servers and every other runnable example are in [`examples/`](examples/README.md).

## Contents

- [`docs/start/`](docs/start/): first steps by role, in English, Spanish and Traditional Chinese
- [`docs/guides/`](docs/guides/): step-by-step tasks in the portal and with devices
- [`docs/privacy/`](docs/privacy/): what each device measures and who can see it
- [`docs/troubleshooting/`](docs/troubleshooting/): symptom first, then cause and fix
- [`docs/developers/`](docs/developers/overview.md): SDKs, Web Bluetooth, relay, REST API, webhooks, authentication, data formats
- [`docs/partners/`](docs/partners/overview.md): partner portal, fleet console, branded apps, data grants
- [`docs/index.md`](docs/index.md): every page with who it is for and when it was last checked
- [`examples/`](examples/README.md): runnable code
- [`llms.txt`](llms.txt) and [`llms-full.txt`](llms-full.txt): the same pages for AI agents, in the [llms.txt](https://llmstxt.org) format
- [`docs/style-guide.md`](docs/style-guide.md): how the pages are written

## The packages

| Package | Use it for | Install |
|---|---|---|
| `brilliantwear` | Talk to a device over Bluetooth from Chrome or Node | `npm install brilliantwear` |
| `@brilliantwear/sdk` | Read a device that a phone or hub shares through the relay | `npm install @brilliantwear/sdk` |

Details, versions and licenses: [Install the SDKs](docs/developers/install-the-sdks.md) and [Licenses](docs/developers/licenses.md).

## Checking the pages

Every page names the versions it was checked against in `last_verified`. A page older than 90 days is flagged by the check script.

<!-- doctest: run -->
```bash
node scripts/check-docs.mjs     # frontmatter, links, anchors, style rules
node scripts/check-links.mjs    # links, anchors, API routes, outside links
node scripts/build-index.mjs    # regenerates docs/index.* and the llms files
```

The code on the developer and partner pages runs as tests. A comment above each block, hidden on GitHub, says how to run it.

<!-- doctest: skip reason="runs this test suite itself" -->
```bash
node scripts/doctest.mjs                  # every snippet against the mock servers in examples/
node scripts/doctest.mjs --slow           # also the npm installs and the clone of this repository
```

## License

The text and examples in this repository are under the [MIT license](LICENSE). The SDK packages have their own licenses: see [Licenses](docs/developers/licenses.md).
