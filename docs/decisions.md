# Architecture decisions

This small decision log records choices that coding agents should not reverse casually.

_Last verified: 2026-11-29_ (index checked against the entries below)

## Index

| No. | Decision | Date | Status |
| --- | --- | --- | --- |
| 001 | Bun is the required JavaScript runtime | 2026-10-01 | Active |
| 002 | AI is provider-neutral | 2026-10-01 | Active |
| 003 | Stateful PHANTOMS services are opt-in | 2026-10-01 | Active |
| 004 | Static Next.js output is the starter deployment default | 2026-10-01 | Active |
| 005 | GitLab is CI/CD source; public GitHub is a mirror | 2026-10-01 | Active |
| 006 | Turborepo stays, with a documented fallback | 2026-11-03 | Active |
| 007 | Drizzle ORM stays on the 0.45 line until 1.0 is stable | 2026-11-03 | Active |
| 008 | Zod is the schema library; Standard Schema is the exit | 2026-11-03 | Active |
| 009 | Redis stays optional; Valkey is the permissively licensed alternative | 2026-11-03 | Active |
| 010 | Keycloak remains the self-hosted OIDC example | 2026-11-03 | Active |
| 011 | The AI layer stays a thin adapter on the AI SDK | 2026-11-03 | Active |
| 012 | Observability and browser tests are small, opt-in and pinned | 2026-11-03 | Active (OpenTelemetry version line updated by 019) |
| 013 | pgvector first; Milvus and SeaweedFS as tested optional profiles | 2026-11-04 | Active (CI clause superseded by 014) |
| 014 | Milvus runs in CI from a derived image that any uid can run | 2026-11-22 | Active |
| 015 | PostgreSQL stays on 18; 19 waits for its first minor and pgvector images | 2026-11-22 | Active |
| 016 | OpenClaw stays an optional, separately deployed agent runtime | 2026-11-22 | Active |
| 017 | Core keeps plain CSS; Tailwind CSS 4 and shadcn/ui belong to PHANTOMS+ | 2026-11-22 | Active |
| 018 | postgres.js 4 is the PostgreSQL driver | 2026-11-22 | Active |
| 019 | OpenTelemetry moves to the 3.x line at the next dependency refresh | 2026-11-22 | Active; carried out by 023 |
| 020 | Renovate config is self-contained; it extends only public presets | 2026-11-28 | Active |
| 021 | The dependency refresh runs through Renovate; a review lands only the image pins | 2026-11-29 | Active |
| 022 | The CI pgvector service keeps its data in /tmp so a non-root uid can start it | 2026-12-03 | Active |
| 023 | OpenTelemetry 3.x lands through Renovate MR !24, with two deviations from 019 | 2026-12-04 | Active |

Add a row here with every new entry. A superseded entry keeps its row with status "Superseded by NNN".

## 001 — Bun is the required JavaScript runtime

**Date:** 2026-10-01
**Decision:** Use a pinned Bun release for install, scripts, development, and the Hono service across the app workspace, CI, and the deployment image. Commit the text lockfile and use frozen installs. A separately deployed optional service, such as OpenClaw (a Node application), may use its own runtime outside the workspace and the image.
**Reason:** Bun is an explicit PHANTOMS preference and gives the learning starter one consistent toolchain.
**Tradeoff:** Some ecosystem packages document a different runtime as their supported server environment, and optional services bring their own. Verify each selected package and hosting path under the pinned Bun release. This starter keeps the Next.js production output static and uses Bun for the build, avoiding an unverified framework server runtime in production.

The web package includes the framework's `@types/node` declarations solely because its TypeScript checker requires those type definitions. That package is not an executable runtime dependency; all scripts, API execution, and CI jobs use Bun.

## 002 — AI is provider-neutral

**Date:** 2026-10-01
**Decision:** Use a replaceable AI adapter with server-side endpoint, key, and model configuration.
**Reason:** Provider and model choices change and may differ by product, region, privacy requirement, or cost.
**Tradeoff:** Provider-specific capabilities still need explicit adapter handling and product evaluation.

## 003 — Stateful PHANTOMS services are opt-in

**Date:** 2026-10-01
**Decision:** Run PostgreSQL in local Compose; document Milvus, SeaweedFS, OpenClaw, Redis, identity, and search as optional layers.
**Reason:** The first-run experience should remain lightweight, while a real app can add services when justified.
**Tradeoff:** The optional service combinations require additional integration, resilience, and restore testing before use.

## 004 — Static Next.js output is the starter deployment default

**Date:** 2026-10-01
**Decision:** Use the Next.js App Router and export static assets. Serve dynamic API behavior from Hono on Bun.
**Reason:** The current Next.js system requirements document a Node.js server target; this starter must keep Bun as its only runtime. Static output keeps that boundary clear.
**Tradeoff:** Server Components requiring request-time work, Server Actions, and other server-only features are not available in the default deployment. If a team needs them, it must validate the chosen Next.js release and hosting adapter under Bun before adopting that path.

## 005 — GitLab is CI/CD source; public GitHub is a mirror

**Date:** 2026-10-01
**Decision:** Internal source and CI use GitLab. The approved repository content is mirrored to the public GitHub learning surface.
**Reason:** Internal CI can consume the private Launch Sequence; public readers receive a portable fallback pipeline.
**Tradeoff:** Public users cannot fetch the internal pipeline include and must use the fallback documented in `ci-cd.md`.

