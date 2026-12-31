'use strict';

const el = id => document.getElementById(id);
const storageKey = 'mx-aguinaldo-vac.language';
const stateKey = 'mx-aguinaldo-vac.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  salaryBasis: 'monthly',
  salaryCentavos: 1_800_000, // $18,000.00 MXN/month ($600.00/day)
  umaYear: 2026,
  yearsService: 3,
  aguinaldoDays: 15,
  primaPct: 25,
  proportional: false,
  startDate: '2026-01-01',
  endDate: '2026-12-31'
});

let state = loadState();
let activeTab = 'calc';
let undoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 2000;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (undoBtn) {
    undoBtn.hidden = !options.canUndo;
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatMxn(centavos) {
  const mxn = centavos / 100;
  return '$' + mxn.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' MXN';
}

function formatMxnCompact(centavos) {
  const mxn = centavos / 100;
  return '$' + mxn.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDays(days) {
  return Number.isInteger(days) ? String(days) : days.toFixed(1).replace(/\.0$/, '');
}

function populateYearsSelect(t) {
  const sel = el('yearsSelect');
  const prev = state.yearsService;
  sel.innerHTML = '';
  sel.add(new Option(t.yearsZeroOpt, '0'));
  for (let y = 1; y <= 35; y++) {
    const d = getStatutoryVacationDays(y);
    const label = y === 1
      ? t.yearsOne
      : t.yearsMany.replaceAll('{y}', String(y)).replaceAll('{d}', String(d));
    sel.add(new Option(label, String(y)));
  }
  sel.value = String(Math.min(35, Math.max(0, prev)));
}

function renderLftTable(t, currentYears) {
  const tbody = el('lftTableBody');
  tbody.innerHTML = '';
  for (const row of VACATION_BRACKETS) {
    const tr = document.createElement('tr');
    const isMatch = currentYears >= row.minYears && currentYears <= row.maxYears;
    if (isMatch) tr.className = 'is-current';
    const tdYears = document.createElement('td');
    tdYears.textContent = t[row.labelKey] || `${row.minYears}`;
    const tdDays = document.createElement('td');
    tdDays.className = 'num';
    tdDays.textContent = t.kpiDaysUnit.replaceAll('{days}', String(row.days));
    const tdPrima = document.createElement('td');
    tdPrima.className = 'num';
    const equiv = (row.days * 0.25).toFixed(1).replace(/\.0$/, '');
    tdPrima.textContent = t.kpiDaysUnit.replaceAll('{days}', equiv);
    tr.append(tdYears, tdDays, tdPrima);
    tbody.append(tr);
  }
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'mx-aguinaldo-vac', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  populateYearsSelect(t);
  render();
}

function syncInputsFromState() {
  const mxn = +(state.salaryCentavos / 100).toFixed(2);
  const salEl = el('salaryInput');
  if (document.activeElement !== salEl) {
    salEl.value = String(mxn);
  }
  el('umaYearSelect').value = String(state.umaYear);
  el('yearsSelect').value = String(Math.min(35, Math.max(0, state.yearsService)));
  const aguiEl = el('aguiCustomInput');
  if (document.activeElement !== aguiEl) aguiEl.value = String(state.aguinaldoDays);
  const primaEl = el('primaCustomInput');
  if (document.activeElement !== primaEl) primaEl.value = String(state.primaPct);
  el('propToggle').checked = state.proportional;
  el('propDateFields').hidden = !state.proportional;
  const yearStart = `${state.umaYear}-01-01`;
  const yearEnd = `${state.umaYear}-12-31`;
  const sInput = el('startDateInput');
  const eInput = el('endDateInput');
  sInput.min = yearStart;
  sInput.max = yearEnd;
  eInput.min = yearStart;
  eInput.max = yearEnd;
  sInput.value = state.startDate;
  eInput.value = state.endDate;
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const res = calculateBenefits(state);
  state = res.config;

  // Law reviewDue warning bar (R130: open calculation retained, subtle yellow warning when past reviewDue)
  el('lawReviewBanner').hidden = !isLawReviewDue();

  // Tabs state
  document.querySelector('.workspace').dataset.activeTab = activeTab;
  for (const btn of document.querySelectorAll('.tab-btn')) {
    btn.setAttribute('aria-selected', String(btn.dataset.tab === activeTab));
  }

  // Basis toggle & chips
  for (const btn of document.querySelectorAll('[data-basis]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.basis === state.salaryBasis));
  }
  for (const btn of document.querySelectorAll('[data-agui]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.agui) === state.aguinaldoDays));
  }
  for (const btn of document.querySelectorAll('[data-prima]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.prima) === state.primaPct));
  }

  syncInputsFromState();

  const dateErrEl = el('propDateError');
  const copyBtn = el('copySummary');
  const printBtn = el('printBtn');
  if (dateErrEl) dateErrEl.hidden = res.ok !== false;
  if (copyBtn) copyBtn.disabled = res.ok === false;
  if (printBtn) printBtn.disabled = res.ok === false;

  if (res.ok === false) {
    el('propDaysNote').textContent = '';
    el('statusPill').textContent = t.statusPill
      .replaceAll('{year}', String(state.umaYear))
      .replaceAll('{uma}', '$' + (res.umaDailyCentavos / 100).toFixed(2));
    for (const id of ['heroOutput', 'kpiAguiVal', 'kpiVacVal', 'kpiPrimaVal', 'kpiTaxVal',
      'aguiGross', 'aguiExempt', 'aguiTaxable', 'vacDaysVal', 'vacPayVal',
      'primaGrossVal', 'primaExemptVal', 'primaTaxableVal']) {
      el(id).textContent = '—';
    }
    el('heroSub').textContent = '';
    el('kpiAguiSub').textContent = '';
    el('kpiVacSub').textContent = '';
    el('kpiPrimaSub').textContent = '';
    el('kpiTaxSub').textContent = '';
    el('salaryEquiv').textContent = '';
    renderLftTable(t, state.yearsService);
    return;
  }

  el('salaryEquiv').textContent = t.salaryEquiv
    .replaceAll('{daily}', formatMxnCompact(res.dailyCentavos))
    .replaceAll('{monthly}', formatMxnCompact(res.monthlyCentavos));

  if (state.proportional) {
    const pct = res.period.daysInYear > 0
      ? ((res.period.daysWorked / res.period.daysInYear) * 100).toFixed(1)
      : '0.0';
    el('propDaysNote').textContent = t.propDaysNote
      .replaceAll('{worked}', String(res.period.daysWorked))
      .replaceAll('{total}', String(res.period.daysInYear))
      .replaceAll('{pct}', pct);
  }

  // Hero & KPIs
  el('statusPill').textContent = t.statusPill
    .replaceAll('{year}', String(state.umaYear))
    .replaceAll('{uma}', '$' + (res.umaDailyCentavos / 100).toFixed(2));
  el('heroOutput').textContent = formatMxn(res.totals.extraGrossCentavos);
  el('heroSub').textContent = t.heroSub
    .replaceAll('{agui}', formatMxnCompact(res.aguinaldo.grossCentavos))
    .replaceAll('{prima}', formatMxnCompact(res.vacaciones.primaGrossCentavos));

  el('kpiAguiVal').textContent = formatMxnCompact(res.aguinaldo.grossCentavos);
  el('kpiAguiSub').textContent = t.kpiExemptSub.replaceAll('{amt}', formatMxnCompact(res.aguinaldo.exemptCentavos));

  const vacDaysStr = formatDays(res.vacaciones.effectiveDays);
  el('kpiVacVal').textContent = t.kpiDaysUnit.replaceAll('{days}', vacDaysStr);
  el('kpiVacSub').textContent = t.kpiVacSub.replaceAll('{amt}', formatMxnCompact(res.vacaciones.vacationPayCentavos));

  el('kpiPrimaVal').textContent = formatMxnCompact(res.vacaciones.primaGrossCentavos);
  el('kpiPrimaSub').textContent = t.kpiExemptSub.replaceAll('{amt}', formatMxnCompact(res.vacaciones.primaExemptCentavos));

  el('kpiTaxVal').textContent = formatMxnCompact(res.totals.extraTaxableCentavos);
  el('kpiTaxSub').textContent = t.kpiExemptSub.replaceAll('{amt}', formatMxnCompact(res.totals.extraExemptCentavos));

  // Breakdown cards
  el('aguiRuleSub').textContent = t.cardAguiSub.replaceAll('{cap}', formatMxnCompact(res.aguinaldo.exemptCapCentavos));
  el('aguiGross').textContent = formatMxn(res.aguinaldo.grossCentavos);
  el('aguiExempt').textContent = formatMxn(res.aguinaldo.exemptCentavos);
  el('aguiTaxable').textContent = formatMxn(res.aguinaldo.taxableCentavos);

  el('vacRuleSub').textContent = t.cardVacSub.replaceAll('{cap}', formatMxnCompact(res.vacaciones.primaExemptCapCentavos));
  el('vacDaysVal').textContent = t.kpiDaysUnit.replaceAll('{days}', vacDaysStr);
  el('vacPayVal').textContent = formatMxn(res.vacaciones.vacationPayCentavos);
  el('primaRowLabel').textContent = t.rowPrimaGross.replaceAll('{pct}', String(state.primaPct));
  el('primaGrossVal').textContent = formatMxn(res.vacaciones.primaGrossCentavos);
  el('primaExemptVal').textContent = formatMxn(res.vacaciones.primaExemptCentavos);
  el('primaTaxableVal').textContent = formatMxn(res.vacaciones.primaTaxableCentavos);

  renderLftTable(t, state.yearsService);
}

function commitChange(patch) {
  state = normalizeConfig({ ...state, ...patch });
  saveState();
  render();
}

// Language switching
language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

// Tabs
for (const btn of document.querySelectorAll('.tab-btn')) {
  btn.onclick = () => {
    activeTab = btn.dataset.tab;
    render();
  };
}

// Salary basis & input
el('basisMonthly').onclick = () => {
  if (state.salaryBasis === 'monthly') return;
  commitChange({ salaryBasis: 'monthly', salaryCentavos: state.exactMonthly ?? state.salaryCentavos * 30 });
};
el('basisDaily').onclick = () => {
  if (state.salaryBasis === 'daily') return;
  commitChange({ salaryBasis: 'daily', exactMonthly: state.salaryCentavos, salaryCentavos: Math.round(state.salaryCentavos / 30) });
};
el('salaryInput').oninput = e => {
  const mxn = Number(e.target.value);
  if (!Number.isFinite(mxn) || mxn < 0) return;
  commitChange({ exactMonthly: null, salaryCentavos: mxnToCentavos(mxn, state.salaryCentavos) });
};
el('salaryInput').onblur = () => syncInputsFromState();
el('salaryDown').onclick = () => {
  const step = state.salaryBasis === 'daily' ? 5000 : 100000;
  commitChange({ exactMonthly: null, salaryCentavos: Math.max(0, state.salaryCentavos - step) });
};
el('salaryUp').onclick = () => {
  const step = state.salaryBasis === 'daily' ? 5000 : 100000;
  commitChange({ exactMonthly: null, salaryCentavos: state.salaryCentavos + step });
};

for (const btn of document.querySelectorAll('[data-salary-preset]')) {
  btn.onclick = () => {
    const monthlyMxn = Number(btn.dataset.salaryPreset);
    const centavos = state.salaryBasis === 'daily'
      ? Math.round((monthlyMxn * 100) / 30)
      : monthlyMxn * 100;
    commitChange({ exactMonthly: null, salaryCentavos: centavos });
  };
}

el('umaYearSelect').onchange = e => {
  const y = Number(e.target.value) === 2025 ? 2025 : 2026;
  commitChange({
    umaYear: y,
    startDate: `${y}-01-01`,
    endDate: `${y}-12-31`
  });
};

el('yearsSelect').onchange = e => {
  const y = Number(e.target.value);
  if (y === 0 && !state.proportional) {
    el('advancedDates').open = true;
    commitChange({ yearsService: 0, proportional: true });
    return;
  }
  commitChange({ yearsService: y });
};

for (const btn of document.querySelectorAll('[data-agui]')) {
  btn.onclick = () => commitChange({ aguinaldoDays: Number(btn.dataset.agui) });
}
el('aguiCustomInput').oninput = e => {
  const val = Number(e.target.value);
  if (Number.isFinite(val) && val >= 1) commitChange({ aguinaldoDays: val });
};
el('aguiCustomInput').onblur = () => syncInputsFromState();

for (const btn of document.querySelectorAll('[data-prima]')) {
  btn.onclick = () => commitChange({ primaPct: Number(btn.dataset.prima) });
}
el('primaCustomInput').oninput = e => {
  const val = Number(e.target.value);
  if (Number.isFinite(val) && val >= 0) commitChange({ primaPct: val });
};
el('primaCustomInput').onblur = () => syncInputsFromState();

el('propToggle').onchange = e => commitChange({ proportional: e.target.checked });
el('startDateInput').onchange = e => commitChange({ startDate: e.target.value });
el('endDateInput').onchange = e => commitChange({ endDate: e.target.value });

// Copy helper with execCommand fallback (R189)
async function copyTextWithFallback(text, okMsg, failMsg) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(okMsg);
      return;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? okMsg : failMsg);
  } catch {
    showToast(failMsg);
  }
}

el('copySummary').onclick = () => {
  const t = messages[currentLang()];
  const res = calculateBenefits(state);
  if (res.ok === false) return;
  const yrLabel = state.yearsService === 0 ? t.yearsZeroOpt : String(state.yearsService);
  const summary = t.summaryTemplate
    .replaceAll('{year}', String(state.umaYear))
    .replaceAll('{monthly}', formatMxn(res.monthlyCentavos))
    .replaceAll('{daily}', formatMxnCompact(res.dailyCentavos))
    .replaceAll('{years}', yrLabel)
    .replaceAll('{aguiDays}', formatDays(res.aguinaldo.days))
    .replaceAll('{aguiGross}', formatMxn(res.aguinaldo.grossCentavos))
    .replaceAll('{aguiExempt}', formatMxnCompact(res.aguinaldo.exemptCentavos))
    .replaceAll('{aguiTaxable}', formatMxnCompact(res.aguinaldo.taxableCentavos))
    .replaceAll('{vacDays}', formatDays(res.vacaciones.effectiveDays))
    .replaceAll('{vacPay}', formatMxn(res.vacaciones.vacationPayCentavos))
    .replaceAll('{primaPct}', String(res.vacaciones.primaPct))
    .replaceAll('{primaGross}', formatMxn(res.vacaciones.primaGrossCentavos))
    .replaceAll('{primaExempt}', formatMxnCompact(res.vacaciones.primaExemptCentavos))
    .replaceAll('{primaTaxable}', formatMxnCompact(res.vacaciones.primaTaxableCentavos))
    .replaceAll('{totalGross}', formatMxn(res.totals.extraGrossCentavos))
    .replaceAll('{totalExempt}', formatMxnCompact(res.totals.extraExemptCentavos))
    .replaceAll('{totalTaxable}', formatMxnCompact(res.totals.extraTaxableCentavos));
  copyTextWithFallback(summary, t.copied, t.copyFailed);
};

el('printBtn').onclick = () => {
  if (typeof window.print === 'function') window.print();
};

el('sampleBtn').onclick = () => {
  undoSnapshot = { ...state };
  commitChange({ ...DEFAULT_STATE, salaryBasis: 'monthly', salaryCentavos: 24_000_00, yearsService: 4, aguinaldoDays: 15, primaPct: 25, proportional: false });
  showToast(messages[currentLang()].sampleLoaded, { canUndo: true, durationMs: 3600 });
};

el('resetBtn').onclick = () => {
  undoSnapshot = { ...state };
  commitChange({ ...DEFAULT_STATE });
  showToast(messages[currentLang()].resetDone, { canUndo: true, durationMs: 3600 });
};

if (undoBtn) {
  undoBtn.onclick = () => {
    if (!undoSnapshot) return;
    const prev = undoSnapshot;
    undoSnapshot = null;
    commitChange(prev);
    toast.classList.remove('show');
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  };
}

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    copyTextWithFallback(summary, t.shareCopied, t.shareFailed);
  };
}

translate();
