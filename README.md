# UshuruQuest

An interactive web app to help Kenyans learn how KRA and the Kenyan tax system work through short lessons, quizzes, and live tax calculators—available in **English, Kiswahili, Gĩkũyũ, Dholuo, Ekegusii, Kalenjin, and Kikamba**.

## What it covers

- **5 guided units (12 lessons):** KRA basics & free PIN registration, June 30 deadlines & Nil Returns, graduated PAYE bands & Personal Relief, P9A filing on iTax, 16% VAT & eTIMS verification, 3% Turnover Tax (TOT), M-Pesa Paybill `222222` (PRN), Tax Compliance Certificates (TCC), and taxpayer rights.
- **Interactive Tax Lab:**
  - Kenyan monthly payslip simulator (NSSF, SHIF 2.75%, Affordable Housing Levy 1.5%, graduated PAYE slices, and KSh 2,400 Personal Relief)
  - Small business Turnover Tax (3% TOT) eligibility & monthly calculator
  - Monthly Residential Rental Income (7.5% MRI) calculator
- **Searchable Multilingual Glossary:** Plain-language explanations of common KRA terms with an optional inline English/Kiswahili comparison toggle.
- **Local Progress Tracking:** XP, streaks, hearts, and achievement badges saved in `localStorage` with no account required.

## Running locally

Requires Node.js 20+.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Scripts

- `npm run dev` — Start the Vite dev server
- `npm run build` — Production build into `dist/`
- `npm run preview` — Preview the production build locally
- `npm test` — Run unit tests for tax calculations, progress state, and 7-language coverage
- `npm run lint` — TypeScript typecheck (`tsc --noEmit`)

## Free deployment

Because UshuruQuest is a static React + Vite app with no backend server, you can host it for free on:

### Option 1: GitHub Pages (automatic via GitHub Actions)

1. Push this repository to GitHub (on the `main` branch).
2. In your repository, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. The included `.github/workflows/deploy.yml` workflow will build and publish the site automatically on every push to `main`.

### Option 2: Vercel or Netlify

1. Push this repository to GitHub.
2. Import the repository at [vercel.com](https://vercel.com) or [app.netlify.com](https://app.netlify.com).
3. Keep the defaults (`npm run build` and output directory `dist`) and click **Deploy**.

## Disclaimer

UshuruQuest is an independent civic education project designed to simplify Kenyan tax literacy. Tax rates and statutory rules can change with each Finance Act—always confirm official filings and payments directly on [itax.kra.go.ke](https://itax.kra.go.ke) or via KRA (`0711 099 999` / `*222#`).