## Review of 2026-11-03

Decisions 006 to 011 and the table after them come from a review of every letter and supporting tool against current releases, done on 2026-11-03. Each entry records the evidence that was read that day. A version number is a fact about that day, not a promise: `package.json`, `bun.lock` and [the version policy](version-policy.md) hold the pins.

## 006 — Turborepo stays, with a documented fallback

**Date:** 2026-11-03 (review date)
**Decision:** Keep Turborepo as the task runner (`turbo` 2.11.10, published 2026-10-20 per the npm registry; [releases](https://github.com/vercel/turborepo/releases), [support policy](https://turborepo.dev/docs/support-policy)).
**Reason:** It gives learners one visible task graph (`build` and `typecheck` depend on `^build` and `^typecheck`, see `turbo.json`), cached outputs in CI, and the same mental model they will meet in larger monorepos. That teaching value is the reason, not speed.
**Tradeoff:** The workspace has four packages (`apps/api`, `apps/web`, `packages/ai`, `packages/db`), so the cache gain is small and Turborepo is one more dependency. If it becomes a burden, the fallback is plain Bun workspaces: `bun run --filter <workspace> <script>` (already used by the `db:*` scripts; see [`bun --filter`](https://bun.com/docs/pm/filter)) plus an explicit script order. Replacing it needs a superseding decision.
**Revisit when:** the workspace stays at four or fewer packages and a Turborepo major release needs migration work, or CI cache hits stop saving measurable time.

## 007 — Drizzle ORM stays on the 0.45 line until 1.0 is stable

**Date:** 2026-11-03 (review date)
**Decision:** Keep `drizzle-orm` on 0.45.x (`latest` is 0.45.4, published 2026-10-08).
**Reason:** `latest` on the npm registry still points to 0.45.4. Version 1.0 exists only as pre-release tags on the same registry page: `1.0.0-rc.5` under `rc` and `1.0.0-beta.22` under `beta` (both published 2026-10-21). A starter that learners copy should pin the stable line. Source: [drizzle-orm on npm](https://www.npmjs.com/package/drizzle-orm), [releases](https://github.com/drizzle-team/drizzle-orm/releases).
**Tradeoff:** Moving to 1.0 later means a migration of schema, query and migration-tool code, and reading its migration notes. Taking a release candidate now would save that work but would teach an API that may still change.
**Revisit when:** the `latest` dist-tag of `drizzle-orm` becomes 1.0.x. Plan the move through the `db:check` and database-integration checks.

## 008 — Zod is the schema library; Standard Schema is the exit

**Date:** 2026-11-03 (review date)
**Decision:** Keep Zod (4.6.7, published 2026-10-12) for environment, API input and structured model output. Do not add `@hono/standard-validator` (0.4.1, published 2026-10-26; peers `hono >=4.11.2` and `@standard-schema/spec ^1.0.0`) yet. Routes keep validating with `schema.safeParse` as in `apps/api/src/app.ts`.
**Reason:** One schema library keeps the starter small. Zod 4.6.7 ships Standard Schema typings (`zod/v4/core/standard-schema.d.ts` in the installed package, checked 2026-11-03), so code that validates through the [Standard Schema](https://standardschema.dev) interface can use another library later without the API depending on Zod types.
**Tradeoff:** Without the middleware, each route repeats a few lines of parse-and-respond code, and Zod is still named in route code. Adding `@hono/standard-validator` would remove that repetition and the Zod coupling at the cost of one more pinned dependency.
**Revisit when:** a second schema library is adopted, or route handlers repeat the parse-and-respond code more than a handful of times.

## 009 — Redis stays optional; Valkey is named as the permissively licensed alternative

**Date:** 2026-11-03 (review date)
**Decision:** Keep a cache or queue service optional (see 003) and name both Redis and Valkey in the docs. Neither is configured in this starter.
**Reason:** Both are current: Redis 8.10.3 (2026-10-26, [releases](https://github.com/redis/redis/releases)) and Valkey 9.1.3 (2026-10-26, [releases](https://github.com/valkey-io/valkey/releases)). Redis 8 is offered under a choice of RSALv2, SSPLv1 or AGPLv3 (read from the Redis repository's `LICENSE.txt` on 2026-11-03); Valkey is BSD-3-Clause ([valkey.io](https://valkey.io), GitHub license metadata). A team's licence review may decide the choice.
**Tradeoff:** Valkey is a fork, so a Redis feature added after the split may not exist there, and the reverse. Check the commands and modules the app uses against the chosen server and client library before relying on either. This is not legal advice; the team confirms the licence terms for its own use.
**Revisit when:** a feature actually needs a cache, queue or lock, or either project changes its licence.

## 010 — Keycloak remains the self-hosted OIDC example; identity is a per-app choice

**Date:** 2026-11-03 (review date)
**Decision:** Keep Keycloak as the self-hosted OpenID Connect and SSO example in the docs (26.8.1, 2026-10-13, [releases](https://github.com/keycloak/keycloak/releases); it documents support for OpenID Connect, OAuth 2.0 and SAML on [keycloak.org](https://www.keycloak.org/)). Do not add identity to the starter. Managed identity providers remain equally valid.
**Reason:** The right realm, tenant model and hosting depend on the product. The sample's single bearer token is a gate for local learning, not user identity (see [Security](security.md)).
**Tradeoff:** Self-hosting Keycloak means operating, patching and backing up another stateful service. A managed provider trades that for a vendor relationship and data-residency review. Application-level sessions for a web variant are a separate decision.
**Revisit when:** the web variant (variant-family issue #11) defines its session model, or an app built from the starter needs per-user authorisation.

## 011 — The AI layer stays a thin adapter on the AI SDK, and gains agentic seams

**Date:** 2026-11-03 (review date)
**Decision:** Keep the adapter in `packages/ai` built on the Vercel AI SDK (`ai` 7.0.162, published 2026-11-03) with the OpenAI-compatible provider as the provider-neutral default, and extend it with structured output, tool use, an optional MCP client (`@ai-sdk/mcp` 2.0.90, same day; MCP specification revision 2026-07-28, [release](https://github.com/modelcontextprotocol/modelcontextprotocol/releases/tag/2026-07-28)), budgets and a fake adapter. The implementation work is tracked in issue #7. First-party providers (for example a `@ai-sdk/<provider>` package) are optional adapters behind the same interface; none is a default.
**Reason:** The adapter is the replaceable seam that decision 002 requires. Agent frameworks such as `@mastra/core` (1.82.0) and `@openai/agents` (0.21.0) bring their own lifecycle and release cadence; they are options for an app that needs them, not part of the starter.
**Tradeoff:** The starter owns a small amount of glue code instead of adopting a framework, and must track AI SDK major versions. In return, a learner can read all of it.
**Revisit when:** the AI SDK ships a new major version, or the starter needs durable multi-step workflows that a thin adapter cannot express.

## No-change verdicts from the 2026-11-03 review

Each row below was checked on 2026-11-03 and needs no new decision. "Revisit when" is the trigger to review it again.

| Choice | Verdict | Evidence | Revisit when |
| --- | --- | --- | --- |
| Bun runtime and package manager (decision 001) | Keep | Bun 1.4.4 is the latest release ([releases](https://github.com/oven-sh/bun/releases), 2026-10-22). Bun's own [Next.js guide](https://bun.com/docs/guides/ecosystem/nextjs) runs `bun --bun next dev`, `build` and `start`, while Next.js documents a Node.js server as the minimum platform ([deploying to platforms](https://nextjs.org/docs/app/guides/deploying-to-platforms)), so the static export in decision 004 stays the safe default. | A Next.js release documents Bun as a supported server runtime, or a pinned package breaks under Bun. |
| Hono | Keep | 4.13.16 is `latest` (2026-11-01); 5.0 exists only as `5.0.0-rc.1` under the `next` tag ([npm](https://www.npmjs.com/package/hono)). | Hono 5 is `latest`. |
| Next.js with static export (decision 004) | Keep | 16.x is Active LTS, 15.x is Maintenance LTS with security releases through 2027-01-31 ([support policy](https://nextjs.org/support-policy)); `latest` is 16.4.5. | Next.js 17 is released, or a team needs server-only features (see 004). |
| Biome | Keep, on 2.6.x | `latest` is 2.6.4, published 2026-10-28 ([releases](https://github.com/biomejs/biome/releases)). The bump from 2.5.15 is made in the dependency-refresh merge request, not here. | A Biome major release, or a rule the team needs that Biome lacks. |
| TypeScript | Keep 7.0.2 | The native-compiler line is released as 7.0.2 ([release](https://github.com/microsoft/TypeScript/releases/tag/v7.0.2)) and is already the repository's pin. | A newer 7.x release passes `bun run typecheck` and the web build. |
| OpenClaw (O) | Keep optional | v2026.10.10 is the latest release ([releases](https://github.com/openclaw/openclaw/releases), 2026-11-03), MIT licence. It is fast-moving; its role and requirements are reframed in issue #8. | Issue #8 lands, or a security advisory affects the pinned release. Fired; replaced by 016. |
| Milvus (M) | Keep optional | v3.0.5 is the latest release ([releases](https://github.com/milvus-io/milvus/releases), 2026-10-30). A PostgreSQL-first retrieval step (pgvector) is planned in issue #9 and is not decided here. | Issue #9 lands, or an app has a retrieval workload that PostgreSQL cannot serve. |
| SeaweedFS (S) | Keep optional | 4.52 is the latest release ([releases](https://github.com/seaweedfs/seaweedfs/releases), 2026-11-02), Apache-2.0, actively pushed. MinIO's repository is [archived and read-only](https://github.com/minio/minio) (the GitHub banner reads 25 April 2026), which supports a non-MinIO default. | An app needs object storage, at which point S3 behaviour is tested with the chosen client. |

## 012 — Observability and browser tests are small, opt-in and pinned

**Date:** 2026-11-03
**Decision:** The API writes redacted JSON logs with a request ID on every response. OpenTelemetry trace export is off unless `OTEL_EXPORTER_OTLP_ENDPOINT` is set, and uses `@hono/otel` with the lean trace packages instead of `@opentelemetry/sdk-node`. `bun test` stays the unit and integration runner (Vitest is not added). Browser journeys use Playwright, run through `bun run test:e2e` against the built static app served with an in-memory task store, and CI runs them in a pinned `mcr.microsoft.com/playwright` image whose tag equals the `@playwright/test` version.
**Reason:** One runner and few dependencies keep the starter inspectable. Tests that need no database, model provider or network run anywhere. A pinned image avoids downloading browsers on every CI run and keeps browser and library in step. New packages were pinned at releases at least two weeks old on the review date, staying on the OpenTelemetry 2.x line rather than the just-released 3.0 major.
**Tradeoff:** Playwright's runner is started with `bun run --bun`; Playwright documents Node as its supported runtime, so this is verified here under the pinned Bun release and must be re-checked on each Bun or Playwright bump. The Playwright image also contains a Node binary and the job installs Bun from the npm registry into it; neither is part of the app or the deployment image. The e2e task journey calls the API from the page because the starter has no task screen. Only traces are exported; metrics and OTLP logs are not.

Version line updated by 019: the move to OpenTelemetry 3.x is due at the next dependency refresh.

## 013 — pgvector first; Milvus and SeaweedFS as tested optional profiles

**Date:** 2026-11-04
**Decision:** Document pgvector in the existing PostgreSQL as the first retrieval step, with its own migrations, one table and a cosine-similarity query. Offer Milvus 3 and SeaweedFS as Compose profiles (`retrieval`, `objects`) that are off by default, and prove them with opt-in integration tests. CI runs the pgvector and SeaweedFS S3 tests on a schedule; the Milvus test is run locally because the shared runner pool cannot start the Milvus image (it forces uid 1000, the image only runs as uid 999).
**Reason:** pgvector adds no service and keeps chunks, source records, authorization and backups in one database. Milvus is a better fit once a measured need (scale, latency, hybrid search, independent scaling) outgrows it. No official Milvus 3 and SeaweedFS compatibility statement was found, so the pairing is tested rather than assumed: object write/read, vector insert/search, and Milvus segment files landing in SeaweedFS.
**Choices:** SeaweedFS (Apache-2.0, active) rather than MinIO, whose repository was archived on 2026-04-24; the S3 API keeps the client portable, and RustFS is an untested alternative. Versions are the newest whose images were at least two weeks old on the check date, not the newest releases (see `version-policy.md`). pgvector is pinned to the 0.8.6 image; the starter uses HNSW, so the IVFFlat fix in 0.8.7 does not apply to it. The default migrations never need pgvector; the vector migrations are separate.
**Tradeoff:** The optional stack adds a second Compose database, three more services and an optional CI job. Milvus has no CI coverage until a runner can run it. The tested backup procedure is a cold volume copy with downtime; production needs an online method (see `retrieval.md`). Decision 003 still holds: nothing here is in the default path.

Superseded by 014 for the Milvus CI clause only: Milvus now runs in CI.

## 014 — Milvus runs in CI from a derived image that any uid can run

**Date:** 2026-11-22
**Supersedes:** the clause of 013 that keeps the Milvus test local only.
**Decision:** Derive a Milvus image (`ci/milvus/Dockerfile`) from the upstream image pinned by tag and digest. It changes permissions only: group 0 gets the owner's rights on `/milvus`, everyone may read and run `/milvus`, and `/var/lib/milvus` is world-writable with the sticky bit. The pipeline builds it with the Launch Sequence rootless BuildKit job (`milvus-ci-image`), and `milvus-integration` runs it as a service by the exported digest, with SeaweedFS and etcd, under `RETRIEVAL_INTEGRATION=1`. Both jobs run on default-branch pipelines that change an input, and on every scheduled pipeline. Compose keeps the upstream image, now pinned by the same digest.
**Evidence:** The upstream Dockerfile (`build/docker/milvus/ubuntu22.04/Dockerfile` at v3.0.3) creates `/var/lib/milvus` as `milvus:milvus` and copies the binary, libraries and configs with `--chown=milvus:milvus --chmod=774`, so another uid can read the binary but not run it. That is the "Permission denied" from 013. The runner pool's pod security context sets uid 1000, gid 1000 and fsGroup 1000 for every container, so the arbitrary-uid pattern of group 0 alone would not help there. A service `kubernetes: user: 999` was refused (job attempts on the branch of !12).
**Options not taken:** a runner that allows uid 999 for one job (option 1 of #13) widens the shared pool's security context for one test; accepting a local-only check (option 3) leaves Milvus regressions hidden until someone runs the profile by hand.
**Tradeoff:** The image is built only on the protected default branch, because merge request pipelines have no builder, so a merge request lints the Dockerfile but does not run the Milvus test. It is a CI test fixture, so it is neither signed nor deployed. The writable data directory is acceptable only because the data there is disposable; a real deployment mounts a volume there.
**Revisit when:** upstream Milvus images become runnable by an arbitrary uid (then use them directly), merge request pipelines gain a builder, or the runner pool allows a per-service user.

## Review of 2026-11-22

The second review of every letter and supporting tool, for issue #2. Versions are the `latest` dist-tag on the npm registry and the newest non-prerelease on each project's release page, read on 2026-11-22. Each entry below is a keep or swap decision that had no entry of its own yet, or whose trigger had fired. The rest are in the no-change table that follows. Pin bumps without a decision behind them belong to the monthly dependency refresh (`version-policy.md`), not to this log.

## 015 — PostgreSQL stays on 18; 19 waits for its first minor and pgvector images

**Date:** 2026-11-22 (review date)
**Decision:** Keep PostgreSQL 18 for Compose and CI (the pin is `18.6`; `18.7` is the current minor and belongs to the refresh). Do not move to PostgreSQL 19 yet.
**Evidence:** PostgreSQL 19.0 was released on 2026-11-19; 18 is supported until 2030-11-14 ([versioning policy](https://www.postgresql.org/support/versioning/)). The pgvector README already names PostgreSQL 19 packages and `pg19` image tags ([pgvector](https://github.com/pgvector/pgvector)), but the starter pins its images at releases at least two weeks old.
**Reason:** The starter has no need for a 19 feature. A new major needs its own check of `drizzle-kit`, postgres.js and the pgvector image together, and 19.0 is three days old.
**Tradeoff:** A new app starts on the previous major and has an upgrade ahead of it, which `pg_upgrade` or a dump and restore handles.
**Revisit when:** PostgreSQL 19.1 is out and a `pgvector/pgvector` image for 19 is at least two weeks old, or an app needs a 19 feature.

## 016 — OpenClaw stays an optional, separately deployed agent runtime

**Date:** 2026-11-22 (review date)
**Decision:** Keep **O** as one example of an agent runtime, deployed on its own and reaching the app only through a narrow authenticated API or the MCP example (`apps/mcp`), as reframed in issue #8 ([architecture](architecture.md#agent-runtime-options)). Its trigger in the 2026-11-03 table ("issue #8 lands") has fired; this entry replaces that row. The reference pin stays `v2026.10.10` until its security advisories have been read for a bump.
**Evidence:** The newest release is 2026.11.6 (2026-11-19), with an extended-stable gateway build 2026.10.33 (2026-11-18) and a beta line ([releases](https://github.com/openclaw/openclaw/releases)). It is a Node application under the MIT licence.
**Reason:** Agents belong to the product, not to the starter, and the reframe made the boundary testable: no agent tools are on by default, and the app's MCP server is read-only.
**Tradeoff:** The project releases several times a week, so a reference pin goes stale fast. That is deliberate: a pin bump is a security review, not a default.
**Revisit when:** a security advisory affects the reference pin, or the monthly refresh reviews the advisories for a newer release.

## 017 — Core keeps plain CSS; Tailwind CSS 4 and shadcn/ui belong to PHANTOMS+

**Date:** 2026-11-22 (review date)
**Decision:** The core web app keeps plain CSS and adds no UI kit. Tailwind CSS 4 (4.3.5) and shadcn/ui (CLI 4.23.0, which also ships an MCP server, [docs](https://ui.shadcn.com/docs/mcp)) are the UI layer of the PHANTOMS+ web variant, with accounts and search. [Recommended tooling](recommended-tooling.md) keeps them as recommendations for an app built on core.
**Reason:** Core is the smallest stack that runs, and its first build must be readable without learning a styling system. A team that wants a UI kit takes the variant built for it, rather than one that every learner of core has to carry.
**Tradeoff:** A learner who wants a styled product starts from PHANTOMS+ or adds the layer by hand. The variants can drift; the shared policy that limits drift is the subject of issue #11.
**Revisit when:** core gains real screens beyond the sample page, or issue #11 changes how the variants relate.

## 018 — postgres.js 4 is the PostgreSQL driver

**Date:** 2026-11-22 (review date)
**Decision:** Keep postgres.js on the 4.x line. The dependency refresh of issue #3 took it from 3.4.9 to 4.0.0; `latest` is now 4.1.1, a minor bump for the refresh ([npm](https://www.npmjs.com/package/postgres)).
**Reason:** It is the driver Drizzle documents for PostgreSQL and runs under Bun. The major was taken only behind the `database-integration` CI job, which runs the real migrations and repository against a PostgreSQL service on every merge request.
**Tradeoff:** Bun's built-in SQL client would remove a dependency, but the Drizzle adapter for it is a separate path, and moving to it would change the database layer that learners read.
**Revisit when:** a postgres.js 5 major is released, Drizzle 1.0 changes its driver guidance, or Bun's SQL client becomes the documented Drizzle default.

## 019 — OpenTelemetry moves to the 3.x line at the next dependency refresh

**Date:** 2026-11-22 (review date)
**Decision:** At the next dependency refresh, move the trace packages to the OpenTelemetry JS 3.x line (`@opentelemetry/sdk-trace` 3.1.1, published 2026-11-09; OTLP exporter 0.301.2; API 1.10.0) and `@hono/otel` to 1.3.0, all at releases at least two weeks old on that day. This updates decision 012, which stayed on 2.x only because 3.0 (2026-10-20) was under two weeks old.
**Evidence:** The npm `latest` tags point to the 3.x line, while 2.x is kept under `latest-2` (2.12.1, exporter 0.223.2). `@hono/otel` 1.3.0 depends on `@opentelemetry/api ^1.9.0` and pins no SDK version, so it does not block the move.
**Reason:** The two-week rule was the only reason to wait. Staying on a line that upstream now maintains under a side tag teaches the wrong default.
**Tradeoff:** A major move can change exporter and resource APIs. It is taken only when the existing telemetry tests (`apps/api/test/telemetry.test.ts`) pass under the pinned Bun release; if they fail, the refresh records why and stays on `latest-2`.
**Revisit when:** the refresh lands (then mark this done in `version-policy.md`), or the 3.x line drops a feature the API uses.

## 020 — Renovate config is self-contained; it extends only public presets

**Date:** 2026-11-28
**Decision:** `renovate.json` extends only public Renovate presets (`config:recommended`, `:dependencyDashboard`, `:semanticCommits`) and carries its own update policy: minor, patch, digest and pin updates are grouped into one weekly MR and automerged by Renovate on a green pipeline; majors and 0.x minors are reviewed; security fixes are immediate; lock files are refreshed weekly; and every release waits two weeks (`docs/version-policy.md`). These rules mirror the organisation's internal shared preset. That preset's private registry aliases and its infrastructure-only rules are left out, because this app uses neither.
**Reason:** Decision 005 mirrors this repository publicly. A preset reference by internal group path fails `bun run check:public` and cannot be resolved by anyone using the mirror. A self-contained config works the same on both sides.
**Tradeoff:** A later change to the shared preset does not reach this repository automatically; it has to be copied by MR.
**Revisit when:** the shared preset is published at a public path, or its automerge, grouping or major-update rules change.

## No-change verdicts from the 2026-11-22 review

| Choice | Verdict | Evidence (2026-11-22) | Revisit when |
| --- | --- | --- | --- |
| Bun (001) | Keep 1.4.4 | 1.4.5 was released on 2026-11-19, inside the two-week window ([releases](https://github.com/oven-sh/bun/releases)). | 1.4.5 is two weeks old; take it in the refresh. |
| Turborepo (006) | Keep | `latest` 2.11.13, a patch. | As in 006. |
| TypeScript | Keep 7.0.2 | Still `latest`. | A newer 7.x release. |
| Biome | Keep 2.6.x | `latest` 2.6.8, a patch. | A Biome major. |
| Hono | Keep | `latest` 4.13.20; 5.0 is still `5.0.0-rc.1` under `next`. | Hono 5 is `latest`. |
| Next.js and React (004) | Keep, static export | Next.js `latest` 16.4.6, a patch; React 19.3.1 is current. | Next.js 17, or a need for server-only features. |
| Zod (008) | Keep | 4.6.7 is still `latest`. | As in 008. |
| Drizzle (007) | Keep 0.45.x | `latest` is still 0.45.4; 1.0 is at `1.0.0-rc.6`; Drizzle Kit 0.31.11 is current. | As in 007. |
| AI SDK and adapter (002, 011) | Keep | `ai` 7.0.179, `@ai-sdk/openai-compatible` 3.0.94, `@ai-sdk/mcp` 2.0.102: patches within major 7. The adapter stays provider-neutral. | As in 011. |
| MCP TypeScript SDK | Keep | `latest` 1.32.2; the pin is 1.32.1. | A 2.x major or a new MCP specification revision. |
| Playwright (012) | Keep | `latest` 1.65.1; the library and the CI image tag move together. | As in 012. |
| Milvus (013, 014) | Keep optional, pinned by digest | v3.0.6 (2026-11-11) is the latest release. v3.0.5 is now older than two weeks. Bump `compose.yaml` and `ci/milvus/Dockerfile` together. | The refresh, or a Milvus security fix. |
| SeaweedFS (013) | Keep optional | 4.54 (2026-11-16) is the latest; 4.52 and 4.53 are older than two weeks. | The refresh. |
| etcd (013) | Keep 3.5.x | v3.5.36 (2026-11-18) is still patched alongside 3.6 and 3.7. Check the Milvus deployment docs before moving to a newer minor. | Milvus documents a newer etcd line, or 3.5 reaches end of life. |
| pgvector (013) | Keep 0.8.x | 0.8.7 (2026-10-01) is now older than two weeks. | The refresh. |
| Redis or Valkey (009), Keycloak (010) | Not re-checked | Neither is installed by the starter; their entries stand. | As in 009 and 010. |
| PHANTOMS TUI (Go and Charm) | Not decided here | Its stack, repository and name are the scope of issues #11 and #12. | Those issues are unblocked. |

## Review of 2026-11-29

The third review of every letter and supporting tool, for issue #2. Versions are the `latest` dist-tag on the npm registry, the newest non-prerelease on each project's GitHub releases, the push date of the Docker Hub or Quay image tag, and the PostgreSQL versioning page and 18.7 release notes, all read on 2026-11-29. No "revisit when" trigger of an earlier entry had fired. Entry 021 records how the refresh that 015, 019 and the 2026-11-22 table point to is carried out; the table after it dates every letter.

## 021 — The dependency refresh runs through Renovate; a review lands only the image pins

**Date:** 2026-11-29 (review date)
**Decision:** npm pins, `bun.lock` and the OpenTelemetry 3 move of decision 019 change only through Renovate merge requests (decision 020) or another MR that runs `bun install` with the pinned Bun. The 2026-11-29 review took only the container image pins that were overdue and at least two weeks old: PostgreSQL 18.6 to 18.7, pgvector 0.8.6 to 0.8.7 (`-pg18` image), SeaweedFS 4.48 to 4.53 and etcd v3.5.34 to v3.5.35, in `compose.yaml`, `.gitlab-ci.yml` and the docs that quote them. Milvus stays at v3.0.3 by digest in this review.
**Evidence:** PostgreSQL 18.7 was released on 2026-11-12; its notes say no dump and restore is needed within 18, and its reindex, incremental-backup and C-extension notes concern kept data, while these databases are disposable fixtures and the only extension image, `pgvector/pgvector:0.8.7-pg18`, was pushed on 2026-11-12. SeaweedFS 4.53 was pushed on 2026-11-08 (4.54 on 2026-11-16 and 4.55 on 2026-11-23 are inside the window). etcd v3.5.35 is from 2026-10-22 (v3.5.36, 2026-11-18, is inside the window). Renovate has not yet opened a merge request or a dependency dashboard here: its live configuration merged on 2026-11-28, before its first Monday window.
**Reason:** `bun.lock` records resolved versions and integrity hashes that only `bun install` should write; a lockfile edited by hand cannot be reviewed and fails `--frozen-lockfile` on any mismatch. Renovate writes it on its own branch and the full pipeline checks it. Image tags carry no lockfile and each one is covered by a CI job that uses it (the `database-integration` job on every merge request; the pgvector, SeaweedFS and Milvus jobs on the default branch and on schedule), so taking them in the review costs one line each. Milvus is left out because a new tag needs a new digest in both `compose.yaml` and `ci/milvus/Dockerfile`, and its test runs only on the default branch (014), so it is safer alone.
**Tradeoff:** The OpenTelemetry major and the npm patches wait for Renovate's schedule instead of landing with the review. Renovate will open the major as a separate labelled MR; the gate from 019 (`apps/api/test/telemetry.test.ts` passes under the pinned Bun, or the MR records why it stays on `latest-2`) is its upgrade note.
**Revisit when:** the first Monday window passes with no Renovate dependency dashboard issue on this project (then an MR that runs `bun install` takes the refresh), or Renovate's merge requests stop passing `check:versions`.

## Verdicts from the 2026-11-29 review

| Letter or tool | Verdict | Evidence (2026-11-29) | Revisit when |
| --- | --- | --- | --- |
| **P** PostgreSQL (015) | Keep 18; take 18.7 | 19.0 was released 2026-11-19; 19.1 is not out. 18.7 (2026-11-12) is the current 18 minor, and the project recommends running the current minor. | As in 015. |
| **H** Hono | Keep | `latest` 4.13.23; 5.0 is still `5.0.0-rc.1` under `next`. `@hono/otel` `latest` is 1.4.1 and moves with 019. | Hono 5 is `latest`. |
| **A** AI SDK and adapter (002, 011) | Keep, provider-neutral | `ai` 7.0.184, `@ai-sdk/openai-compatible` 3.0.96, `@ai-sdk/mcp` 2.0.106: patches within major 7. The adapter has no vendor default. | As in 011. |
| **A** MCP TypeScript SDK and specification | Keep | SDK `latest` 1.32.2; specification revision 2026-07-28 is still the newest final release. | A 2.x SDK or a new specification revision. |
| **N** Next.js and React (004) | Keep, static export | Next.js `latest` 16.4.6, with 16.5.0 at `rc.0`; React 19.3.1. | Next.js 17, or a need for server-only features. |
| **T** Turborepo (006) | Keep | `latest` 2.11.13, a patch. | As in 006. |
| **T** TypeScript | Keep 7.0.2 | Still `latest`; 7.1.0 is at beta. | A newer 7.x release. |
| **O** OpenClaw (016) | Keep optional; reference pin unchanged | v2026.11.12 was released 2026-11-29; v2026.12.1-beta.1 is a pre-release. A pin bump is an advisory review (016). | As in 016. |
| **M** Milvus (013, 014) | Keep optional, v3.0.3 by digest | v3.0.6 (2026-11-11) is the latest release; client/v3.0.1 (2026-11-23) is the SDK. Bump alone, per 021. | Its own MR, or a Milvus security fix. |
| **S** SeaweedFS (013) | Keep optional; take 4.53 | 4.55 (2026-11-23) is the latest; 4.53 is the newest outside the two-week window. | The next refresh. |
| etcd (013) | Keep 3.5.x; take v3.5.35 | 3.5, 3.6 and 3.7 were all patched on 2026-11-18 and 2026-11-19. | Milvus documents a newer etcd line, or 3.5 reaches end of life. |
| pgvector (013) | Keep 0.8.x; take 0.8.7 | `0.8.7-pg18` image pushed 2026-11-12. | The next refresh, or PostgreSQL 19 (015). |
| Bun (001) | Keep 1.4.4 | 1.4.5 (2026-11-19) is two weeks old on 2026-12-03; Renovate's Bun group carries it. | As in 001. |
| Biome | Keep 2.6.x | `latest` 2.6.9, a patch. | A Biome major. |
| Zod (008) | Keep | 4.6.7 is still `latest`. | As in 008. |
| Drizzle ORM and Kit (007) | Keep 0.45.x | `latest` 0.45.4; 1.0 is at `1.0.0-rc.6`; Kit 0.31.11. | As in 007. |
| postgres.js (018) | Keep 4.x | `latest` 4.1.1, a minor. | As in 018. |
| OpenTelemetry JS (019) | Move to 3.x through Renovate (021) | `@opentelemetry/sdk-trace` 3.1.1 (2026-11-09) is now past two weeks; exporter 0.301.2; API 1.10.0; 2.x is `latest-2` (2.12.1). | As in 019. |
| Playwright (012) | Keep | `latest` 1.65.1; Renovate moves the library and the CI image tag together. | As in 012. |
| Redis or Valkey (009) | Keep both named, optional | Redis 8.12.0 (2026-11-22); Valkey 9.2.1 (2026-11-26). Neither is installed by the starter. | As in 009. |
| Keycloak (010) | Keep as the OIDC example | 26.8.2 (2026-11-05). | As in 010. |
| Tailwind CSS and shadcn/ui (017) | Not re-checked | They belong to PHANTOMS+, not core. | As in 017. |
| PHANTOMS TUI (Go and Charm) | Not decided here | Its stack, repository and name are the scope of issues #11 and #12. | Those issues are unblocked. |

## 022 — The CI pgvector service keeps its data in /tmp so a non-root uid can start it

**Date:** 2026-12-03
**Decision:** The `pgvector-objects-integration` job sets `PGDATA=/tmp/pgvector/18/docker` on its pgvector service and runs the upstream `pgvector/pgvector` image unchanged. Compose keeps the image default, because there the container starts as root and owns its volume.
**Evidence:** The job's first run (pipeline 193032, issue #19) ended with "container \"pgvector\" terminated with non-zero status: 1" and no service log. The runner pool's pod security context starts every container as uid 1000 and gid 1000 (decision 014). Run as uid 1000, the 0.8.7-pg18 image prints "mkdir: cannot create directory '/var/lib/postgresql/18': Permission denied" and exits 1, because `/var/lib/postgresql` is `postgres:postgres` with mode 755; with `PGDATA` under `/tmp` the same uid initialises the cluster, accepts connections and loads `vector` 0.8.7.
**Options not taken:** a derived image as for Milvus (014) adds a build job for a permission the entrypoint already handles; a runner that lets the service run as uid 999 widens the shared pool's security context for one test.
**Tradeoff:** On this runner pool `/tmp` is memory-backed, so the test database counts against the service's memory limit; it is tens of megabytes. The data is disposable.
**Revisit when:** the runner pool allows a per-service user, or the image's data directory becomes writable by any uid.

## 023 — OpenTelemetry 3.x lands through Renovate MR !24, with two deviations from 019

**Date:** 2026-12-04
**Decision:** The trace packages move to the OpenTelemetry JS 3.x line through !24, as 019 asks: `@opentelemetry/context-async-hooks`, `core`, `resources` and `sdk-trace` 3.1.1; `@opentelemetry/api` 1.10.0; `@opentelemetry/exporter-trace-otlp-http` 0.301.1. `@hono/otel` stays at 1.2.0. The lockfile is regenerated with the pinned Bun, so each OpenTelemetry package resolves once.
**Evidence:** The API uses only surfaces that survive v3: `apps/api/src/telemetry.ts` (`TracerProvider`, `OTLPTraceExporter`, `AsyncLocalStorageContextManager`, `W3CTraceContextPropagator`, `resourceFromAttributes`, `BatchSpanProcessor`, `SimpleSpanProcessor`), `middleware.ts` (`trace.getActiveSpan()`), `app.ts` (type import) and `apps/api/test/telemetry.test.ts` (`InMemorySpanExporter`). None of the removed APIs (`sdk-trace-node`, `shim-opentracing`, `AsyncHooksContextManager`, `forceFlushTimeoutMillis`) is used. The Renovate MR left the API at 1.9.1, which the 3.x peers reject, so the fix-forward commit pins 1.10.0. The gate of 019, the telemetry tests passing under the pinned Bun, is met by the train pipeline 196474 on head 4a1397a7 of !24 (the earlier note on !24 cited 196453, which tested the older sha 45b3538c). This entry is accepted only when that pipeline is green.
**Deviations from 019:** (1) 019 names exporter 0.301.2. !24 pins 0.301.1, which the MR's note says pins `sdk-trace` 3.1.1 exactly; 0.301.2 was not compared in this decision. (2) 019 moves `@hono/otel` to 1.3.0. !24 does not move it, and the note does not say why. Both stay open for the next refresh; 0.301.2 and `@hono/otel` 1.3.0 or later are to be checked then.
**Options not taken:** staying on `latest-2` (2.12.x), which 019 rejects, and a hand-made lockfile edit instead of a `bun install` run with the pinned Bun.
**Tradeoff:** The trace API now requires `@opentelemetry/api` 1.10.0 or later. Any future package that peers on `<1.10` will fail at install.
**Rollback:** A forward MR re-pins the six packages to the 2.12.x line (api 1.9.1, exporter 0.223.0) and regenerates `bun.lock`. Do not revert the !24 commits.
**Revisit when:** the next OpenTelemetry major, or the exporter or `@hono/otel` pins in the deviations are checked.

## Superseding a decision

An entry in this log is not edited to change its outcome. To reverse or replace one, add a new entry that names the one it supersedes, give its date, evidence and "revisit when" trigger, and mark the old entry with a one-line "Superseded by NNN" note. Coding agents must not reverse a decision without such an entry.
