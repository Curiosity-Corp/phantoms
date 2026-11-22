# PHANTOMS

**A free, agent-ready learning stack for building modern TypeScript applications with Bun.**

_Last verified: 2026-11-11_ (README, `AGENTS.md`, the architecture guide and the decision index checked against the code on `main`)

PHANTOMS gives a person or an AI coding agent one coherent starting point for the application, data, AI, retrieval, and delivery decisions that otherwise get re-decided in every project. The repository is both a learning guide and a runnable starter: clone it, read `AGENTS.md`, follow the setup guide, and grow only the services the app needs.

## The stack

| Letter | Technology | Purpose |
| --- | --- | --- |
| **P** | [PostgreSQL](https://www.postgresql.org/) | Durable relational data and transactions |
| **H** | [Hono](https://hono.dev/) | Small, typed HTTP API, served by Bun |
| **A** | **AI** | Provider-neutral model access behind a replaceable adapter |
| **N** | [Next.js](https://nextjs.org/) | Web application and App Router |
| **T** | [Turborepo](https://turborepo.dev/) | Task graph and monorepo caching |
| **O** | [OpenClaw](https://github.com/openclaw/openclaw) | One example of an optional, separately deployed agent runtime (a personal or team assistant gateway) |
| **M** | [Milvus](https://milvus.io/) | Optional vector and hybrid retrieval; start with pgvector, graduate to Milvus ([guide](docs/retrieval.md)) |
| **S** | [SeaweedFS](https://github.com/seaweedfs/seaweedfs) | Optional S3-compatible object storage, runnable with `docker compose --profile objects up -d` |

Bun is the required JavaScript runtime and package manager for this starter's app workspace, CI and deployment image. Optional services that you deploy separately may bring their own runtime: OpenClaw, for example, is a Node application. The source spec's UI, validation, data, identity, search, and observability suggestions are recorded in [the architecture guide](docs/architecture.md), with clear guidance on what belongs in a first app and what should remain optional.

## Variants

PHANTOMS is a family, not one fixed stack. The **A** is always **AI**: model access behind a replaceable, provider-neutral adapter, never one vendor. Each variant keeps that definition.

| Variant | State | Choose it when |
| --- | --- | --- |
| **PHANTOMS core** (this repository) | Runnable | You want the smallest TypeScript stack that runs: PostgreSQL, a Hono API, a static Next.js site and an AI adapter, all on Bun. |
| **PHANTOMS+ web** | In modernisation | You need a fuller web product: a UI kit (Tailwind CSS 4 and shadcn/ui), accounts and sign-in, search. It starts from this core and adds those layers. |
| **PHANTOMS TUI** | Planned, not built | Your product is a terminal or SSH application, written in Go with the Charm libraries. Its scope is written; there is no repository yet. |

How to choose:

- **Start with core** if you are learning the stack, building an API-first product, or are not sure yet. Every variant shares its decisions, so nothing you learn here is wasted.
- **Move to PHANTOMS+ web** when the product needs a designed UI, user accounts or search on day one. Core deliberately keeps plain CSS and no identity layer (decisions 010 and 017).
- **Wait for PHANTOMS TUI** if the product lives in a terminal or over SSH; until it exists, core's API and AI adapter are the parts to reuse.

What every variant keeps:

- The same **A**: a provider-neutral adapter for models and agents, with server-side configuration and no vendor as the default (decisions 002 and 011).
- An `AGENTS.md` that is the learner's way to direct coding agents: what to read first, the commands that prove a change works, and the rules an agent must not break.
- A dated decision log and version policy: each tool is reviewed against its latest stable release and kept or swapped by a recorded decision ([decisions](docs/decisions.md), last reviewed 2026-11-22).

Which repositories hold each variant, their final names, and the shared `AGENTS.md` policy across them are still being decided (issue #11); the TUI's scope is issue #12. This table will be updated when they are.

## Why this helps

- **A whole application shape:** the acronym connects the browser, API, database, AI adapter, agents, retrieval, and object storage.
- **A smaller first step:** PostgreSQL, Hono, Next.js, and Bun are runnable here; Milvus, SeaweedFS (both runnable behind optional Compose profiles), OpenClaw, identity, cache, and search are introduced only when a product needs them.
- **AI-friendly project context:** `AGENTS.md` and the docs tell coding agents how the repository is organized, what constraints to keep, and how to prove a change works.
- **Reproducible delivery:** the Bun lockfile, CI pipeline, security boundaries, and release checklist make verification part of the starter rather than an afterthought.
- **Replaceable model access:** application code talks to an adapter and configuration, so model and hosting choices can change without rewriting product logic.

This is a learning starter, not a finished product or a claim that one stack fits every workload. Teams still need to choose their identity provider, hosting, data retention, backup plan, and operational targets for each app.

## Start here

Prerequisites: [Bun 1.4.4](https://bun.sh/), Docker Compose, and Git. Use Bun commands for JavaScript tooling in this workspace; do not substitute another JavaScript runtime or package manager.

```sh
git clone https://github.com/Curiosity-Corp/phantoms.git
cd phantoms
bun install --frozen-lockfile
cp .env.example .env
docker compose up -d postgres
bun run db:migrate
bun run dev
```

Open the web app at <http://localhost:3000>. The Hono API listens at <http://127.0.0.1:4000>; its health route is `/healthz` and its sample task API is under `/api/tasks`.

See [Getting started](docs/getting-started.md) for commands, troubleshooting, and the sample API. The credentials in `.env.example` are for a local disposable database only.

For a single-container production shape, `Dockerfile` builds the static web output and Hono API into a non-root Bun image. Supply `DATABASE_URL` and `API_BEARER_TOKEN` from the deployment secret manager and put the container behind TLS ingress; never bake real secrets into an image. The bearer token is a minimal starter gate, not a replacement for per-user identity and authorization.

## Verify changes

```sh
bun install --frozen-lockfile
bun run lint
bun run typecheck
bun run check:agents
bun audit --audit-level high
bun test
bun run build
bun run test:e2e
```

Merge requests run the core checks, PostgreSQL integration tests, Playwright browser journeys in a pinned Playwright image, and blocking source and dependency scans through GitLab CI. On protected `main`, each build attempt publishes its own image tag to private Harbor and signs the exact build digest. A blocking gate requires signature verification, SBOM discovery, and a matching digest, then passes the verified image reference to smoke tests. It does not update a floating `latest` tag or deploy the image. See [CI/CD](docs/ci-cd.md) for Launch Sequence and the public GitLab baseline.

## Recommended versions

The starter was refreshed on **2026-11-03**. Exact application package versions are pinned in `package.json` and `bun.lock`; [the version policy](docs/version-policy.md) records the current baseline and update cadence. Review security advisories and compatibility before each scheduled dependency update.

## Documentation

- [Agent instructions](AGENTS.md)
- Agent enforcement and tools: [hooks and permissions](docs/agents/hooks.md), [MCP servers](docs/agents/mcp.md), [task recipes](docs/agents/recipes.md)
- [Architecture and optional services](docs/architecture.md)
- [Retrieval and object storage: pgvector, Milvus, SeaweedFS](docs/retrieval.md)
- [Recommended supporting tools](docs/recommended-tooling.md)
- [Getting started](docs/getting-started.md)
- [AI integration](docs/ai.md)
- [Security practices](docs/security.md)
- [CI/CD and release flow](docs/ci-cd.md)
- [Version policy](docs/version-policy.md)
- [Architecture decisions](docs/decisions.md)
- [Contributing](CONTRIBUTING.md)

## License

Free to study, adapt, and build on under the [MIT License](LICENSE). Third-party services and packages retain their own terms.
