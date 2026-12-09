# Repository Guidelines

## Project Structure & Module Organization

MindCare is a static Thai-language web mockup with no package manager or build pipeline. `index.html` is the platform selector and staff/admin app shell. Shared staff styles and behavior live in `assets/css/main.css` and `assets/js/main.js`; shared design tokens are in `assets/css/tokens.css`. The standalone client mobile mockup is in `mobile/` (`index.html`, `mobile.css`, and `mobile.js`). `DESIGN_SYSTEM.md` describes visual rules and token usage. There is currently no test directory.

## Build, Test, and Development Commands

- `py -m http.server 8000` serves the project locally at `http://localhost:8000`; use a local server because mobile content is loaded in an iframe.
- `git diff --check` checks for whitespace errors in changes.
- No build or test command is configured. Keep the deployable site as plain static files; Netlify can publish the repository root.

## Coding Style & Naming Conventions

Use UTF-8 for Thai text. Keep HTML semantic and accessible: include labels for inputs, descriptive button text, and keyboard-visible focus. Use two spaces for indentation in HTML and JavaScript; keep CSS selectors readable and group related rules. Name assets descriptively in lowercase, using hyphens for multiword names. Put shared visual values in `assets/css/tokens.css` and load it before page-specific styles. Keep mobile-only behavior and styles in `mobile/` unless they are truly shared. Avoid adding dependencies for this static mockup without a clear need.

## Testing Guidelines

There is no automated test framework. For changes, run the local server and manually check the affected flow in a browser, including mobile-width layout where relevant. Confirm that navigation, buttons, form interactions, and static asset paths work. Run `git diff --check` before committing. Do not claim automated test coverage unless a test suite is added.

## Commit & Pull Request Guidelines

Git history is not yet available, so no repository-specific commit convention can be inferred. Use concise imperative commit subjects, for example `Separate mobile app assets` or `Document design tokens`. Pull requests should explain the user-visible change, list manual checks performed, link related issues when applicable, and include screenshots for visual changes. Keep changes focused and mention any known limitations.

## Security & Configuration Tips

This repository is a front-end mockup. Demo login values, sample client records, and client-side interactions are illustrative only; do not use them for real authentication or store real health information here. Do not commit credentials, production data, or private configuration. Preserve the static asset paths so the site continues to work when deployed from the repository root.
