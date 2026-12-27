'use strict';

// Mexico statutory Aguinaldo (LFT Art. 87), Vacaciones Dignas (LFT Art. 76/78),
// Prima Vacacional (LFT Art. 80), and ISR exemptions (LISR Art. 93 fracc. XIV).
// All monetary amounts are computed in integer centavos (1 MXN = 100 centavos)
// to prevent floating-point drift; all date math uses Date.UTC() to avoid DST offsets.

const LAW_META = Object.freeze({
  region: 'MX',
  taxYear: '2025-2026',
  effectiveFrom: '2025-02-01',
  reviewDue: '2027-02-01',
  authority: 'STPS (LFT Art. 76, 80, 87) · INEGI (UMA) · SAT (LISR Art. 93 XIV)',
  officialUrl: 'https://www.inegi.org.mx/temas/uma/'
});

const UMA_DAILY_CENTAVOS = Object.freeze({
  2025: 11314, // $113.14 MXN (INEGI, Feb 1, 2025 – Jan 31, 2026)
  2026: 11731  // $117.31 MXN (INEGI, Feb 1, 2026 – Jan 31, 2027)
});

const AGUINALDO_EXEMPT_UMAS = 30;
const PRIMA_EXEMPT_UMAS = 15;
const STATUTORY_AGUINALDO_DAYS = 15;
const STATUTORY_PRIMA_PCT = 25;
const MAX_SALARY_CENTAVOS = 10_000_000_00; // $10,000,000.00 MXN
const MS_PER_DAY = 86_400_000;

const VACATION_BRACKETS = Object.freeze([
  Object.freeze({ minYears: 1, maxYears: 1, days: 12, labelKey: 'yr1' }),
  Object.freeze({ minYears: 2, maxYears: 2, days: 14, labelKey: 'yr2' }),
  Object.freeze({ minYears: 3, maxYears: 3, days: 16, labelKey: 'yr3' }),
  Object.freeze({ minYears: 4, maxYears: 4, days: 18, labelKey: 'yr4' }),
  Object.freeze({ minYears: 5, maxYears: 5, days: 20, labelKey: 'yr5' }),
  Object.freeze({ minYears: 6, maxYears: 10, days: 22, labelKey: 'yr6_10' }),
  Object.freeze({ minYears: 11, maxYears: 15, days: 24, labelKey: 'yr11_15' }),
  Object.freeze({ minYears: 16, maxYears: 20, days: 26, labelKey: 'yr16_20' }),
  Object.freeze({ minYears: 21, maxYears: 25, days: 28, labelKey: 'yr21_25' }),
  Object.freeze({ minYears: 26, maxYears: 30, days: 30, labelKey: 'yr26_30' }),
  Object.freeze({ minYears: 31, maxYears: 35, days: 32, labelKey: 'yr31_35' })
]);

function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function parseIsoDateUtc(isoStr) {
  if (typeof isoStr !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoStr.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const ms = Date.UTC(y, mo - 1, d);
  const dt = new Date(ms);
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return ms;
}

function isLawReviewDue(now = new Date()) {
  const dueMs = parseIsoDateUtc(LAW_META.reviewDue);
  if (dueMs === null) return false;
  const d = now instanceof Date ? now : new Date(now);
  if (Number.isNaN(d.getTime())) return false;
  const todayMs = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  return todayMs >= dueMs;
}

function clampCentavos(val, fallback = 1_800_000) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(MAX_SALARY_CENTAVOS, Math.max(0, Math.round(n)));
}

function mxnToCentavos(mxn, fallback = 1_800_000) {
  const n = Number(mxn);
  if (!Number.isFinite(n)) return fallback;
  return clampCentavos(Math.round(n * 100), fallback);
}

function clampYears(val, fallback = 3) {
  const n = Math.floor(Number(val));
  if (!Number.isFinite(n)) return fallback;
  return Math.min(50, Math.max(0, n));
}

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function getStatutoryVacationDays(completedYears) {
  const y = clampYears(completedYears, 1);
  if (y === 0) return 12; // Base Year 1 rate (12 days/yr) used for proportional first-year calculation
  if (y <= 5) return 12 + (y - 1) * 2;
  return 20 + Math.ceil((y - 5) / 5) * 2;
}

function computeYearWorkedDays(umaYear, proportional, startDateStr, endDateStr) {
  const year = umaYear === 2025 ? 2025 : 2026;
  const daysInYear = isLeapYear(year) ? 366 : 365;
  if (!proportional) {
    return { year, daysInYear, daysWorked: daysInYear, ratio: 1 };
  }
  const yearStartMs = Date.UTC(year, 0, 1);
  const yearEndMs = Date.UTC(year, 11, 31);
  const startMs = parseIsoDateUtc(startDateStr) ?? yearStartMs;
  const endMs = parseIsoDateUtc(endDateStr) ?? yearEndMs;
  const effStart = Math.max(yearStartMs, startMs);
  const effEnd = Math.min(yearEndMs, endMs);
  if (effEnd < effStart) {
    return { year, daysInYear, daysWorked: 0, ratio: 0 };
  }
  const daysWorked = Math.round((effEnd - effStart) / MS_PER_DAY) + 1;
  return { year, daysInYear, daysWorked, ratio: daysWorked / daysInYear };
}

