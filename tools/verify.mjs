import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const { APP_LANGS, messages, detectLanguage } = createRequire(import.meta.url)('../locales.js');
const calc = createRequire(import.meta.url)('../calc.js');
const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('manual update instructions require a visible update control', () => {
  const page = read('index.html');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('(A)-class MX-only es + en languages, complete labels and primary fallback', () => {
  assert.deepEqual(APP_LANGS, ['es', 'en']);
  assert.deepEqual(Object.keys(messages).sort(), ['en', 'es']);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages.en)) assert.ok(t[field]?.trim(), lang + ' ' + field);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field], lang + ' ' + field);
  }
  assert.equal(detectLanguage(['es-MX', 'en-US']), 'es');
  assert.equal(detectLanguage(['es-419']), 'es');
  assert.equal(detectLanguage(['en-GB', 'es']), 'en');
  assert.equal(detectLanguage(['pl-PL', 'es']), 'en');
  assert.equal(detectLanguage(['zh-TW', 'es']), 'en');
  assert.equal(detectLanguage([], 'es-MX'), 'es');
});

test('LAW_META, reviewDue check, Vacaciones Dignas, Aguinaldo & ISR exemption math', () => {
  assert.equal(calc.LAW_META.region, 'MX');
  assert.equal(calc.LAW_META.taxYear, '2025-2026');
  assert.ok(calc.LAW_META.authority && calc.LAW_META.officialUrl);
  assert.equal(calc.isLawReviewDue(new Date('2026-12-28T00:00:00Z')), false);
  assert.equal(calc.isLawReviewDue(new Date('2027-02-01T00:00:00Z')), true);
  assert.equal(calc.isLawReviewDue(new Date('2027-06-01T00:00:00Z')), true);

  // LFT Art. 76 Vacaciones Dignas progression
  assert.equal(calc.getStatutoryVacationDays(1), 12);
  assert.equal(calc.getStatutoryVacationDays(2), 14);
  assert.equal(calc.getStatutoryVacationDays(3), 16);
  assert.equal(calc.getStatutoryVacationDays(4), 18);
  assert.equal(calc.getStatutoryVacationDays(5), 20);
  assert.equal(calc.getStatutoryVacationDays(6), 22);
  assert.equal(calc.getStatutoryVacationDays(10), 22);
  assert.equal(calc.getStatutoryVacationDays(11), 24);
  assert.equal(calc.getStatutoryVacationDays(15), 24);
  assert.equal(calc.getStatutoryVacationDays(16), 26);
  assert.equal(calc.getStatutoryVacationDays(21), 28);
  assert.equal(calc.getStatutoryVacationDays(26), 30);
  assert.equal(calc.getStatutoryVacationDays(31), 32);

  // Full year calculation: $18,000 MXN/month = $600/day (60,000 centavos), 3 yrs, 15d Aguinaldo, 25% Prima, UMA 2026 ($117.31)
  const r2026 = calc.calculateBenefits({
    salaryBasis: 'monthly',
    salaryCentavos: 1_800_000,
    umaYear: 2026,
    yearsService: 3,
    aguinaldoDays: 15,
    primaPct: 25,
    proportional: false
  });
  assert.equal(r2026.dailyCentavos, 60000);
  assert.equal(r2026.aguinaldo.grossCentavos, 900000); // $9,000.00
  assert.equal(r2026.aguinaldo.exemptCapCentavos, 351930); // 30 * $117.31 = $3,519.30
  assert.equal(r2026.aguinaldo.exemptCentavos, 351930);
  assert.equal(r2026.aguinaldo.taxableCentavos, 548070);
  assert.equal(r2026.aguinaldo.exemptCentavos + r2026.aguinaldo.taxableCentavos, r2026.aguinaldo.grossCentavos);

  assert.equal(r2026.vacaciones.annualStatutoryDays, 16);
  assert.equal(r2026.vacaciones.vacationPayCentavos, 960000); // 16 * $600 = $9,600.00
  assert.equal(r2026.vacaciones.primaGrossCentavos, 240000); // 25% * $9,600 = $2,400.00
  assert.equal(r2026.vacaciones.primaExemptCapCentavos, 175965); // 15 * $117.31 = $1,759.65
  assert.equal(r2026.vacaciones.primaExemptCentavos, 175965);
  assert.equal(r2026.vacaciones.primaTaxableCentavos, 64035);
  assert.equal(r2026.vacaciones.primaExemptCentavos + r2026.vacaciones.primaTaxableCentavos, r2026.vacaciones.primaGrossCentavos);
  assert.equal(r2026.totals.extraExemptCentavos + r2026.totals.extraTaxableCentavos, r2026.totals.extraGrossCentavos);

  // UMA 2025 ($113.14/day) & small salary fully below exempt cap
  const r2025Low = calc.calculateBenefits({
    salaryBasis: 'daily',
    salaryCentavos: 20000, // $200/day
    umaYear: 2025,
    yearsService: 1,
    aguinaldoDays: 15,
    primaPct: 25
  });
  assert.equal(r2025Low.aguinaldo.grossCentavos, 300000); // $3,000 <= $3,394.20 (30 * 113.14)
  assert.equal(r2025Low.aguinaldo.taxableCentavos, 0);
  assert.equal(r2025Low.vacaciones.primaGrossCentavos, 60000); // 25% * 12 * 200 = $600 <= $1,697.10
  assert.equal(r2025Low.vacaciones.primaTaxableCentavos, 0);

  // Date.UTC() proportional calculation: July 1 – Dec 31, 2026 = 184 days / 365 days
  const prop = calc.computeYearWorkedDays(2026, true, '2026-07-01', '2026-12-31');
  assert.equal(prop.daysInYear, 365);
  assert.equal(prop.daysWorked, 184);
  const propRes = calc.calculateBenefits({
    salaryBasis: 'daily',
    salaryCentavos: 50000,
    umaYear: 2026,
    yearsService: 0,
    aguinaldoDays: 15,
    primaPct: 25,
    proportional: true,
    startDate: '2026-07-01',
    endDate: '2026-12-31'
  });
  assert.equal(propRes.aguinaldo.grossCentavos, Math.round((50000 * 15 * 184) / 365));
  assert.equal(propRes.aguinaldo.exemptCentavos + propRes.aguinaldo.taxableCentavos, propRes.aguinaldo.grossCentavos);

  // Boundary guards (0, negative, NaN)
  assert.equal(calc.clampCentavos(-100), 0);
  assert.equal(calc.clampCentavos(NaN, 500), 500);
  const zeroRes = calc.calculateBenefits({ salaryCentavos: 0 });
  assert.equal(zeroRes.totals.extraGrossCentavos, 0);
});

