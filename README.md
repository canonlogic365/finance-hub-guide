# Sister Financial Hub — Guided Walkthrough

Interactive zoomed-in walkthrough of the 8-tab **Sister Financial Hub** Google Sheet. Every name, balance, and account label is **illustrative sample data** so formulas, charts, and totals can be explored safely.

Live site (GitHub Pages): [https://canonlogic365.github.io/finance-hub-guide/](https://canonlogic365.github.io/finance-hub-guide/)

## What you can do

- Take the 12-step **Guided Tour**. Each step switches to the right tab, zooms in on the target cells, dims the rest of the sheet, and shows a callout beside the spotlight.
- Use **Explore Mode** to switch tabs freely and edit light-blue sample cells. The Big Look Dashboard recalculates live.
- Click **Reset Sample Numbers** to restore the original sample workbook.

Light-blue cells are inputs. White/gray cells are formulas.

## Local development

```bash
npm ci
npm run dev
```

```bash
npx tsc --noEmit
npm run build
```

The production build uses `base: '/finance-hub-guide/'` for GitHub Pages.

## Deploy

Pushes to `main` run `.github/workflows/deploy-pages.yml`, which builds `dist/` and publishes it with GitHub Pages.
