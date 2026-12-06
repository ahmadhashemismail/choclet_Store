---
name: next-dev-loop
description: >
  Verify Next.js runtime behavior after editing app code. Use this skill to
  confirm a change works in a running app. Combines /_next/mcp with
  agent-browser and requires a running next dev.
---

# next-dev-loop

Verify runtime behavior after edits, not only compilation. Cross-check the Next.js runtime view at `/_next/mcp` and the browser view with `agent-browser`.

## Requirements

- Next.js 16.3+ with Turbopack. The MCP endpoint must list `get_compilation_issues`.
- `agent-browser` 0.31.1 or newer. If missing, install with `npm i -g agent-browser@latest`.
- Read the version-matched browser instructions once with `agent-browser skills get core` before using it.

If a requirement is missing, stop and explain how to upgrade; do not fall back to weaker probes.

## Preflight

Create a stable session name for this checkout and use it on every browser command:

```sh
SESSION="$(agent-browser session id --scope worktree --prefix next-dev-loop)"
agent-browser --session "$SESSION" --restore --enable react-devtools open <url>
```

Probe `/_next/mcp` using `tools/list`, confirm it includes `get_compilation_issues`, and confirm Turbopack is available. Read the port from the `next dev` banner if it is not 3000. Use `get_routes` for the route map.

## Verification loop

Before editing, use the running app's route information to narrow the scope. After editing, check:

1. Compilation with `get_compilation_issues`.
2. Runtime errors with `/_next/mcp`.
3. User-visible behavior through `agent-browser`.
4. React-level behavior with `agent-browser react tree --json` when checking component or Suspense behavior.

Use the tools and browser manual exposed by the current environment rather than guessing commands.

## Gotchas

- Preserve `.next` while the development server is running. Do not move or delete it.
- Keep production verification servers on ports distinct from the dev server, or stop dev first.
- Every browser command must use the same session and restore key. Otherwise it may use an empty browser or fail to preserve login state.
- If the browser and Next.js runtime disagree, first reconcile stale sessions or wrong tabs.
- After navigation, wait with `agent-browser wait --load networkidle`, then snapshot. After a locator timeout, check the URL and take a fresh snapshot.
- If the browser returns a blank page or no session, reopen the same URL with the same session and flags; close and reopen if needed. Do not replace a browser check with curl.
- Re-run React inspection after navigation; its previous output is stale.
- `/_next/mcp` replies are SSE; parse the JSON from the `data:` line.
- `get_errors` and `get_page_metadata` need at least one browser navigation.

## MCP tools

Use `tools/list` to discover the current interface. Expected tools include `get_project_metadata`, `get_routes`, `get_errors`, `get_page_metadata`, `get_logs`, `get_server_action_by_id`, and `get_compilation_issues`.

## Teardown

Close the same restored session with `agent-browser --session "$SESSION" --restore close`. This preserves its login state. Leave `next dev` running for the next loop.
