# Sister Financial Hub Guided Walkthrough

Interactive zoomed-in walkthrough of the 8-tab **Sister Financial Hub** Google Sheet. The grid uses the live sheet's tab names, cell coordinates, headers, formulas, and colors. Dollar figures are **illustrative sample numbers**, not real personal data.

Live site (GitHub Pages): [https://canonlogic365.github.io/finance-hub-guide/](https://canonlogic365.github.io/finance-hub-guide/)

## What you can do

- Take the 12-step **Guided Tour**. Each step switches to the right tab, zooms in on the target cells, dims the rest of the sheet, and shows the real formula in the fx bar when a formula cell is in focus.
- Use **Explore Mode** to switch tabs freely and edit light-blue sample cells. Dashboard KPIs, the asset chart, and dependent formulas recalculate live.
- Click **Reset Sample Data** to restore the original sample workbook.

Light-blue cells are inputs. White cells are formulas.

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
