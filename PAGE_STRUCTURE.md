# Page structure

MindCare uses static HTML, CSS and JavaScript. No dependency installation or build is required.

## Entry points

- `index.html`: platform selector and mobile preview.
- `staff/login.html`: staff login.
- `admin/login.html`: administrator login.
- `mobile/index.html`: standalone mobile demo.

## Staff pages

| File in staff/ | Screen |
| --- | --- |
| login.html | Login |
| otp.html | Demo verification |
| home.html | Dashboard |
| sched.html | Calendar, appointments and queue |
| clients.html | Client list |
| detail.html?client=0 | Client details |
| encounter.html | Search for a client by HN before opening a consultation note |
| note.html?client=0 | Consultation notes |
| msgs.html | Messages |
| report.html | Reports |
| room.html | Consultation room |

## Administrator pages

| File in admin/ | Screen |
| --- | --- |
| login.html | Login |
| otp.html | Demo verification |
| a_home.html | Dashboard |
| a_users.html | Users |
| a_roles.html | Roles and permissions |
| a_content.html | Content |
| a_audit.html | Audit log |

## Editing a page

Each HTML file loads shared demo data and state defaults, core scripts, its renderer in
`assets/js/pages/<screen>.js`, then the main entry point and icons. Edit the page renderer to change
its content. The HTML file supplies the role, screen and asset paths.

The static login markup lives in a template in `staff/login.html` and
`admin/login.html`. Login form submission is delegated to `core/auth.js`.

`main.js` starts the app. `assets/js/core/state.js` defines state aliases and helpers;
`storage.js` persists state; `navigation.js` handles URL changes; `auth.js` handles
demo login/OTP; `layout.js` renders the common sidebar/header. Default fictional
state lives in `assets/js/data/state-defaults.js`; administrator records live in
`admin-demo-data.js`, loaded only by admin entry points. Renderers register in `V`;
only the current staff/admin renderer is loaded. Page-specific handlers live next
to their renderer, with an optional `afterRender` hook for DOM initialization.

`core/forms.js` supplies field feedback, labels and keyboard support.
`core/queue.js` supplies staff queue state, availability, Walk-in validation,
status transitions, delegated events and shared queue views. Staff home, schedule,
client detail and reports read the same `S.visits` state. New client records are
stored in `S.clients` and restored into the staff client list on startup.

`assets/css/main.css` imports `base.css`, `login.css`, then `workspace.css`.
The platform selector loads `platform.css`; app entry points load `forms.css`.
Shared design variables stay in `tokens.css`.

Mobile state defaults are in `mobile-demo-data.js`. Mobile loads `mobile-core.js`,
domain handlers in `mobile/features/` (appointments, auth, call, care and chat),
all 20 renderers in `mobile/pages/`, then
`mobile.js` for layout and startup. Its stack navigation still uses one HTML entry
point to preserve the iframe behavior. The platform selector loads navigation
and icons only.

Navigation loads an actual HTML URL. Demo state is stored in sessionStorage per
role and browser tab. Returning to the platform selector from login clears that
role's stored state. Storage failures fall back to fresh demo data. Form text that
is not copied into shared state is not persisted. Login credentials are not saved.
This remains a frontend demo; opening a page directly is supported and does not
provide server authentication or authorization.

## Run locally

Run `python -m http.server 8000` from the repository root and open
`http://localhost:8000`. Mobile files remain under `mobile/`.

## Validation performed

See `BROWSER_CHECKS.md` for the manual checklist and the Chrome CDP check command.
The script covers all 17 staff/admin entry points and 20 mobile screens, primary
form and queue flows, local HTTP errors and JavaScript exceptions. It also checks
input accessible names and selected mobile layouts. JavaScript syntax and
`git diff --check` passed. This is not a full accessibility or production security audit.
