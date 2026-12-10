# AUCIS — Air University Kamra

Website for **AUCIS**, the student computing and innovation society of Air University, Kamra Campus.

Clean light design (with a dark mode switch) based on the AUCIS recruitment site:
white pages, AUCIS blue `#0755BE`, Manrope headings and DM Sans text.

## Pages

| Route      | Content                                                                          |
| ---------- | -------------------------------------------------------------------------------- |
| `/`        | Hero with 3D robot, stats (counted from team data), what we do, teams, benefits   |
| `/about`   | Mission, vision, objectives, what AUCIS does, why it exists                       |
| `/team`    | Patrons, core team, all teams (click a team to see its leads and members)         |
| `/events`  | Upcoming and past events                                                          |
| `/contact` | Email, Instagram, WhatsApp, campus, message form                                  |
| `/join`    | 3-step application form with the robot. `/join?team=Technical` pre-selects a team |

## Editing content

- **Text, team cards, events, contact details:** `src/data/site.js`
  - Events: add `{ title, date, venue, description, poster, registerUrl }` to `upcomingEvents` / `pastEvents`.
- **Team members:** `src/data/teams.js`. Patrons and core team: top of `src/pages/Team.jsx`.
- **Photos:** put them in `public/picture/team/<team-id>/<name>.jpg`. Keep each photo small
  (about 400×400 px, under 100 KB). A missing photo shows initials instead.

## Robot mascot

- Model: `public/models/robot.glb` (RobotExpressive, slimmed to the 6 clips we use: Idle, Wave, ThumbsUp, Yes, Jump, Dance).
- Code: `src/lib/robotScene.js` (three.js) and `src/components/RobotStage.jsx` (React box + speech bubble).
- Colours are set in `PALETTE` at the top of `robotScene.js`.
- It waves hello, makes a calm gesture every 7–11 s, follows the mouse with its head, and reacts when tapped.
- Any page can make it react: `robotSay('ThumbsUp', 'Nice!')` from `src/lib/robotEvents.js`.
- three.js loads only after the page has painted, the robot pauses when off screen or in a hidden
  tab, and people with "reduce motion" turned on get a still pose.

## Speed and zoom notes

- The page shell ships ~210 KB of JavaScript; the robot's three.js code (~150 KB gzipped) loads afterwards.
- Inner pages load only when opened (code splitting).
- All sizes use `rem`, breakpoints are in `rem`, and nothing uses a fixed-size box, so zooming
  the browser moves the page into its tablet/phone layout instead of breaking it.
- Long-term caching for `/assets` is set in `vercel.json`.

## Tests

```bash
npm test
```

## Running

```bash
docker compose -f docker-compose.base44.yml up -d --build   # http://localhost:3000
```

One container runs two processes: the Vite dev server on port 3000 and a small Express API on
`127.0.0.1:4000`. Vite proxies `/api` to it, so the site is single-origin.

| Endpoint              | Purpose                                    |
| --------------------- | ------------------------------------------ |
| `GET /api/health`     | Liveness                                   |
| `POST /api/applications` | Join-us form → `applications.jsonl`      |
| `POST /api/messages`  | Contact form → `messages.jsonl`            |

Submissions are appended as JSON lines to the `api_data` volume (`/data`). Reading them:

```bash
docker compose -f docker-compose.base44.yml exec web cat /data/applications.jsonl
```

## Deploying to Vercel

The site is a static Vite build plus serverless functions, so it deploys with no extra setup:

1. Import this repository in Vercel (framework preset **Vite**, root directory: repo root).
2. Build command `npm run build`, output directory `dist` — already set in `vercel.json`.
3. No environment variables are required.

`vercel.json` rewrites every non-`/api` path to `index.html`, so routes such as `/team` also
work on a hard refresh.

| Function              | Endpoint                 |
| --------------------- | ------------------------ |
| `api/health.js`       | `GET /api/health`        |
| `api/applications.js` | `POST /api/applications` |
| `api/messages.js`     | `POST /api/messages`     |

Form validation and storage live in `server/core.js`, shared by the local Express server and
the Vercel functions, so both behave identically.

> **Storage note:** submissions are appended to `DATA_DIR` (default `/tmp/aucis-data`). Vercel's
> filesystem is read-only apart from `/tmp`, which is per-instance and cleared between
> invocations — so form submissions are **not** durable there. Point `DATA_DIR` at a mounted
> store, or wire Vercel Blob / KV / a database, before relying on the forms in production.
