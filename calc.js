'use strict';

// Single-engine adapter for mx-aguinaldo-vac backed by calculator-kit.
// Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
// All statutory amounts, exemptions, date spans, and seniority brackets run through
// CalculatorKit.createCalculatorEngine(CalculatorDescriptor) with BigInt HALF_UP precision.

const _CK = (typeof module === 'object' && module.exports)
  ? require('./calc-kit.js')
  : globalThis.CalculatorKit;
const _DESC = (typeof module === 'object' && module.exports)
  ? require('./calc-descriptor.js')
  : globalThis.CalculatorDescriptor;

if (!_CK || !_DESC) {
  throw new Error('mx-aguinaldo-vac: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
}

const _engine = _CK.createCalculatorEngine(_DESC);

const LAW_META = Object.freeze({
  region: _DESC.LAW_META.region,
  taxYear: _DESC.LAW_META.taxYear,
  effectiveFrom: _DESC.LAW_META.effectiveFrom,
  reviewDue: _DESC.LAW_META.reviewDue,
  authority: _DESC.LAW_META.authority,
  officialUrl: _DESC.LAW_META.officialUrl,
  timeZone: _DESC.LAW_META.timeZone
});

const UMA_DAILY_CENTAVOS = Object.freeze({
  2025: Number(_DESC.params.mx2025.umaDailyCentavos),
  2026: Number(_DESC.params.mx2026.umaDailyCentavos)
});

const AGUINALDO_EXEMPT_UMAS = 30;
const PRIMA_EXEMPT_UMAS = 15;
const STATUTORY_AGUINALDO_DAYS = 15;
const STATUTORY_PRIMA_PCT = 25;
const MAX_SALARY_CENTAVOS = 10_000_000_00; // $10,000,000.00 MXN
const MS_PER_DAY = 86_400_000;

const _LABEL_KEY_MAP = Object.freeze({
  '1-1': 'yr1',
  '2-2': 'yr2',
  '3-3': 'yr3',
  '4-4': 'yr4',
  '5-5': 'yr5',
  '6-10': 'yr6_10',
  '11-15': 'yr11_15',
  '16-20': 'yr16_20',
  '21-25': 'yr21_25',
  '26-30': 'yr26_30',
  '31-35': 'yr31_35'
});

const VACATION_BRACKETS = Object.freeze(
  _DESC.params.mx2026.vacBrackets
    .filter(row => Number(row.max) <= 35)
    .map(row => {
      const minYears = Math.max(1, Number(row.min));
      const maxYears = Number(row.max);
      return Object.freeze({
        minYears,
        maxYears,
        days: Number(row.days),
        labelKey: _LABEL_KEY_MAP[`${minYears}-${maxYears}`] || `yr${minYears}_${maxYears}`
      });
    })
);

function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function parseIsoDateUtc(isoStr) {
  const parsed = _CK.parseStrictIsoDate(isoStr);
  if (parsed.status !== 'ok') return null;
  return parsed.value.dayIndex * MS_PER_DAY;
}

function isLawReviewDue(now = new Date()) {
  const dueParsed = _CK.parseStrictIsoDate(LAW_META.reviewDue);
  if (dueParsed.status !== 'ok') return false;
  const d = now instanceof Date ? now : new Date(now);
  if (Number.isNaN(d.getTime())) return false;
  const todayDayIndex = Math.trunc(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) / MS_PER_DAY);
  return todayDayIndex >= dueParsed.value.dayIndex;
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

function evaluationDateForUmaYear(umaYear) {
  return Number(umaYear) === 2025 ? '2025-06-01' : '2026-06-01';
}

function formatTenths(num) {
  const s = Number(num).toFixed(1);
  return s.endsWith('.0') ? s.slice(0, -2) : s;
}

function getStatutoryVacationDays(completedYears) {
  const y = clampYears(completedYears, 1);
  const res = _engine.evaluate({
    salaryBasis: 'daily',
    salaryMxn: '0.00',
    yearsService: String(y),
    aguinaldoDays: '15',
    primaPct: '25',
    proportional: false,
    periodMode: 'dates',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    daysWorked: '365'
  }, { evaluationDate: '2026-06-01' });
  if (!res.actionsAllowed) return 12;
  return Number(res.snapshot.outputs.annualStatutoryDays);
}

function computeYearWorkedDays(umaYear, proportional, startDateStr, endDateStr) {
  const year = Number(umaYear) === 2025 ? 2025 : 2026;
  const daysInYear = isLeapYear(year) ? 366 : 365;
  if (!proportional) {
    return { year, daysInYear, daysWorked: daysInYear, ratio: 1 };
  }
  const yearStart = `${year}-01-01`;
  const yearEnd = `${year}-12-31`;
  const startP = _CK.parseStrictIsoDate(startDateStr);
  const endP = _CK.parseStrictIsoDate(endDateStr);
  const sObj = startP.status === 'ok' ? startP.value : _CK.parseStrictIsoDate(yearStart).value;
  const eObj = endP.status === 'ok' ? endP.value : _CK.parseStrictIsoDate(yearEnd).value;
  if (eObj.dayIndex < sObj.dayIndex) {
    return { year, daysInYear, daysWorked: 0, ratio: 0, invalidRange: true };
  }
  const ys = _CK.parseStrictIsoDate(yearStart).value;
  const ye = _CK.parseStrictIsoDate(yearEnd).value;
  const effStartIso = sObj.dayIndex < ys.dayIndex ? yearStart : sObj.iso;
  const effEndIso = eObj.dayIndex > ye.dayIndex ? yearEnd : eObj.iso;
  const span = _CK.computeDateSpan(effStartIso, effEndIso, { includeStart: true, includeEnd: true });
  if (span.status !== 'ok') {
    return { year, daysInYear, daysWorked: 0, ratio: 0, invalidRange: true };
  }
  const daysWorked = Number(span.value.activeDays);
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
  const startDate = _CK.parseStrictIsoDate(input.startDate).status === 'ok' ? String(input.startDate).trim() : defaultStart;
  const endDate = _CK.parseStrictIsoDate(input.endDate).status === 'ok' ? String(input.endDate).trim() : defaultEnd;
  const exactMonthly = salaryBasis === 'daily' &&
    Number.isSafeInteger(input.exactMonthly) &&
    input.exactMonthly >= 0 &&
    input.exactMonthly <= MAX_SALARY_CENTAVOS &&
    Math.round(input.exactMonthly / 30) === salaryCentavos
    ? input.exactMonthly
    : null;

  return {
    salaryBasis,
    salaryCentavos,
    exactMonthly,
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
  // Preserve exact monthly base when user toggled to Daily just to inspect daily rate (MX-AGUINALDO-VAC-P2-001).
  const evalBasis = cfg.exactMonthly !== null ? 'monthly' : cfg.salaryBasis;
  const evalSalaryCentavos = cfg.exactMonthly !== null ? cfg.exactMonthly : cfg.salaryCentavos;
  const evalDate = evaluationDateForUmaYear(cfg.umaYear);

  let kitStartDate = cfg.startDate;
  let kitEndDate = cfg.endDate;
  if (cfg.proportional) {
    const yearStart = `${cfg.umaYear}-01-01`;
    const yearEnd = `${cfg.umaYear}-12-31`;
    const sP = _CK.parseStrictIsoDate(cfg.startDate);
    const eP = _CK.parseStrictIsoDate(cfg.endDate);
    if (sP.status === 'ok' && eP.status === 'ok' && eP.value.dayIndex >= sP.value.dayIndex) {
      const ys = _CK.parseStrictIsoDate(yearStart).value.dayIndex;
      const ye = _CK.parseStrictIsoDate(yearEnd).value.dayIndex;
      const overlaps = eP.value.dayIndex >= ys && sP.value.dayIndex <= ye;
      if (overlaps) {
        kitStartDate = sP.value.dayIndex < ys ? yearStart : sP.value.iso;
        kitEndDate = eP.value.dayIndex > ye ? yearEnd : eP.value.iso;
      } else {
        return {
          ok: false,
          errorField: 'endDate',
          reason: 'date-outside-year',
          config: cfg,
          umaDailyCentavos: UMA_DAILY_CENTAVOS[cfg.umaYear],
          dailyCentavos: 0,
          monthlyCentavos: 0,
          period: { year: cfg.umaYear, daysInYear: 365, daysWorked: 0, ratio: 0 },
          aguinaldo: {
            days: cfg.aguinaldoDays,
            fullYearCentavos: 0,
            grossCentavos: 0,
            exemptCapCentavos: UMA_DAILY_CENTAVOS[cfg.umaYear] * AGUINALDO_EXEMPT_UMAS,
            exemptCentavos: 0,
            taxableCentavos: 0
          },
          vacaciones: {
            yearsService: cfg.yearsService,
            annualStatutoryDays: getStatutoryVacationDays(cfg.yearsService),
            effectiveDays: 0,
            continuousMinDays: 0,
            vacationPayCentavos: 0,
            primaPct: cfg.primaPct,
            primaGrossCentavos: 0,
            primaExemptCapCentavos: UMA_DAILY_CENTAVOS[cfg.umaYear] * PRIMA_EXEMPT_UMAS,
            primaExemptCentavos: 0,
            primaTaxableCentavos: 0
          },
          totals: {
            extraGrossCentavos: 0,
            extraExemptCentavos: 0,
            extraTaxableCentavos: 0
          }
        };
      }
    }
  }

  const res = _engine.evaluate({
    salaryBasis: evalBasis,
    salaryMxn: _CK.formatMinorToDecimalString(BigInt(evalSalaryCentavos), 2, '.'),
    yearsService: String(cfg.yearsService),
    aguinaldoDays: formatTenths(cfg.aguinaldoDays),
    primaPct: formatTenths(cfg.primaPct),
    proportional: cfg.proportional,
    periodMode: 'dates',
    startDate: kitStartDate,
    endDate: kitEndDate,
    daysWorked: '365'
  }, { evaluationDate: evalDate });

  if (!res.actionsAllowed) {
    return {
      ok: false,
      errorField: res.errorField || 'endDate',
      reason: res.reason || 'invalid-input',
      config: cfg,
      umaDailyCentavos: UMA_DAILY_CENTAVOS[cfg.umaYear],
      dailyCentavos: 0,
      monthlyCentavos: 0,
      period: { year: cfg.umaYear, daysInYear: 365, daysWorked: 0, ratio: 0 },
      aguinaldo: {
        days: cfg.aguinaldoDays,
        fullYearCentavos: 0,
        grossCentavos: 0,
        exemptCapCentavos: UMA_DAILY_CENTAVOS[cfg.umaYear] * AGUINALDO_EXEMPT_UMAS,
        exemptCentavos: 0,
        taxableCentavos: 0
      },
      vacaciones: {
        yearsService: cfg.yearsService,
        annualStatutoryDays: getStatutoryVacationDays(cfg.yearsService),
        effectiveDays: 0,
        continuousMinDays: 0,
        vacationPayCentavos: 0,
        primaPct: cfg.primaPct,
        primaGrossCentavos: 0,
        primaExemptCapCentavos: UMA_DAILY_CENTAVOS[cfg.umaYear] * PRIMA_EXEMPT_UMAS,
        primaExemptCentavos: 0,
        primaTaxableCentavos: 0
      },
      totals: {
        extraGrossCentavos: 0,
        extraExemptCentavos: 0,
        extraTaxableCentavos: 0
      }
    };
  }

  const out = res.snapshot.outputs;
  const daysInYear = Number(out.daysInYear);
  const daysWorked = Number(out.daysWorked);

  return {
    ok: true,
    ruleSetId: res.snapshot.ruleSetId,
    config: cfg,
    umaDailyCentavos: Number(out.umaDailyCentavos),
    dailyCentavos: Number(out.dailyCentavos),
    monthlyCentavos: Number(out.monthlyCentavos),
    period: {
      year: cfg.umaYear,
      daysInYear,
      daysWorked,
      ratio: daysInYear > 0 ? daysWorked / daysInYear : 0
    },
    aguinaldo: {
      days: cfg.aguinaldoDays,
      fullYearCentavos: Number(out.aguinaldoFullCentavos),
      grossCentavos: Number(out.aguinaldoGrossCentavos),
      exemptCapCentavos: Number(out.aguinaldoExemptCapCentavos),
      exemptCentavos: Number(out.aguinaldoExemptCentavos),
      taxableCentavos: Number(out.aguinaldoTaxableCentavos)
    },
    vacaciones: {
      yearsService: cfg.yearsService,
      annualStatutoryDays: Number(out.annualStatutoryDays),
      effectiveDays: Number(out.effectiveVacDaysHundredths) / 100,
      continuousMinDays: Number(out.continuousMinDays),
      vacationPayCentavos: Number(out.vacationPayCentavos),
      primaPct: cfg.primaPct,
      primaGrossCentavos: Number(out.primaGrossCentavos),
      primaExemptCapCentavos: Number(out.primaExemptCapCentavos),
      primaExemptCentavos: Number(out.primaExemptCentavos),
      primaTaxableCentavos: Number(out.primaTaxableCentavos)
    },
    totals: {
      extraGrossCentavos: Number(out.extraGrossCentavos),
      extraExemptCentavos: Number(out.extraExemptCentavos),
      extraTaxableCentavos: Number(out.extraTaxableCentavos)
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
