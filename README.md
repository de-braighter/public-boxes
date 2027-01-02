# SpecYard Public Boxes

A Product Box holds the rules, the starter files and the checks for one decision in a software project.
People and coding agents read the same box. This folder is generated: change a box at its source, not here.

## Use a Box

1. Open the datasheet of a box in the table below. It states when to use the box and when not to.
2. Copy the starter files from its folder `files/` into your repository, as its folder `adoption/` describes.
3. Give your coding agent the section `Mandatory Agent Rules` of the datasheet.

The packages in [catalog.yaml](./yard/catalog.yaml) name boxes that belong together.

A workbench of SpecYard can name this folder as a source instead, and then checks the rules by itself:

```yaml
workbench:
  yard:
    sources:
      - id: public
        type: path
        location: ../public-boxes/yard
```

The tool `specyard` is not part of this folder. Its source is https://github.com/de-braighter/specyard.

## Boxes

| Box | Summary |
| :--- | :--- |
| [arch-angular-feature-application](./yard/software-engineering/frontend-architecture/angular-feature-application/datasheet.md) | An Angular application of feature folders: each feature shows its index.ts, hides the rest, loads by its route, and a script checks it on every build. |
| [arch-declarative-hexagon-weave](./yard/software-engineering/application-architecture/declarative-hexagon-weave/datasheet.md) | Contract-and-weave hexagonal architecture assembling OpenAPI, AsyncAPI, and declarative rules into self-describing elementary and composite hexagons with deviation-only hooks and isolated per-part stores. |
| [arch-modular-spring-service](./yard/software-engineering/application-architecture/modular-spring-service/datasheet.md) | One deployable Spring Boot service of business modules: each module shows a small public part, hides the rest, and Spring Modulith checks it on every build. |
| [arch-ports-and-adapters](./yard/software-engineering/application-architecture/ports-and-adapters/datasheet.md) | Polyglot three-zone Hexagonal Architecture (domain, port, adapter) enforcing single-operation ISP ports, Left-Domain/Right-Infra mappers, Optional-to-Entity read bridges, and edge-only protocol error translation. |
| [arch-shared-core-adapters](./yard/software-engineering/application-architecture/shared-core-adapters/datasheet.md) | Shared pure TypeScript domain core exposed through thin CLI and MCP stdio transport adapters without duplicated business logic. |
| [concept-affected-parts-pipeline](./yard/software-engineering/delivery-governance/affected-parts-pipeline/datasheet.md) | One GitHub Actions workflow for a repository with backend and frontend: it builds only the affected parts and ends in one check that main requires. |
| [concept-agent-security-boundaries](./yard/ai-engineering/agent-security/agent-security-boundaries/datasheet.md) | Enforces untrusted-data prompt boundaries, read-only MCP advisors, mandatory --dry-run preflights on mutating skills, shell-free MCP configs, and CI token hygiene. |
| [concept-ai-first-markdown](./yard/ai-engineering/context-authoring/ai-first-markdown/datasheet.md) | Token-efficient AI-first Markdown standard enforcing YAML frontmatter, RFC 2119 controlled English, <=300-line caps, TOC thresholds, and Mermaid-first diagrams. |
| [concept-angular-test-levels](./yard/software-engineering/automated-testing/angular-test-levels/datasheet.md) | Page tests with Vitest, a few journeys in a real browser against the real backend, an accessibility scan, and a check that keeps the tests honest. |
| [concept-architectural-fitness-functions](./yard/software-engineering/automated-testing/architectural-fitness-functions/datasheet.md) | Executable architectural fitness functions enforcing inward-only core and three-zone hexagonal boundaries, module line-count budgets, zero artifact drift, and dogfooding. |
| [concept-archunit-boundary-tests](./yard/software-engineering/automated-testing/archunit-boundary-tests/datasheet.md) | ArchUnit tests on JUnit 5 that keep the three zones of a Java hexagon (domain, port, adapter) apart on every build. |
| [concept-catalog-change-delivery](./yard/platform-engineering/specyard-catalog/catalog-change-delivery/datasheet.md) | What belongs into one pull request of SpecYard, which files are generated, which checks run, and what a merge to main starts by itself. |
| [concept-change-specification](./yard/ai-engineering/sdlc-workflows/change-specification/datasheet.md) | One short Markdown file per change states the goal and numbered acceptance criteria, a person approves it, and a check finds the test of each criterion. |
| [concept-closed-world-special-orders](./yard/software-engineering/delivery-governance/closed-world-special-orders/datasheet.md) | Governed self-service workflow and companion skill for submitting status: draft special-order Product Box proposals when closed-world catalog gaps arise. |
| [concept-confluence-document-mirror](./yard/software-engineering/delivery-governance/confluence-document-mirror/datasheet.md) | Markdown in GitHub is the only source of the documentation: a workflow mirrors it to Confluence Cloud, and names each page that someone changed there. |
| [concept-container-health-and-graceful-shutdown](./yard/operations-engineering/observability-operations/container-health-and-graceful-shutdown/datasheet.md) | Production container lifecycle standard separating /healthz liveness from /readyz readiness, draining in-flight work on SIGTERM, and running non-root. |
| [concept-contract-code-generation](./yard/software-engineering/api-design/contract-code-generation/datasheet.md) | One OpenAPI file generates the Spring interfaces and the Angular types with runtime checks, so a changed contract breaks the build and not the customer. |
| [concept-declarative-application-pages](./yard/software-engineering/frontend-architecture/declarative-application-pages/datasheet.md) | Pages of a Declarative Hexagon application that follow from openapi.yaml and weave.yaml, with only the differences in ui.yaml: names, lists, sections, words for values, number format, badges, a start page, and a look. |
| [concept-declarative-guard-clauses](./yard/software-engineering/typescript-coding/declarative-guard-clauses/datasheet.md) | Declarative TypeScript guard-clause standard authorizing @de-braighter/sdk (throwWhen and throwUnless) to eliminate repetitive if-throw boilerplate while preserving lazy error construction and asserts condition narrowing. |
| [concept-declarative-interface-components](./yard/software-engineering/application-architecture/declarative-interface-components/datasheet.md) | Polyglot declarative interface-component (icomponent) pattern turning annotated or descriptor-bound port contracts into startup-validated O(1) handler proxies to eliminate pass-through service and adapter boilerplate. |
| [concept-design-notes-workflow](./yard/ai-engineering/sdlc-workflows/design-notes-workflow/datasheet.md) | Replaces multi-PR specification bureaucracy with a lightweight DN-0001 trigger gate, numbered Design Notes index, markdown-only designer rubric, and single-PR delivery. |
| [concept-disposable-container-e2e-harness](./yard/software-engineering/automated-testing/disposable-container-e2e-harness/datasheet.md) | Runs parallel black-box end-to-end lifecycle scenarios inside disposable non-root Linux Docker containers (docker run --rm) with zero host residue. |
| [concept-domain-brain-authority](./yard/ai-engineering/sdlc-workflows/domain-brain-authority/datasheet.md) | Enforces a cited Domain Brain authority (context/overview.md, glossary.md, domains/*/dependencies.md) so agents ground every domain fact and report gaps rather than guessing from system names. |
| [concept-expand-contract-migrations](./yard/software-engineering/data-persistence/expand-contract-migrations/datasheet.md) | Zero-downtime forward-only SQL migration discipline enforcing expand-and-contract rollouts, lock timeouts, non-blocking index creation, and bounded transactions. |
| [concept-flyway-safe-migrations](./yard/software-engineering/data-persistence/flyway-safe-migrations/datasheet.md) | Flyway migrations for PostgreSQL that are checked before the merge: none is changed afterwards, none blocks a table, and none waits behind a lock. |
| [concept-github-squash-delivery](./yard/software-engineering/delivery-governance/github-squash-delivery/datasheet.md) | Enforces single-PR squash delivery (with optional strict phase isolation), SHA-pinned GitHub Actions CI, clean squash PR bodies, AI provenance trailers, and PR/merge skills. |
| [concept-gitops-yard-crm](./yard/software-engineering/delivery-governance/gitops-yard-crm/datasheet.md) | Governs two-zone GitOps Yard CRM repositories (customers/ assortments & receipts + CODEOWNERS-locked approvals/) backed by the specyard-crm-onboard skill. |
| [concept-incident-follow-up](./yard/operations-engineering/observability-operations/incident-follow-up/datasheet.md) | Turns an incident into an issue, a test and an entry in the runbook, and refuses to close it before all three exist. Includes two alerts for Grafana. |
| [concept-istqb-test-concept](./yard/quality-engineering/test-management/istqb-test-concept/datasheet.md) | Produces a concrete English ISTQB / ISO-29119-3 Test Concept mapping project briefs and blueprints to test items, risk priorities, techniques, and traceability. |
| [concept-istqb-test-manual](./yard/quality-engineering/test-management/istqb-test-manual/datasheet.md) | Produces an operational English ISTQB Test Manual covering environment setup, suite execution commands, exploratory charters, defect triage, and sign-off. |
| [concept-istqb-test-strategy](./yard/quality-engineering/test-management/istqb-test-strategy/datasheet.md) | Establishes a project-tailored English ISTQB Test Strategy defining product risk classes, test levels, entry/exit criteria, and defect severity via skill. |
| [concept-jira-issue-link](./yard/software-engineering/delivery-governance/jira-issue-link/datasheet.md) | Jira Cloud tracks the issues and GitHub holds everything else: every pull request names its issue, GitHub moves the status, and agents read issues. |
| [concept-mdast-markdown-inspection](./yard/software-engineering/schema-validation/mdast-markdown-inspection/datasheet.md) | Deterministic CommonMark and GFM Markdown AST parsing using unified, remark-parse, and remark-gfm for structural, link, image, and Mermaid linting. |
| [concept-modular-ui-state-boundaries](./yard/software-engineering/frontend-architecture/modular-ui-state-boundaries/datasheet.md) | Unidirectional frontend feature boundary separating pure view-model state transitions from async API transport adapters and DOM presentation components. |
| [concept-native-node-typescript-cli](./yard/software-engineering/cli-tooling/native-node-typescript-cli/datasheet.md) | Zero-build Node >= 22.18 TypeScript CLI pattern using rewriteRelativeImportExtensions, pinned .node-version, thin argv adapters, and UTF-8 file-safe cross-shell payload I/O. |
| [concept-node-native-testing](./yard/software-engineering/automated-testing/node-native-testing/datasheet.md) | Zero-framework TypeScript verification using Node.js native type stripping, node:test, node:assert/strict, and child-process MCP stdio roundtrips. |
| [concept-node-postgres-operational-store](./yard/software-engineering/data-persistence/node-postgres-operational-store/datasheet.md) | Node.js PostgreSQL operational store using node-postgres over a peer-authenticated Unix socket, password-free connection URLs, versioned SQL migrations, and ports with file-adapter defaults. |
| [concept-offsite-object-storage-backups](./yard/software-engineering/data-persistence/offsite-object-storage-backups/datasheet.md) | Nightly off-site PostgreSQL backups to OpenStack Swift object storage with a read-only dump role, a write-scoped application credential, server-side expiry, and SHA-256 read-back verification. |
| [concept-oidc-browser-sign-in](./yard/software-engineering/api-design/oidc-browser-sign-in/datasheet.md) | Sign-in with OpenID Connect for a Spring Boot backend and its Angular page: the backend holds the tokens, the browser holds only a session cookie. |
| [concept-openapi-contract-first](./yard/software-engineering/api-design/openapi-contract-first/datasheet.md) | Contract-first OpenAPI 3.1 HTTP API standard enforcing RFC 9457 Problem Details errors, cursor pagination, and Idempotency-Key mutation safety. |
| [concept-opentelemetry-structured-telemetry](./yard/operations-engineering/observability-operations/opentelemetry-structured-telemetry/datasheet.md) | Structured JSON logging correlated with W3C TraceContext (trace_id, span_id) and bounded-cardinality OpenTelemetry RED service metrics. |
| [concept-pii-redaction-and-retention](./yard/software-engineering/data-persistence/pii-redaction-and-retention/datasheet.md) | Privacy-by-design PII field classification, deterministic log/telemetry scrubbing, encryption boundaries, and GDPR TTL retention enforcement. |
| [concept-portable-agent-skills](./yard/ai-engineering/agent-skills/portable-agent-skills/datasheet.md) | Defines dual-audience skill documentation (SKILL.md + README.md), thin-prose fat-script portability, zero-bloat compilation, and four-tier verification. |
| [concept-product-box-authoring](./yard/platform-engineering/specyard-catalog/product-box-authoring/datasheet.md) | How a Product Box of the central yard is cut, marked private or public, versioned and proven, with a check that refuses changed content under an old version. |
| [concept-product-brochure-and-showroom](./yard/ai-engineering/context-authoring/product-brochure-and-showroom/datasheet.md) | Dual-audience Product Box brochure standard (brochure.md), flagship executive pitch contract, zero-placeholder CI checks, and static or dynamic HTTP showroom rendering. |
| [concept-readable-code-and-naming](./yard/software-engineering/code-readability/readable-code-and-naming/datasheet.md) | Enforces intention-revealing naming grammar, Command-Query verbs, zero cryptic shorthand or noise affixes, <=3 positional parameters, and <=3 nesting depth. |
| [concept-release-environments](./yard/software-engineering/delivery-governance/release-environments/datasheet.md) | One image with backend and page that goes through test to production after a yes, returns by itself when it is not healthy, and can be set back by hand. |
| [concept-requirement-test-evidence](./yard/quality-engineering/test-management/requirement-test-evidence/datasheet.md) | Writes one table per release that leads from each issue and its acceptance criteria to the tests that name them and to the results of that run. |
| [concept-safe-execution-and-boundaries](./yard/software-engineering/security-boundaries/safe-execution-and-boundaries/datasheet.md) | Enforces shell-free child-process execution, bans eval/new Function and TLS bypasses, enforces root path containment, and verifies HTTPS lockfile URLs. |
| [concept-spring-operations-view](./yard/operations-engineering/observability-operations/spring-operations-view/datasheet.md) | Health on a port of its own, measurements and traces over OpenTelemetry, and one Grafana overview for Spring Boot that a test keeps true to the service. |
| [concept-spring-test-levels](./yard/software-engineering/automated-testing/spring-test-levels/datasheet.md) | Three levels of tests for Spring Boot: rules in plain JUnit, modules against a real PostgreSQL in a container, and rules that keep the tests honest. |
| [concept-stdio-mcp-server](./yard/ai-engineering/mcp-servers/stdio-mcp-server/datasheet.md) | Thin read-only stdio MCP server pattern authorizing @modelcontextprotocol/sdk, enforcing stdout JSON-RPC purity, progressive tool cascades, and plugin cwd mounting. |
| [concept-streamable-http-mcp-server](./yard/ai-engineering/mcp-servers/streamable-http-mcp-server/datasheet.md) | Stateless central MCP server over Node HTTP and StreamableHTTPServerTransport with Bearer-protected /mcp advisor tools, live /showroom HTML views, /healthz, and funnel observers. |
| [concept-strict-modular-typescript](./yard/software-engineering/typescript-coding/strict-modular-typescript/datasheet.md) | Reusable TypeScript coding standard enforcing strict boundary typing, pure core functions, 250-line file limits, structured errors, and explicit ESM imports. |
| [concept-supply-chain-checks](./yard/software-engineering/security-boundaries/supply-chain-checks/datasheet.md) | Weekly updates, a daily comparison of all libraries with known weaknesses, and code scanning for a repository with a Maven backend and an npm frontend. |
| [concept-ubiquitous-language-glossary](./yard/ai-engineering/context-authoring/ubiquitous-language-glossary/datasheet.md) | Domain-Driven Ubiquitous Language glossary pattern enforcing one canonical term per domain concept and blocking forbidden synonyms across Markdown and source code. |
| [concept-verifier-wave](./yard/ai-engineering/sdlc-workflows/verifier-wave/datasheet.md) | Dispatches four parallel read-only verifier subagents (build-test, reviewer, architecture, quality) against a branch diff and aggregates a PASS or BLOCK merge-gate verdict. |
| [concept-version-upgrades](./yard/software-engineering/delivery-governance/version-upgrades/datasheet.md) | One command per step to the next version of Spring Boot or Angular, which also changes the code, and a weekly look at how long support still lasts. |
| [concept-wcag-accessible-design-system](./yard/software-engineering/frontend-architecture/wcag-accessible-design-system/datasheet.md) | WCAG 2.2 AA accessibility contract and semantic CSS custom-property design token standard enforcing native HTML landmarks, keyboard focus, and contrast. |
| [concept-webhook-signature-and-replay-defense](./yard/software-engineering/api-design/webhook-signature-and-replay-defense/datasheet.md) | Cryptographic HTTP webhook verification and emission standard enforcing raw-body HMAC-SHA256 digests, constant-time comparison, 300s replay windows, dual-secret rotation, and idempotent event deduplication. |
| [concept-zero-trust-api-auth](./yard/software-engineering/api-design/zero-trust-api-auth/datasheet.md) | Deny-by-default API authentication and object-level authorization standard preventing JWT confusion, privilege escalation, and BOLA data leaks. |
| [concept-zod-frontmatter-validation](./yard/software-engineering/schema-validation/zod-frontmatter-validation/datasheet.md) | Parse-at-the-boundary validation for YAML manifests and Markdown frontmatter using strict Zod schemas with semantic descriptions and JSON Schema export. |

## Report a Fault

Open an issue in this repository. A change made here directly is lost, since the next export replaces the files.

## Licence

The text of the licence is in [LICENSE](./LICENSE).
