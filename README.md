# TaskMaster

A notes and task workspace: a marketing site plus a timeline-style app dashboard where
notes can be posted, edited and deleted.

Built as a static multi-page app — plain HTML, CSS and vanilla JavaScript, no build step
and no dependencies. Design language follows a dark, high-contrast tech palette with four
vivid signal accents.

## Running it

```bash
node server.js        # or: npm start
```

Then open <http://localhost:3000/home>. Node 14+ is enough; nothing to install.

## Pages

| Route             | File                              | What it does |
|-------------------|-----------------------------------|--------------|
| `/home`           | `public/home/index.html`          | Marketing homepage — nav, body, footer |
| `/register`       | `public/register/index.html`      | Registration form: name, gender, age, email, password |
| `/app/dashboard`  | `public/app/dashboard/index.html` | Notes timeline with composer, edit and delete |
| `/`               | `public/index.html`               | Redirects to `/home` |

The nav (Home · Login · Registration) and the footer (Contact us, Careers, Blogs,
newsletter sign-up) are identical on `/home` and `/register`. The dashboard uses its own
app bar, as an authenticated surface normally would.

**Login** currently links straight to the dashboard so the app is reachable without an
auth backend. Point it at a real `/login` page when authentication exists.

## Subdomain routing

The dashboard is specified to live at `app.taskmaster.com/dashboard`. It sits at
`/app/dashboard` here so the whole thing runs from one folder. To split it in production,
serve `public/app/` from the `app.` host — for example with Nginx:

```nginx
server {
  server_name taskmaster.com;
  root /var/www/taskmaster/public;
}

server {
  server_name app.taskmaster.com;
  root /var/www/taskmaster/public/app;
}
```

Then update the `/app/dashboard` links in the nav to `https://app.taskmaster.com/dashboard`.

## Project layout

```
taskmaster/
├── public/
│   ├── index.html              redirect to /home
│   ├── home/index.html
│   ├── register/index.html
│   ├── app/dashboard/index.html
│   └── assets/
│       ├── css/  base.css (tokens, nav, footer) · site.css · app.css
│       └── js/   shell.js · register.js · dashboard.js
├── server.js                   zero-dependency static server
├── package.json
└── .github/workflows/pages.yml GitHub Pages deployment
```

## Design tokens

Defined once in `public/assets/css/base.css`:

| Token | Value | Used for |
|-------|-------|----------|
| `--ink-900` | `#0a0a0b` | Page background |
| `--ink-800` | `#121215` | Panels, cards, footer |
| `--ink-700` | `#1c1c21` | Inputs, hover states |
| `--cyan` | `#3dd6f5` | Primary actions, focus rings |
| `--pink` | `#ff386b` | Errors, destructive actions |
| `--sun` | `#ffc93e` | Highlights, accents |
| `--violet` | `#a46bff` | Sequence markers, avatars |

Type: Space Grotesk for display, Inter for body.

## Current limitations

These are deliberate — the front end is complete, the back end is not built:

- **Notes are in-memory.** Refreshing `/app/dashboard` restores the four seed notes.
- **Registration does not create an account.** `submitRegistration()` in
  `assets/js/register.js` resolves locally; replace its body with a `fetch` call.
- **Newsletter sign-up validates the address and stops there.**
- **No authentication.** Anyone can open the dashboard.

### Adding persistence

Two options, in increasing order of effort:

1. **Browser storage** — in `assets/js/dashboard.js`, save `notes` to `localStorage` after
   every mutation and hydrate from it on load. Survives refresh, single device only.
2. **An API** — replace the `notes` array with calls to
   `GET/POST/PUT/DELETE /api/notes`, and add a session cookie on registration and login.

## Deploying

`.github/workflows/pages.yml` publishes `public/` to GitHub Pages on every push to `main`.
Enable it under **Settings → Pages → Source → GitHub Actions**. Netlify, Vercel and
Cloudflare Pages all work with no config: point them at `public/` as the output directory.

## Licence

MIT.