test('one portable file with same version, full license, and strict external whitelist', () => {
  const html = read('offline.html');
  assert.equal(html, offlineHTML(), 'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  const release = read('version.js').trim().match(/^const RELEASE = '(v(?:\d{3}|[1-9]\d{3,}))';$/)?.[1];
  assert.ok(release, 'Unrecognized version.js');
  assert.ok(html.includes(read('version.js').trim()));
  const homeUrlRe = /^https:\/\/peterkuo\.github\.io\/webApps\/?$/;
  const feedbackUrlRe = /^https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?/;
  const staticHtml = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, m => m.slice(0, m.indexOf('>') + 1))
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
  const badRefs = [];
  for (const m of staticHtml.matchAll(/<([a-zA-Z][\w:-]*)\b([^>]*)>/g)) {
    const tag = m[1].toLowerCase();
    for (const am of m[2].matchAll(/\b(href|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/gi)) {
      const val = (am[2] ?? am[3] ?? am[4] ?? '').trim();
      if (!val || val.startsWith('#') || val.startsWith('data:') || val.startsWith('blob:')) continue;
      if (tag === 'a' && am[1].toLowerCase() === 'href' && (homeUrlRe.test(val) || feedbackUrlRe.test(val))) continue;
      badRefs.push(`${tag}[${am[1]}=${val}]`);
    }
  }
  assert.deepEqual(badRefs, [], 'Unexpected external/local href or src in offline.html');
  assert.doesNotMatch(staticHtml, /google-site-verification/i);
  assert.doesNotMatch(html, /goatcounter/i);
  assert.match(html, /id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer"/);
  assert.match(html, /id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?app=[^"&]+&amp;lang=en"/);
  const indexHtml = read('index.html');
  assert.match(indexHtml, /data-region="MX"/);
  const fbVerMatch = /https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?[^"'<>]*?(?:\?|&amp;|&)v=(v\d{3,})/.exec(indexHtml);
  if (fbVerMatch) assert.equal(fbVerMatch[1], release, 'feedback ?v= must match version.js (R142)');
  assert.match(indexHtml, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="moreApps"[\s\S]*?<\/dialog>/);
  assert.doesNotMatch(indexHtml.replace(/<dialog\b[\s\S]*?<\/dialog>/, ''), /id="moreApps"|https:\/\/peterkuo\.github\.io\/webApps\//);
  assert.doesNotMatch(read('style.css'), /@import\b|url\(/i);
  assert.match(indexHtml, /href="\.\/offline\.html" download=/);
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), {
    document: {
      addEventListener(type, fn) { if (type === 'keydown') keydown = fn; },
      getElementById(id) { assert.equal(id, 'offline'); return { click() { calls++; } }; }
    }
  });
  for (const [ctrlKey, metaKey] of [[false, true], [true, false], [false, false]]) {
    keydown({ ctrlKey, metaKey, key: 's', cancelable: true, preventDefault() {} });
  }
  assert.equal(calls, 2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url), url);
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

test('Help distinguishes browser and installed updates from fixed offline files', () => {
  const page = read('index.html');
  const file = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.match(page, /id="update"[\s\S]*?data-text="browserUpdates"[\s\S]*?id="offline"[\s\S]*?data-text="downloadHelp"/);
  assert.match(file, /data-text="fixedVersion"/);
  assert.doesNotMatch(file, /data-text="updates"|serviceWorker|location\.reload|id="offline"|id="update"|\bfetch\(/);
  for (const t of Object.values(messages)) {
    for (const key of ['checking', 'latest', 'updated', 'updateFailed', 'checkUpdate']) assert.ok(t[key]?.trim());
    assert.ok(t.updates.includes(t.checkUpdate) && t.downloadHelp.includes('HTML'));
    assert.ok(t.updates && t.browserUpdates && t.updates !== t.browserUpdates && t.fixedVersion.includes('HTML'));
  }
  assert.match(page, /<dialog\b(?:(?!<\/dialog>)[\s\S])*id="update"/);
});

test('a download keeps the blank HTML for the displayed release', async () => {
  const file = read('offline.html');
  for (const match of [true, false]) {
    const link = { href: './offline.html' };
    const urls = [];
    runInNewContext(read('version.js') + '\n' + read('download.js'), {
      document: { getElementById: () => link, addEventListener() {} },
      installedMode: true, window: { caches: {} }, navigator: { serviceWorker: { ready: Promise.resolve({ scope: 'https://example.org/app/' }) } },
      caches: {
        match: async (url, options) => {
          assert.equal(options.cacheName, 'webapp:https://example.org/app/:manual');
          return new Response(match ? file : file.replace(read('version.js').trim(), "const RELEASE = 'other';"));
        }
      },
      URL: { createObjectURL(blob) { urls.push(blob); return 'blob:snapshot'; } }
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(link.href, match ? 'blob:snapshot' : './offline.html');
    if (match) assert.equal(await urls[0].text(), file);
  }
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match: async () => version(installed),
    addAll: async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = {
    registration: { scope: 'https://example.org/app/' },
    addEventListener(type, fn) { events[type] = fn; }, skipWaiting() {}, clients: { claim() {} }
  };
  runInNewContext(read('sw.js'), {
    self, Request: class {},
    caches: { open: async () => cache, keys: async () => ['webapp:https://example.org/other/:manual'] },
    fetch: async url => { calls.push(url); return version(online); }
  });
  let ready;
  const event = { waitUntil(p) { ready = p; }, ports: [{ postMessage: n => replies.push(n) }] };
  for (const stage of ['install', 'activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2, 3, 4]) {
    events.message({ ...event, data: 'check-and-update' });
    await ready;
  }
  assert.deepEqual(calls, ['./version.js', './version.js', 'install', './version.js', 'install']);
  assert.deepEqual(replies, [2, 3, null]);
  assert.equal(installed, 3);
});

test('only a click checks for updates and active input focus prevents a reload', async () => {
  for (const busy of [false, true]) {
    let checks = 0, reloads = 0;
    const hint = { dataset: { text: 'browserUpdates' } };
    const elements = { update: {}, updateStatus: { dataset: {} }, language: { addEventListener() {} } };
    const document = {
      documentElement: { lang: 'en' },
      visibilityState: 'visible',
      activeElement: busy ? { tagName: 'INPUT' } : null,
      getElementById: id => elements[id],
      querySelector: q => q === '[data-text="browserUpdates"]' ? hint : q === 'dialog' ? { open: true } : null
    };
    const active = {
      postMessage(message, [port]) {
        assert.equal(message, 'check-and-update');
        checks++;
        port.postMessage(10);
      }
    };
    const navigator = { standalone: true, serviceWorker: { controller: active, register: async () => ({}), ready: Promise.resolve({ active }) } };
    runInNewContext(read('site.js'), {
      document, navigator, messages, RELEASE: 'v009',
      matchLanguage: () => null, URLSearchParams, MessageChannel, setTimeout, clearTimeout,
      location: { protocol: 'https:', search: '', reload: () => reloads++ }
    });
    assert.equal(hint.dataset.text, 'updates');
    assert.equal(hint.textContent, messages.en.updates);
    assert.equal(checks, 0);
    await elements.update.onclick();
    assert.equal(checks, 1);
    assert.equal(reloads, busy ? 0 : 1);
    assert.equal(elements.updateStatus.textContent, messages.en.updated);
  }
});

test('reserve extra space below the top inset', () => {
  assert.match(read('index.html'), /viewport-fit=cover/);
  const css = read('style.css');
  assert.match(css, /calc\(env\(safe-area-inset-top,\s*0px\) \+ var\(--top-gap\)\)/);
  assert.match(css, /--top-gap:\s*[1-9]\d*px/);
});

test('localized public directory names cover all 18 languages', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  assert.deepEqual(Object.keys(names).sort(),
    'en zh-TW zh-CN ja ko es pt fr de it ru tr ar hi bn id vi th'.split(' ').sort());
  validateDirectoryNames(names, 'mx-aguinaldo-vac');
});

test('browser launches advance independently from installed windows, including offline retries', async () => {
  const scope = 'https://example.org/app/';
  const events = {}, state = { manual: 1, browser: 1 };
  let online = 2, checks = 0, broken = false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key => ({
      match: async () => version(state[mode(key)]),
      addAll: async () => { if (broken) throw Error('offline'); state[mode(key)] = online; }
    }),
    match: async (file, { cacheName }) => new Response('<head></head><script src="./app.js"></script>' + state[mode(cacheName)])
  };
  const self = { registration: { scope }, addEventListener(k, fn) { events[k] = fn; } };
  runInNewContext(read('sw.js'), {
    self, caches, Request: class {}, Response, URL, setTimeout, clearTimeout,
    fetch: async () => { checks++; return version(online); }
  });
  async function open(search) {
    let result;
    events.fetch({ request: { url: scope + search, mode: 'navigate', method: 'GET' }, respondWith(p) { result = p; } });
    return (await result).text();
  }
  assert.match(await open('?lang=es'), /navigator.standalone/);
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 0);
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 1);
  online = 3; broken = true;
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 2);
  broken = false;
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 2);
  assert.match(await open('?__launch=browser'), /__assets=browser.*3$/);
  assert.deepEqual(state, { manual: 1, browser: 3 });
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/mx-aguinaldo-vac/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location: new URL(url), navigator: { onLine: online }, window: { self, top: frame ? {} : self },
      document, fetch: (u, options) => { hits.push([new URL(u), options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length, 0);
    document.visibilityState = 'visible';
    for (let i = 0; i < 2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=es&room=private#private', 'index.html']) {
    const hits = simulate(entry + suffix);
    assert.equal(hits.length, 1);
    const [[u, options]] = hits;
    assert.equal(u.origin + u.pathname, 'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()], ['p', 't', 'rnd']);
    assert.equal(u.searchParams.get('p'), '/mx-aguinaldo-vac/');
    assert.equal(u.searchParams.get('t'), 'mx-aguinaldo-vac');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.referrerPolicy, 'origin');
  }
  for (const addr of ['file:///mx-aguinaldo-vac/index.html', 'http://localhost/mx-aguinaldo-vac/',
    'https://example.org/mx-aguinaldo-vac/', entry + 'other.html', entry + 'offline.html', entry + 'nested/']) {
    assert.equal(simulate(addr).length, 0);
  }
  assert.equal(simulate(entry, false).length, 0);
  assert.equal(simulate(entry, true, true).length, 0);
});

test('history stays on demand, separate from offline files and automatic upgrades', () => {
  const page = read('index.html'), worker = read('sw.js');
  assert.match(page, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="versions"[\s\S]*?<\/dialog>/);
  assert.match(page, /src="\.\/versions\.js"/);
  assert.ok(worker.includes("'./versions.js'"));
  assert.doesNotMatch(worker, /\.\/history\//);
  assert.doesNotMatch(read('offline.html'), /id="versions"|\.\/history\/|src="\.\/versions\.js"/);
  for (const t of Object.values(messages)) {
    for (const key of ['pastTitle', 'pastCurrent', 'pastHint', 'openPast', 'savePast', 'pastAll',
      'pastLoading', 'pastEmpty', 'pastUnavailable']) assert.ok(t[key]?.trim(), key);
  }
});

test('archive index is complete, newest first, with isolated, fixed, licensed copies', () => {
  const rows = JSON.parse(read('history/index.json'));
  const blocked = JSON.parse(read('tools/blocked-versions.json'));
  assert.ok(Array.isArray(rows) && Array.isArray(blocked));
  const files = ['index.json'];
  let previous = Infinity;
  for (const version of blocked) assert.match(version, /^v\d{3,}$/);
  for (const { version, date, commit } of rows) {
    assert.match(version, /^v\d{3,}$/);
    assert.ok(!blocked.includes(version), version + ' is blocked');
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(commit, /^[0-9a-f]{40}$/);
    const number = Number(version.slice(1));
    assert.ok(number > 0 && number < previous);
    previous = number;
    const file = version + '.html';
    files.push(file);
    const html = read('history/' + file);
    assert.ok(html.includes("const RELEASE = '" + version + "';"));
    assert.match(html, /Content-Security-Policy.*default-src 'none'/);
    assert.match(html, /MIT License/);
    assert.doesNotMatch(html, /serviceWorker|goatcounter|sessionStorage|\bfetch\s*\(/i);
    for (const call of html.matchAll(/(?:localStorage\.\w+|indexedDB\.open)\((.*)/g)) {
      assert.ok(call[1].startsWith("'archive:mx-aguinaldo-vac:" + version + ":' + "), file);
    }
  }
  assert.deepEqual(readdirSync('history').sort(), files.sort());
});

test('archive builder refuses networked, unlicensed or unsupported storage copies', () => {
  const html = read('offline.html'), license = read('LICENSE');
  const version = html.match(/const RELEASE = '(v\d+)';/)[1];
  assert.match(fixedHTML(html, version, license), /Content-Security-Policy/);
  assert.throws(() => fixedHTML(html.replace('</body>', '<script>fetch(url)</script></body>'), version, license));
  assert.throws(() => fixedHTML(html, version, ''));
  assert.throws(() => fixedHTML(html.replace('</body>', '<script>localStorage.clear()</script></body>'), version, license));
});

test('preview server allows every local asset referenced by index.html and sw.js', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) files.add(url);
  for (const f of files) {
    if (f === './') continue;
    const rel = f.replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel), 'preview.mjs must allow ' + rel);
  }
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  const dialogFormCloseIds = new Set(
    [...html.matchAll(/<form[^>]*method="dialog"[^>]*>[\s\S]*?<\/form>/gi)]
      .flatMap(m => [...m[0].matchAll(/<button\b[^>]*\bid="([^"]+)"/gi)].map(b => b[1]))
  );
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    if (dialogFormCloseIds.has(id)) continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wired = new RegExp(`(['"\`#])${escaped}\\b`).test(scripts);
    assert.ok(wired, `Orphan <${tag} id="${id}"> in index.html is never referenced by any script`);
  }
});

test('calculator-kit single-engine parity, reviewDue 2027-01-15, P2-001 exactMonthly, and date guards', () => {
  const ck = createRequire(import.meta.url)('../calc-kit.js');
  const desc = createRequire(import.meta.url)('../calc-descriptor.js');
  const oracles = JSON.parse(read('tools/oracles/index.json'));
  const engine = ck.createCalculatorEngine(desc);

  // Strict LAW-SPEC reviewDue (never extended beyond 2027-01-15)
  assert.equal(calc.LAW_META.reviewDue, '2027-01-15');
  assert.equal(calc.isLawReviewDue(new Date('2027-01-14T00:00:00Z')), false);
  assert.equal(calc.isLawReviewDue(new Date('2027-01-15T00:00:00Z')), true);

  // All independent Oracle cases match compiled engine directly
  for (const oc of oracles.cases) {
    const res = engine.evaluate(oc.input, { evaluationDate: oc.evaluationDate });
    assert.equal(res.actionsAllowed, true, oc.id);
    for (const [k, v] of Object.entries(oc.expected)) {
      const got = typeof res.snapshot.outputs[k] === 'bigint'
        ? res.snapshot.outputs[k].toString()
        : res.snapshot.outputs[k];
      assert.equal(got, v, `${oc.id} ${k}`);
    }
  }

  // MX-AGUINALDO-VAC-P2-001: 18001 and 18000 monthly <-> daily round-trip preserves exactMonthly
  for (const monthlyMxn of [18001, 18000]) {
    const baseCentavos = monthlyMxn * 100;
    let st = calc.normalizeConfig({ salaryBasis: 'monthly', salaryCentavos: baseCentavos });
    for (let round = 0; round < 2; round++) {
      const baseRes = calc.calculateBenefits(st);
      st = calc.normalizeConfig({
        ...st,
        salaryBasis: 'daily',
        exactMonthly: st.salaryCentavos,
        salaryCentavos: Math.round(st.salaryCentavos / 30)
      });
      const dailyRes = calc.calculateBenefits(st);
      assert.equal(dailyRes.monthlyCentavos, baseCentavos);
      assert.equal(dailyRes.totals.extraGrossCentavos, baseRes.totals.extraGrossCentavos);
      st = calc.normalizeConfig({
        ...st,
        salaryBasis: 'monthly',
        salaryCentavos: st.exactMonthly ?? st.salaryCentavos * 30
      });
      assert.equal(st.salaryCentavos, baseCentavos);
      assert.equal(st.exactMonthly, null);
    }
  }

  // Corrupt/mismatched exactMonthly is ignored safely
  const badExact = calc.normalizeConfig({ salaryBasis: 'daily', salaryCentavos: 70000, exactMonthly: 1800100 });
  assert.equal(badExact.exactMonthly, null);

  // Storage backward compatibility (v001 state without exactMonthly loads losslessly & rollback preserves fields)
  const v1State = {
    salaryBasis: 'monthly',
    salaryCentavos: 2400000,
    umaYear: 2026,
    yearsService: 4,
    aguinaldoDays: 15,
    primaPct: 25,
    proportional: false,
    startDate: '2026-01-01',
    endDate: '2026-12-31'
  };
  const upgraded = calc.normalizeConfig(v1State);
  assert.equal(upgraded.salaryCentavos, 2400000);
  assert.equal(upgraded.exactMonthly, null);
  const edited = calc.normalizeConfig({ ...upgraded, yearsService: 6, aguinaldoDays: 20 });
  const rolledBack = calc.normalizeConfig(JSON.parse(JSON.stringify(edited)));
  assert.equal(rolledBack.yearsService, 6);
  assert.equal(rolledBack.aguinaldoDays, 20);
  assert.equal(calc.calculateBenefits(rolledBack).vacaciones.annualStatutoryDays, 22);

  // Reversed and out-of-year proportional dates retract calculation cleanly (never silent 0)
  const reversed = calc.calculateBenefits({
    salaryBasis: 'daily',
    salaryCentavos: 50000,
    umaYear: 2026,
    proportional: true,
    startDate: '2026-08-01',
    endDate: '2026-07-01'
  });
  assert.equal(reversed.ok, false);
  assert.equal(reversed.reason, 'non-positive-span');

  const outsideYear = calc.calculateBenefits({
    salaryBasis: 'daily',
    salaryCentavos: 50000,
    umaYear: 2026,
    proportional: true,
    startDate: '2025-01-01',
    endDate: '2025-12-31'
  });
  assert.equal(outsideYear.ok, false);
  assert.equal(outsideYear.reason, 'date-outside-year');

  // Script order includes calc-kit.js and calc-descriptor.js before calc.js
  const idx = read('index.html');
  assert.ok(idx.indexOf('./calc-kit.js') < idx.indexOf('./calc-descriptor.js'));
  assert.ok(idx.indexOf('./calc-descriptor.js') < idx.indexOf('./calc.js'));
  assert.ok(read('offline.html').includes('CalculatorDescriptor'));
});
