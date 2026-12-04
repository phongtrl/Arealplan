# Working on Arealplan

Arealplan is a static, offline-capable web app (no build step, no framework, no npm runtime
dependencies) published on GitHub Pages. All user-facing text is Norwegian bokmål.
Read `docs/ARCHITECTURE.md` before changing code and `docs/DATA.md` before changing content.

## Before you open a pull request

1. `npm test` passes (unit tests, data validation, release consistency).
2. `npm run e2e` passes if you changed anything the browser loads.
3. One focused change per pull request. Never push directly to `main`.
4. The PR description says what changed for the user, and how you verified it.

## Release consistency

For changes to the app:

- Maintain the user-facing app version and release notes in `versions.js`. A user-requested rollback may lower that version. Features bump minor, fixes bump patch.
- Always give `CACHE` in `sw.js` a new, unused generation, including for rollbacks.
- Run `python3 scripts/prepare-release.py` after changing the version or cache generation, and commit the resulting `build.js` and `release.json` together with the app changes.
- Keep the offline `SHELL` list in `sw.js` complete when adding runtime files. `tests/release.test.cjs` fails if `index.html` loads a file that is missing from `SHELL`, or if a file in `js/`, `data/` or `css/` is not loaded.
- Never delete project localStorage to resolve an update problem. Updates must defer while a dialog is open and must not overwrite another window's project data.

## Hard rules

- **User data is sacred.** Projects live in localStorage under `a101:prosjekter`. Any change to the stored shape must read old data unchanged. Shared project files (`format: 'arealplan-project'`, versions 1 and 2) must keep importing.
- **Checklist keys are stored data.** A checked item is saved as `group:title` (for example `steg:Planinitiativ og oppstartsmøte`). Renaming a step, study or content title in `data/plan-data.js` silently unchecks it for every user. Only rename when the content requires it, and say so in the release notes.
- **Load order matters.** Files are classic scripts that share one global scope, loaded in the order listed in `index.html`. A file may only use another file's top-level names at load time if that file is loaded earlier.
- **Keep logic testable.** Rules belong in `js/engine/` (pure, no DOM) with tests in `tests/`. Views in `js/views/` render and wire events only.
- **Professional content needs a source.** Legal references, deadlines and requirements in `data/` must be traceable to law (Lovdata), regulations or an official guide. Agents may propose content changes but must cite the source in the PR, and a human planner reviews them before merge.
- **No new runtime dependencies or build tools** without the owner's approval. CDNs are not allowed; the app must work offline.
- Escape all user-entered text with `esc()` before inserting it into HTML.

## Where things are

| You want to change | Look in |
| --- | --- |
| Plan types, steps, studies, factors, combinations, examples, documents | `data/plan-data.js` (schema: `docs/DATA.md`) |
| Plankunnskap guide pages | `data/guides.js` |
| How advice, timeline and progress are calculated | `js/engine/advice.js` |
| Recommended team | `js/engine/team.js` |
| The advice panel (overview, sections, checklists) | `js/views/advice.js`, `css/06-advice-overview.css` |
| Scenario choices and project picker | `js/views/scenario-panel.js` |
| Projects page, project dialog, sharing and import | `js/views/projects.js`, `js/state/` |
| Economy | `js/economy/` |
| Navigation, routing, theme, splash, install, mobile layout | `js/shell/` |
| Release notes | `versions.js` |
