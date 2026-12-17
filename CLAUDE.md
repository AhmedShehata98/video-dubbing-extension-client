# CLAUDE.md

## Project

Browser extension (Manifest V3) built with WXT. UI uses React, react-router-dom, and Tailwind CSS. Target Chrome first, and keep code cross-browser through WXT's `browser` API.

## Tech stack

- WXT: build, dev server, manifest, entrypoints
- React (latest stable) with TypeScript in strict mode
- react-router-dom
- Tailwind CSS v4, wired through the Vite plugin in `wxt.config.ts`
- pnpm
- ESLint, Prettier, `tsc --noEmit` for typecheck
- Vitest, only for pure logic that needs tests

## Commands

```bash
pnpm dev          # WXT dev server, loads the unpacked extension
pnpm build        # production build to .output/
pnpm zip          # package for store submission
pnpm typecheck    # tsc --noEmit
pnpm lint
```

Add a script only when it is needed.

## Architecture: modular monolith

One deployable extension, split into feature modules with hard boundaries.

```
entrypoints/              WXT entrypoints: background.ts, content.ts, popup/, options/
src/
  modules/
    <feature>/            one folder per feature (e.g. bookmarks, settings)
      index.ts            the module's ONLY public API
      components/
      hooks/
      services/           logic, storage, and messaging for this feature
      types.ts
  shared/                 code used by 2+ modules
    ui/                   presentational components
    lib/                  pure helpers
    messaging/            typed message contracts between extension contexts
    storage/              typed wrapper around browser.storage
```

Rules:

1. Entrypoints are thin. They compose modules and contain no business logic.
2. Import a module only through `@/modules/<name>`. Never import its internals such as `@/modules/<name>/services/...`.
3. Modules do not import each other's internals. They share code through `shared/` or through the other module's `index.ts`.
4. Put code in `shared/` only after two or more modules use it. Do not pre-create folders there.
5. Cross-context communication (popup, background, content) goes through typed contracts in `shared/messaging`, not ad hoc string messages.
6. Once there are two or more modules, enforce these boundaries with an ESLint rule such as `import/no-restricted-paths`.

## Extension rules (MV3)

- The background service worker is ephemeral. Never rely on in-memory state surviving; persist to storage.
- Request the fewest permissions and host patterns in `wxt.config.ts`. Justify each new one in its commit message.
- No remote code, no `eval`, no inline scripts (MV3 CSP).
- Import `browser` from `wxt/browser`. Do not call `chrome.*` directly.
- Content scripts keep a minimal DOM footprint. Namespace injected class names and IDs, and use Shadow DOM for injected UI.
- Routing: use `MemoryRouter` in the popup, because its URL is fixed and `BrowserRouter` breaks on reload. Use `HashRouter` in the options page. Never use `BrowserRouter` in extension pages.

## React and Tailwind

- Use function components and hooks only. Prefer named exports.
- Start with local state (`useState`, `useReducer`). Use context only for state shared within one module. Do not add a global state library until local state genuinely fails.
- Read storage and messaging data through a hook in the module's `hooks/` folder.
- Write Tailwind classes inline in JSX. Keep custom CSS to the global stylesheet (`@import "tailwindcss";`) and theme tokens.
- Do not use `@apply` in components. When classes repeat, extract a React component.
- Avoid arbitrary values such as `w-[317px]`. When a value repeats, add it as a theme token.
- For conditional classes, use a small `cn` helper in `shared/lib` that joins truthy strings. Add `tailwind-merge` only if class conflicts appear.

## Clean code

- Names say what something is, not how it works. Booleans read as questions: `isOpen`, `hasError`.
- Keep functions small and single-purpose. Use early returns instead of nested conditionals.
- Strict TypeScript. No `any`, no `as` casts used to silence errors, no `!` without proof. Use `unknown` and narrow it.
- Annotate types at boundaries: messages, storage, external data. Let inference work inside.
- Keep logic pure where possible. Put side effects at the edges, in hooks and services.
- Handle errors at boundaries. Never swallow an error silently.
- No dead code, no commented-out code, no TODOs without an owner or issue.
- Comments explain why, not what.

## Avoid over-engineering

- Build the simplest thing that satisfies the current stone. No speculative abstractions, config options, or "future-proof" layers.
- Follow the rule of three: abstract only when the same code appears a third time.
- Add a dependency only when the platform or React cannot reasonably do the job. Justify each new dependency in the commit that adds it.
- No DI containers, service locators, repository or factory layers, and no Redux, Zustand, or RTK by default.
- No feature flags, plugin systems, or generic framework code inside the extension.
- Prefer deleting code over adding wrappers.
- Do not refactor unrelated code while working on a stone.

## Feature workflow: stones

A stone is one small, working increment, such as "popup renders routed home page" or "settings persist to storage."

For each stone:

1. Plan briefly: name the module(s) and files involved. Keep scope to the stone.
2. Implement with a focused diff.
3. Verify: `pnpm typecheck && pnpm lint && pnpm build` must pass. If UI or extension behavior changed, load the extension with `pnpm dev` and check it in Chrome. Report what was verified.
4. Commit. Do not start the next stone with uncommitted work from the previous one.

Git rules:

- Commit after each completed stone, not partway through. If a stone cannot be finished, leave its changes uncommitted and say so.
- Stage only the files that belong to the stone with `git add <paths>`. Avoid `git add -A` unless `git status` has been reviewed.
- Use Conventional Commits: `type(scope): imperative summary`. Example: `feat(settings): persist theme in storage`.
- Types: `feat`, `fix`, `refactor`, `chore`, `docs`, `test`, `build`.
- Scope is the module name, or `extension` / `build` for cross-cutting work.
- Keep the subject under 72 characters, lowercase, with no trailing period. Add a body when the reason is not obvious, such as a new permission or dependency.
- Never commit `node_modules/`, `.output/`, `.wxt/`, `.env*`, or secrets. Confirm `.gitignore` covers them before the first commit.
- Do not amend, rebase, or force-push commits. Do not push unless asked.
- Do not bypass hooks with `--no-verify`.

## Definition of done

- Typecheck, lint, and build pass.
- For UI or behavior changes, the extension works when loaded unpacked in Chrome.
- No new permissions without a justification.
- Committed with a Conventional Commits message.

## Working style

- Do the stone that was asked for. If the work seems to need a larger change, propose it first.
- Keep explanations short. Summarize what changed and what was verified.