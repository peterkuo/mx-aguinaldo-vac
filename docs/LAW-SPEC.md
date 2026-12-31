# LAW-SPEC: Mexico 2026 Aguinaldo, Vacaciones Dignas & Prima Vacacional (`mx-aguinaldo-vac`)

## 1. Metadata & Effective Window
- **App Slug**: `mx-aguinaldo-vac`
- **Jurisdiction**: Mexico (MX — STPS / SAT / INEGI)
- **Statute / Scheme**: Ley Federal del Trabajo Arts. 76, 80, 87 (15-Day Min Aguinaldo, 12+ Day Vacaciones Dignas, 25% Min Prima Vacacional) & LISR Art. 93 XIV (30 UMA / 15 UMA Exemptions; 2026 UMA = MXN 117.31)
- **Active Law Window**: `2026-02-01` to `2027-01-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: MXN ($); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Secretaría del Trabajo y Previsión Social (Gob.mx / PROFEDET) | Ley Federal del Trabajo — Aguinaldo (Art. 87: 15 Días), Vacaciones Dignas (Art. 76: 12 Días Año 1), & Prima Vacacional (Art. 80: 25%) | https://www.gob.mx/profedet |
| S2 | Instituto Nacional de Estadística y Geografía (INEGI) | Valor de la UMA 2026 Vigente desde 1 Febrero 2026 (Diario MXN 117.31; Exenciones LISR 30 UMA = MXN 3,519.30 & 15 UMA = MXN 1,759.65) | https://www.inegi.org.mx/temas/uma/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `dailySalaryMxn` | number | `> 0` | `500` | Daily base salary (*salario diario cuota fija*) in MXN. |
| `daysWorkedInYear` | number | `1..365` | `365` | Days worked during calendar year for proportional aguinaldo (`daysWorkedInYear / 365`). |
| `aguinaldoDays` | number | `>= 15` | `15` | Statutory minimum `15` days (LFT Art. 87). |
| `serviceYears` | integer | `>= 1` | `1` | Completed years of service determining Vacaciones Dignas days (`12, 14, 16, 18, 20, 22...`). |
| `primaVacacionalPct` | number | `>= 25` | `25` | Statutory minimum `25%` (LFT Art. 80). |

### 3.2 Core Statutory Constants (2026, S1, S2)
1. **2026 Daily UMA (INEGI eff. 2026-02-01)**: **`MXN 117.31`**.
   - Aguinaldo ISR exemption (`30 × UMA`): **`MXN 3,519.30`**.
   - Prima vacacional ISR exemption (`15 × UMA`): **`MXN 1,759.65`**.
2. **Vacaciones Dignas Schedule (LFT Art. 76)**: Yr 1 = `12`, Yr 2 = `14`, Yr 3 = `16`, Yr 4 = `18`, Yr 5 = `20`, Yrs 6–10 = `22`, Yrs 11–15 = `24` (+2 days per 5-year block).

### 3.3 Exact Calculation Algorithm
```text
grossAguinaldo = round2(dailySalaryMxn * aguinaldoDays * (daysWorkedInYear / 365))
taxableAguinaldo = round2(max(0, grossAguinaldo - 3519.30))
vacDays = (serviceYears <= 5) ? (10 + 2 * serviceYears) : (20 + 2 * ceil((serviceYears - 5) / 5))
grossPrimaVac = round2(dailySalaryMxn * vacDays * (primaVacacionalPct / 100))
taxablePrimaVac = round2(max(0, grossPrimaVac - 1759.65))
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Daily $500, 365d, 15d aguinaldo -> Gross $7,500.00; Exempt $3,519.30; Taxable $3,980.70)**: `dailySalaryMxn=500, daysWorkedInYear=365, aguinaldoDays=15, grossAguinaldo=7500, taxableAguinaldo=3980.7` (S1, S2).
2. **Case 2 (Daily $200, 365d, 15d aguinaldo -> Gross $3,000.00 <= $3,519.30 -> Taxable $0.00)**: `dailySalaryMxn=200, daysWorkedInYear=365, aguinaldoDays=15, grossAguinaldo=3000, taxableAguinaldo=0` (S2).
3. **Case 3 (Daily $500, 182.5d worked -> Proportional aguinaldo $3,750.00; Taxable $230.70)**: `dailySalaryMxn=500, daysWorkedInYear=182.5, aguinaldoDays=15, grossAguinaldo=3750, taxableAguinaldo=230.7` (S1, S2).
4. **Case 4 (Yr 1 = 12 vac days, Daily $500, 25% prima -> Prima $1,500.00 <= $1,759.65 -> Taxable $0.00)**: `serviceYears=1, dailySalaryMxn=500, vacDays=12, grossPrimaVac=1500, taxablePrimaVac=0` (S1, S2).
5. **Case 5 (Yr 5 = 20 vac days, Daily $1,000, 25% prima -> Prima $5,000.00; Exempt $1,759.65; Taxable $3,240.35)**: `serviceYears=5, dailySalaryMxn=1000, vacDays=20, grossPrimaVac=5000, taxablePrimaVac=3240.35` (S1, S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Mexico 2026 LFT Aguinaldo (15d), Vacaciones Dignas (12d+ Yr 1), Prima Vacacional (25%), and INEGI 2026 UMA ($117.31 -> 30/15 UMA exemptions) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | R0 read-only runtime audit confirmed MATCH (calc.js and app.js default to 2026 UMA MXN 117.31/day, 30/15 UMA exemptions, and 12-20d+ Vacaciones Dignas across Cases 1-5); upgraded to R0-VERIFIED. | S1, S2 |
