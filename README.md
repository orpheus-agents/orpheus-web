<p align="center">
  <a href="https://orpheus-agents.github.io/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/orpheus-logo.svg">
      <img src=".github/orpheus-logo-light.svg" alt="Orpheus" width="240">
    </picture>
  </a>
</p>

# Orpheus Web

Dashboard for [Orpheus](https://github.com/orpheus-agents/orpheus).
Vue 3, TypeScript, Vite and Tailwind CSS 4 through `@tailwindcss/vite`.

- **Analytics:** active sessions, runs, token totals with cached input and reasoning breakdown, runtime, activity charts for periods up to a year and rankings by namespace.
- **Sessions:** current and past sessions, namespace, profile and model filters, cursor pagination, run details, messages, tool calls, context compactions, hooks and sandbox state. Session details show whether only one run is allowed or the session can continue. Sandbox cleanup state and errors remain separate from the run result.
- **Settings:** [LLM accounts, provider limits and model profiles](docs/llm-catalog.md), [sandbox templates](docs/templates.md) and [services](docs/services.md).

Profile and template names show current descriptions on hover or keyboard focus.
Catalog failures do not block session data; stored names remain visible when an
entry is removed.

Session and run cards show the service codes selected at each level.
Codes with a recorded service ID link to that service. Run details
show the ENV names passed to the harness and to each hook with a confirmed start.
Runs are tabs next to the run panel; the panel switches between the run’s
**Conversation** and **Broker** requests, both updating live.
Open **Broker** to inspect a run’s HTTP calls, filter by service or
errors, and copy request IDs for log lookup. The list starts with the first 50 requests.
Select **Show more** below the list to load the next page. Once you reach the
last page, new requests appear automatically at the bottom. Hover over a truncated path
or expand the row to read the full recorded target. Direct calls do not appear here.

English/Russian, light/dark themes.

Requires Safari 16.4+, Chrome 111+ or Firefox 128+ (Tailwind CSS 4 browser baseline).
Theme tokens and reusable styles live in `src/styles/main.css`; class detection
is limited to `index.html` and `src/`. The build no longer depends on the
Tailwind 3 `braces` chain affected by GHSA-vfj7-8cjw-p6xm; the dependency audit
continues to include development tools without exceptions.

Brand assets, the palette and the interface guide are in [`branding/`](branding/README.md);
the interface follows [`branding/interface.md`](branding/interface.md); the brand fonts
are served from `branding/fonts/` and JetBrains Mono for code blocks from npm.

## Development

Use the Node version in `.node-version` and Docker Compose v2 for integration tests.
`make check` also requires hadolint 2.14.0 and Trivy 0.70.0, as installed in CI.

```sh
npm ci
npm run stack:start
# Open http://127.0.0.1:18085
```

For Vite with hot reload, use its exact browser origin for writes:

```sh
ORPHEUS_PUBLIC_URL=http://127.0.0.1:5173 npm run stack:start
ORPHEUS_UPSTREAM=http://127.0.0.1:18085 npm run dev -- --port 5173
```

Open the configured origin (`127.0.0.1` and `localhost` are different origins).
Vite forwards `/api/`, `/auth/` and `/saml/` to the upstream; no API address or
credentials are embedded in the client build.

The example stack builds the **exact core commit** from `api/upstream.lock.json`,
runs migrations, seeds a template record and starts an anonymous core with a
disposable Postgres database. A local AgentBox fixture exposes `codex` and
`team/codex` with `default` and `v1` tags so catalog writes work without external
credentials. There is no worker or external provider call. Initially there are no
sessions, and the example account has no limit observation. All fixture keys and
passwords are public test values, not deployment credentials.

```sh
npm run stack:stop
```

Stopping this stack discards its database. For faster local builds, pass
`ORPHEUS_CORE_PATH=../orpheus` to stack commands; that clone must contain the
pinned commit. Its Git tree is exported to a temporary build context; working-tree
edits are not included. The default needs no neighboring
repository. Dev and integration stacks use the same loopback ports by default. To
run them together, set `ORPHEUS_WEB_HTTP_PORT`, `ORPHEUS_WEB_HTTPS_PORT` and
`ORPHEUS_WEB_IDP_PORT` to free ports for the second stack.

With an existing core, run only `npm run dev`, setting `ORPHEUS_UPSTREAM` to its URL.
For local HTTP development, configure that core with `ORPHEUS_BROWSER_AUTH=anonymous`
and `ORPHEUS_PUBLIC_URL` matching the browser origin.
To test SAML, use the HTTPS integration stack below.

For an interactive local SAML preview, run `npm run stack:start:saml` and open
<https://localhost:18443>. The disposable Keycloak login is `operator` /
`fixture-password`; its local HTTPS certificate is self-signed. This command
reuses the development database if it is already running. `npm run stack:stop`
stops the preview as well.

## OpenAPI and generated types

The source of truth is `api/openapi.yaml` in the **core repository**. This repository
stores a snapshot, its origin in `api/upstream.lock.json`, and the generated
`src/api/generated.ts`. All three are reviewed together. Do not edit the copied
specification or generated code by hand.

Update deliberately from a tag or commit:

```sh
make api-update REF=<core-tag-or-commit>
```

Or read a committed revision from a local clone, without downloading it:

```sh
make api-update REF=main FROM=../orpheus
```

`main` is resolved once to a full commit SHA. The command reads Git objects, so
uncommitted edits in the core checkout are not copied. Commit the core contract
first. For normal work, prefer an explicit tag/SHA; builds never follow `main`.

| Command | Purpose | Network |
| --- | --- | --- |
| `make api-update REF=… [FROM=…]` | Copy an explicit revision, pin its SHA/checksum, regenerate types and enums | Only without `FROM` |
| `make generate` | Regenerate from the checked-in snapshot | No |
| `make generate-check` | Check checksum and exact generated output; write nothing | No |
| `make api-verify` | Compare the snapshot with the pinned upstream GitHub commit | Yes |

The typed HTTP client derives paths, parameters, write bodies and responses from OpenAPI.
Enums are generated at runtime; DTOs are not redeclared in UI code. Aggregate
counters and event sequences remain decimal strings; formatting/comparison uses
`BigInt`, without conversion to a potentially lossy `Number`.

The currently supported core revision is in [the lock](api/upstream.lock.json).
Older release tags may lack the browser-auth, analytics or limits contracts. There
is no promise of compatibility with an arbitrary core image: update the pinned
contract, code and tests, then deploy the tested core/UI pair together.

## Architecture

The Broker tab keeps polling after the run finishes. In-flight HTTP calls
can still complete, and concurrent history writes can commit out of ID order.
Web loads manual pages in ascending ID order. Each refresh rechecks loaded pages
for missing IDs and keeps the current page boundary until the last page.
After the last page, refreshes read from the highest ID down and reverse
the result for display. This bounds each scan even as new requests arrive.
Select a known service or enter a service UUID to search beyond the pages already loaded.
The feed loads when the tab is first opened. While hidden, it keeps its pages and stops polling.
Before hiding a block or switching tabs, Web measures the rendered rows so offscreen
blocks retain their height even when service names wrap.

```text
src/api/          generated types, typed HTTP client, streaming SSE transport
src/composables/  authentication, requests, polling and page state
src/events/       bounded session history and event application
src/render/       lazy Markdown/highlight.js rendering with DOMPurify
src/components/   shared and domain components
src/views/        analytics, sessions/details, settings, not-found page
src/router/       navigation tree with section menus, deep links, remembered filters and page titles
src/format/       locale-aware numbers, dates and durations
src/i18n/         English/Russian translations and completeness tests
```

Polling runs every 5 seconds on visible analytics/session pages and every 30 seconds
on account limits and catalogs. Requests run serially, back off after failures and abort on filter/route
changes, hidden tabs or unmount. A failed refresh retains the previous data and
shows a reconnecting indicator. The first failed load offers a retry.
Changing filters, pages or the selected run keeps the previous result on screen, dimmed,
until the next one arrives; if that request fails, the error replaces the kept result.
Navigation within a screen keeps the scroll position; only a new screen starts at the top.
The last successful update age remains visible during reconnects. Relative timestamps
share one visibility-aware clock across the page.

Archive presets (`24h`, `7d`, `30d`) roll forward on each first-page request; their
URLs store the period, while custom ranges store absolute `from`/`to` instants; the
date inputs show and read them in the time zone chosen in the header.
Cursor pages also carry an `at` anchor for the window that issued the cursor,
so pagination and reloading a cursor URL preserve the exact API filters.
Returning to the first page resumes the rolling window.

Current and past lists use `exclude` to skip agent instructions, hook settings and final messages on every page and refresh.
Opening a session fetches the complete record.

Session details show the latest run by default; the run tabs open any previous
run by a stable URL. The open view is part of the URL (`?tab=broker`), so it survives
reloads and switching runs. The selected tab uses the same run snapshot as the
details. During a run switch, the previous content stays in place but its controls
and broker polling are suspended until the new run loads.

History starts with a snapshot and continues with SSE after
its `event_cursor`. Each update replaces the row with the same object ID. Web sorts
messages, tools and compactions by the server’s opaque `sort_key` in the
snapshot and in SSE. New items appear immediately. An update to an unloaded
snapshot item appears as soon as its new key enters the loaded range. Later
snapshot pages preserve the updated version. Reconnects preserve the exact cursor. Invalid cursors trigger a new snapshot.
Successful stream connections reset reconnect backoff. Stream failures only affect
the connection indicator; snapshot/page failures retain their own retry state.
Selecting a run preserves the session and the current page of its run list.

History renders at most 200 items. A separate overlay of at most 400 updates
protects not-yet-loaded snapshot pages; exceeding it renews the snapshot. While
paging, Web remembers the IDs of consumed rows so updates to evicted rows can
be handled immediately. It releases those IDs after the last page. Evicted
items are explicitly noted, and refresh returns to the beginning of the run.
Messages that start with YAML front matter show it as a separate block above the
body. Tool calls show their input at once, a shell command as a prompt line; the
output and its exit code expand on demand. Large message bodies render only when
expanded. A localized “Context compacted” row shows when Orpheus first recorded
the compaction. When its native position is unknown, the row follows the
positioned items in that run and can appear after the final answer.
No raw Codex payload parsing is performed in the browser.

Markdown is sanitized and raw HTML is disabled. Images in transcripts become links
instead of making background requests to third-party hosts.

## Static deployment and SSO

```sh
docker build -f .docker/app/prod/Dockerfile -t orpheus-web:local .
docker run --rm -p 8085:8080 \
  -e ORPHEUS_UPSTREAM=http://orpheus:8000 \
  --network your-orpheus-network orpheus-web:local
```

`ORPHEUS_UPSTREAM` is an origin without a path suffix. nginx supplies the static
files and proxies API, auth and SSE on the **same browser origin**. The public TLS
ingress must preserve the browser Host, Origin, Cookie and Set-Cookie headers,
disable buffering for SSE, and allow long-lived streams. No BFF, auth proxy or
shared Bearer injection is used.

Configure browser access **in the core**, not in this image:

| Core mode | UI behavior |
| --- | --- |
| `anonymous` | Anyone with access can edit settings, including services. Use only in an isolated trusted environment |
| `saml` | Sign in at `/auth/login` and return to the original local path. All signed-in users can edit services |
| `api_only` | Explain that browser access has not been configured |

Browser writes require `ORPHEUS_PUBLIC_URL` to match the exact **UI origin** in
both anonymous and SAML modes. For SAML it must be HTTPS, and the core
receives its SP certificate/key, IdP metadata and entity ID. Use the core's
[browser-auth documentation](https://github.com/orpheus-agents/orpheus/blob/main/docs/browser-auth.md)
for the IdP configuration. The browser holds an HttpOnly cookie; JavaScript neither
reads it nor stores auth tokens. A 401/403 unmounts the current page and stops its
requests. Logout revokes the local Orpheus session and waits for an explicit
sign-in; it does not log the user out of the organization-wide IdP session.

The SAML client must include an AuthnStatement. When importing a realm JSON,
set `saml.authnstatement=true` explicitly, as in `scripts/stack.mjs`. The core
requires this statement; without it the callback returns 401 `invalid_saml_response`.
See [Keycloak SAML capabilities](https://www.keycloak.org/docs/26.7.0/server_admin/#saml-clients).

nginx preserves API error responses, supports deep-link reloads, disables SSE
buffering, returns 404 for missing assets and caches hashed assets for a year.
`index.html` is served with `Cache-Control: no-store`. TLS is normally terminated
at the installation's ingress; the bundled TLS fragment is a local SAML fixture.

## Container layout and releases

`.docker/app/prod/` contains the production Dockerfile and nginx template;
`.docker/dev/` contains the disposable Compose stack and SAML fixtures. The runtime
runs as the unprivileged `nginx` user. `make docker-build` builds a local image.

CI runs checks on main and pull requests. After main passes, pushing a tag such as
`v0.1.0` publishes `retailcrm/orpheus-web:0.1.0` to Docker Hub without repeating checks
for `linux/amd64` and `linux/arm64`, following the adjacent Orpheus repositories.
Stable versions also update `latest`; prerelease versions do not.
Configure the `DOCKERHUB_USERNAME` repository variable and `DOCKERHUB_TOKEN` secret
with access to that image. Ordinary branch builds do not publish images.

## Checks

```sh
make check                         # generation, lint, tests, dead code, vulnerabilities, build
npx playwright install chromium
npm run e2e                        # browser fixtures, no backend required
npx playwright install webkit
WEBKIT=1 npm run e2e -- -g 'broker|late commit'  # WebKit scrolling and focus
npm run test:integration            # real pinned core + Postgres + nginx + Keycloak
```

The integration script builds both images, creates a session using a fixture
Bearer key, tests template CRUD and Origin/CSRF enforcement, deep links, history/SSE
and caching, then repeats with SAML login, secure cookies, logout and SSO re-entry
over HTTPS. Template registration uses the local AgentBox fixture. The suite uses
a disposable realm, a local self-signed certificate and an `operator` test user.
No production accounts, Agentbox sandboxes or provider live checks are involved.
It removes the test containers in `finally`; generated fixture credentials are
ignored under `.integration-auth/`. OpenSSL is needed for this local certificate.

`make check` includes:

- OpenAPI snapshot/checksum/generation checks and Redocly contract lint.
- ESLint, TypeScript and hadolint for the production Dockerfile.
- Script tests, Vitest, knip (unused files, exports and dependencies), and the production build.
- `npm audit --audit-level=moderate`, including development dependencies.
- Trivy filesystem scanning for HIGH/CRITICAL dependency vulnerabilities and infrastructure misconfiguration.

Vulnerability checks need network access to refresh advisory databases; `api:check`
and type generation remain offline. `make audit`, `make vuln`, `make deadcode` and
`make lint-docker` also run separately. The filesystem scan does not inspect OS
packages in the final nginx image.

CI additionally verifies snapshot provenance against GitHub and runs both browser
suites before a tagged image can be published. `@intlify/devtools-types` is an explicit development dependency because the
pinned vue-i18n declaration files import it; knip ignores only that indirect type use.

## Dependency type checking

Application code remains strictly type-checked. `skipLibCheck` avoids checking
third-party declarations because the patched vue-i18n 11.4 release imports
Vue 3.6's `GenericComponentInstance` while supporting stable Vue 3.5 at runtime
([upstream issue](https://github.com/intlify/vue-i18n/issues/2335)). Remove this
option once the upstream declarations support the installed stable Vue version.

## License

Licensed under the GNU Affero General Public License, version 3 only
(`AGPL-3.0-only`). See [LICENSE](LICENSE).
