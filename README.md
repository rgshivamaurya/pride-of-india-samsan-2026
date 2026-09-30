# Pride of India Samman 2026

Official nomination landing page for **Pride of India Samman 2026** — a national youth
recognition platform presented by **Uttar Pradesh Chhatra Sansad** in collaboration with
**Unicoach** (part of the Delhi Chhatra Sansad ecosystem).

Live site: `https://prideofindia.delhichhatrasansad.com/`

## Features

- Cinematic, mobile-first landing page (hero, about, 20 award categories, featured
  nominee, nomination form, why-nominate, final CTA, footer)
- Lead-capture nomination form with robust client-side validation
  (required fields, email/phone format, 200-word achievement limit with live counter)
- Submissions go straight to a **Google Sheet** and trigger an **email notification**
  via a Google Apps Script web app — no backend server or exposed secrets
- SEO + Open Graph / Twitter meta, Event structured data, accessible form states,
  `prefers-reduced-motion` support

## Tech stack

| Layer    | Choice                              |
| -------- | ----------------------------------- |
| UI       | React 18 + Vite 5                   |
| Styling  | Tailwind CSS v4                     |
| Motion   | Framer Motion + IntersectionObserver |
| Icons    | Lucide React                        |
| Leads    | Google Apps Script (Sheet + Gmail)  |
| Hosting  | Vercel                              |

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build → dist/
npm run preview  # preview the production build
```

## Environment variables

Copy `.env.example` to `.env` and fill it in:

```bash
VITE_NOMINATION_ENDPOINT=https://script.google.com/macros/s/XXXX/exec
```

| Variable                    | Where to get it                                         |
| --------------------------- | ------------------------------------------------------- |
| `VITE_NOMINATION_ENDPOINT`  | Apps Script **Deploy → New deployment → Web app** URL (`/exec`) |

Without this variable the form runs in **demo mode** (validates + shows success locally,
nothing is sent). No API keys or secrets live in the frontend code.

### Wiring the Google Sheet + email (one-time setup)

1. Open the Google Sheet → **Extensions → Apps Script**.
2. Paste `apps-script/Code.gs` → Save.
3. Put this header in row 1 of the **nominee: registration leads** tab (11 columns):
   `Submitted At | Reference ID | Full Name | Mobile / WhatsApp | Email | City / District | Category | Achievements | Work Link | Source | Email Sent`
4. **Deploy → New deployment → Web app** → Execute as *Me*, access *Anyone* → Deploy.
5. Copy the `/exec` URL into `.env` (locally) and into Vercel env vars (production).

### Updating the script later (critical)

After changing `Code.gs`, the live URL keeps serving the OLD code until you ship a
new version: **Deploy → Manage deployments → ✏️ → Version: New version → Deploy.**
Skipping this is the #1 cause of "form shows success but nothing arrives".

### Lead pipeline reliability (v3 — delivery-gated)

Strict rules, enforced by the site + script together:
- Sheet row + Gmail **both proven** → SUCCESS screen.
- Sheet row saved, Gmail failed → "Saved, confirm on WhatsApp" screen
  (explicitly NOT success) with one-tap WhatsApp redirect.
- No Sheet row → UNSUCCESSFUL screen + WhatsApp redirect. Nothing is ever
  silently marked successful.

Mechanics:
- Every submit is **verified** in the Sheet by Reference ID, with one auto-retry.
- Retries are idempotent (duplicate IDs skipped; a missing email is healed
  instead of duplicating the row).
- Unconfirmed leads persist in a **localStorage outbox**, auto-flush on next
  visit / reconnect, with on-screen **Retry** + **WhatsApp** buttons.
- The WhatsApp message carries the FULL lead details, so no data is lost even
  if Sheet + email both die. Redirect number: `WHATSAPP_FALLBACK_NUMBER`
  in `nominationService.js` (currently Vishal Mishra).
- Email is isolated: Gmail quota errors can never block the Sheet row, and the
  row records YES/NO in the "Email Sent" column.

### Free backup dataset (5 layers, zero cost)

1. Primary Google Sheet (always).
2. **Backup Google Sheet mirror** — create any second spreadsheet free, paste its
   ID into `BACKUP_SHEET_ID` in `Code.gs`. Every lead is copied there too.
3. Gmail notification (always, best-effort).
4. **Telegram instant alert** — free: message @BotFather → /newbot → token;
   message the bot once → read your chat id at
   `https://api.telegram.org/bot<TOKEN>/getUpdates` → set `TELEGRAM_BOT_TOKEN`
   + `TELEGRAM_CHAT_ID` in `Code.gs`. Every lead pings your phone instantly,
   and chat history is a searchable backup.
5. Visitor browser outbox (auto-retry layer).

### Recovering missed leads

- **Apps Script → Executions (clock icon):** every POST/GET of the last ~30 days
  with error text. Failed executions here = requests arrived but the script
  threw (fix shown inline).
- **No executions at all** = requests never reached Google (site was in demo
  mode or offline) — those leads never left visitors' browsers and cannot be
  recovered centrally.
- **Sheet → Version history:** check whether rows arrived and were deleted.
- **Gmail → Spam + script owner's inbox:** Google emails the owner on repeated
  failures; notification mails sometimes land in spam.
- Vercel hosts a static build — it keeps no submission logs, so there is nothing
  to recover on the hosting side.

## Deploying on Vercel

1. Push this folder as its own GitHub repo (see below).
2. Vercel → **Add New → Project** → import the repo.
3. Settings are auto-detected: Framework **Vite**, Build command `npm run build`,
   Output directory `dist`. No changes needed.
4. **Settings → Environment Variables** → add `VITE_NOMINATION_ENDPOINT`
   (all environments) → **Redeploy**.
5. (Optional) Add the custom subdomain `prideofindia.delhichhatrasansad.com`
   under **Settings → Domains**.

## Git: first push

Run inside this folder (`pride-of-india-samman/`):

```bash
git init
git branch -M main
git add .
git status                    # confirm .env and node_modules are NOT listed
git commit -m "Launch Pride of India Samman 2026 landing page"
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```

`.gitignore` already excludes `.env`, `node_modules/`, `dist/` and OS/editor files,
so secrets never reach GitHub.

## Project structure

```
src/
  components/   Navbar, Hero, Footer, FloatingCTA, ui (shared primitives)
  sections/     About, AwardCategories, FeaturedNominee, NominationForm, Closing
  data/         categories.js (all 20 award categories + trust-strip stats)
  services/     nominationService.js (validation + submission abstraction)
  hooks/        useScrolled
apps-script/    Code.gs (Sheet + email receiver — paste into Apps Script)
public/         logo.webp, favicon.png, nominees/om-tiwari.webp
```

## Image workflow

Web-optimised assets live in `public/`. To convert new images to WebP:

```bash
npm i -D sharp
node -e "import('sharp').then(async ({default: s}) => {
  await s('input.jpg').resize({ width: 1200, withoutEnlargement: true })
    .webp({ quality: 82 }).toFile('public/nominees/output.webp')
})"
```