function normalizeConfig(input = {}) {
  const salaryBasis = input.salaryBasis === 'daily' ? 'daily' : 'monthly';
  const salaryCentavos = clampCentavos(input.salaryCentavos, salaryBasis === 'daily' ? 60000 : 1_800_000);
  const umaYear = Number(input.umaYear) === 2025 ? 2025 : 2026;
  const yearsService = clampYears(input.yearsService, 3);
  const aguinaldoDays = Math.round(clampNumber(input.aguinaldoDays, 1, 365, STATUTORY_AGUINALDO_DAYS) * 10) / 10;
  const primaPct = Math.round(clampNumber(input.primaPct, 0, 200, STATUTORY_PRIMA_PCT) * 10) / 10;
  const proportional = Boolean(input.proportional);
  const defaultStart = `${umaYear}-01-01`;
  const defaultEnd = `${umaYear}-12-31`;
  const startDate = parseIsoDateUtc(input.startDate) !== null ? input.startDate : defaultStart;
  const endDate = parseIsoDateUtc(input.endDate) !== null ? input.endDate : defaultEnd;
  return {
    salaryBasis,
    salaryCentavos,
    umaYear,
    yearsService,
    aguinaldoDays,
    primaPct,
    proportional,
    startDate,
    endDate
  };
}

function calculateBenefits(input = {}) {
  const cfg = normalizeConfig(input);
  const dailyCentavos = cfg.salaryBasis === 'daily'
    ? cfg.salaryCentavos
    : Math.round(cfg.salaryCentavos / 30);
  const monthlyCentavos = cfg.salaryBasis === 'monthly'
    ? cfg.salaryCentavos
    : cfg.salaryCentavos * 30;

  const umaDailyCentavos = UMA_DAILY_CENTAVOS[cfg.umaYear];
  const period = computeYearWorkedDays(cfg.umaYear, cfg.proportional, cfg.startDate, cfg.endDate);

  // Aguinaldo (LFT Art. 87 + LISR Art. 93 XIV)
  // Compute in integer centavos: dailyCentavos * days * daysWorked / daysInYear
  const aguinaldoFullCentavos = Math.round(dailyCentavos * cfg.aguinaldoDays);
  const aguinaldoGrossCentavos = cfg.proportional
    ? Math.round((dailyCentavos * cfg.aguinaldoDays * period.daysWorked) / period.daysInYear)
    : aguinaldoFullCentavos;
  const aguinaldoExemptCapCentavos = AGUINALDO_EXEMPT_UMAS * umaDailyCentavos;
  const aguinaldoExemptCentavos = Math.min(aguinaldoGrossCentavos, aguinaldoExemptCapCentavos);
  const aguinaldoTaxableCentavos = aguinaldoGrossCentavos - aguinaldoExemptCentavos;

  // Vacaciones Dignas (LFT Art. 76 / 78) & Prima Vacacional (LFT Art. 80 + LISR Art. 93 XIV)
  const annualStatutoryDays = getStatutoryVacationDays(cfg.yearsService);
  const isFirstYearProportional = cfg.yearsService === 0;
  const effectiveVacDays = (cfg.proportional || isFirstYearProportional)
    ? Math.round((annualStatutoryDays * (period.daysWorked / period.daysInYear)) * 100) / 100
    : annualStatutoryDays;
  const vacationPayCentavos = (cfg.proportional || isFirstYearProportional)
    ? Math.round((dailyCentavos * annualStatutoryDays * period.daysWorked) / period.daysInYear)
    : Math.round(dailyCentavos * annualStatutoryDays);

  const primaGrossCentavos = Math.round((vacationPayCentavos * cfg.primaPct) / 100);
  const primaExemptCapCentavos = PRIMA_EXEMPT_UMAS * umaDailyCentavos;
  const primaExemptCentavos = Math.min(primaGrossCentavos, primaExemptCapCentavos);
  const primaTaxableCentavos = primaGrossCentavos - primaExemptCentavos;

  // Combined extra cash payouts (Aguinaldo + Prima Vacacional)
  const totalExtraGrossCentavos = aguinaldoGrossCentavos + primaGrossCentavos;
  const totalExtraExemptCentavos = aguinaldoExemptCentavos + primaExemptCentavos;
  const totalExtraTaxableCentavos = aguinaldoTaxableCentavos + primaTaxableCentavos;

  return {
    config: cfg,
    umaDailyCentavos,
    dailyCentavos,
    monthlyCentavos,
    period,
    aguinaldo: {
      days: cfg.aguinaldoDays,
      fullYearCentavos: aguinaldoFullCentavos,
      grossCentavos: aguinaldoGrossCentavos,
      exemptCapCentavos: aguinaldoExemptCapCentavos,
      exemptCentavos: aguinaldoExemptCentavos,
      taxableCentavos: aguinaldoTaxableCentavos
    },
    vacaciones: {
      yearsService: cfg.yearsService,
      annualStatutoryDays,
      effectiveDays: effectiveVacDays,
      continuousMinDays: Math.min(12, Math.floor(effectiveVacDays)),
      vacationPayCentavos,
      primaPct: cfg.primaPct,
      primaGrossCentavos,
      primaExemptCapCentavos,
      primaExemptCentavos,
      primaTaxableCentavos
    },
    totals: {
      extraGrossCentavos: totalExtraGrossCentavos,
      extraExemptCentavos: totalExtraExemptCentavos,
      extraTaxableCentavos: totalExtraTaxableCentavos
    }
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    UMA_DAILY_CENTAVOS,
    AGUINALDO_EXEMPT_UMAS,
    PRIMA_EXEMPT_UMAS,
    STATUTORY_AGUINALDO_DAYS,
    STATUTORY_PRIMA_PCT,
    VACATION_BRACKETS,
    isLeapYear,
    parseIsoDateUtc,
    isLawReviewDue,
    clampCentavos,
    mxnToCentavos,
    clampYears,
    getStatutoryVacationDays,
    computeYearWorkedDays,
    normalizeConfig,
    calculateBenefits
  };
}
