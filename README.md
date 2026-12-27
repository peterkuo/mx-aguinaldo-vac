# MX Aguinaldo & Vacaciones

An offline-first statutory labor benefits calculator for **Mexico (`MX`)** covering **Aguinaldo** (LFT Art. 87), **Vacaciones Dignas** (LFT Art. 76 & 78), **Prima Vacacional** (LFT Art. 80), and **ISR exemptions** (LISR Art. 93 fracc. XIV) using official **INEGI UMA** values for **2025** ($113.14 MXN/day) and **2026** ($117.31 MXN/day).

> **Region Notice:** Built specifically for Mexican Federal Labor Law (*Ley Federal del Trabajo*) and SAT/LISR exemption thresholds. All calculations run 100% locally on your device for reference only and do not constitute legal, payroll, or tax advice.

## Features

- **Monthly & Daily Salary Basis**: Switch seamlessly between monthly and 30-day daily base salary with quick MXN presets and integer-centavo precision (zero rounding drift).
- **Aguinaldo (LFT Art. 87)**: Defaults to the 15-day statutory minimum (supports 20d, 30d, or custom days), computes the **30 UMA ISR-exempt cap** ($3,519.30 MXN in 2026 / $3,394.20 MXN in 2025) and taxable base.
- **Vacaciones Dignas & Prima Vacacional (LFT Art. 76, 78, 80)**: Exact progression from 12 days (Year 1) to 20 days (Year 5) and +2 days per 5 years thereafter, plus customizable **Prima Vacacional** (25% statutory minimum) with the **15 UMA ISR-exempt cap** ($1,759.65 MXN in 2026 / $1,697.10 MXN in 2025).
- **Proportional Period (`Date.UTC`)**: Optional mid-year hire or termination (*finiquito*) date range using UTC calendar math.
- **Print-Ready A4 Summary & Offline HTML**: Clean `@media print` A4 summary layout, clipboard copy, and single-file `offline.html` download (`Ctrl+S` / `⌘S`).

## Languages & Privacy

- Currently supports **Spanish (`es`)** and **English (`en`)** (`v001 · Beta`). Unsupported primary browser languages fall back to English.
- Zero external runtime dependencies, zero uploads, and optional `localStorage` persistence of inputs on-device only.
- On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page views under `/mx-aguinaldo-vac/` without URL parameters or user inputs.

## Development & Verification

Use Node.js 22.15+ or 24+ and Git from the project root:

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

Shared workspace quality gates (run from `C:\projects\webApp`):

```sh
node .\webapp-kit\tools\stability-lint.mjs mx-aguinaldo-vac --strict
node .\webapp-kit\tools\stability-smoke.mjs mx-aguinaldo-vac
```

## Author and License

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
