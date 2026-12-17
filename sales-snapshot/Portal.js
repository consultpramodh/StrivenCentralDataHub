/**
 * Classic Fireplace & BBQ Store — the reports site.
 *
 * One web app, four pages, one navigation:
 *   Overview         ?page=home (the default)  the headline of each report, and what needs attention
 *   Sales            ?page=sales               the Sales Snapshot (BWR_SalesSnapshot.js), with the site's navigation
 *   Pre-inspections  ?page=pre                 from the Striven reports behind the Pre-inspect Conversion Report
 *   Open balances    ?page=balances            read from the Hub tab DATA_OPEN_BALANCES
 *
 * Files in the Apps Script project: BWR_SalesSnapshot.gs, Portal.gs (this file) and Portal.html (the page).
 * This file holds the web app's only doGet. Nothing here writes to any sheet.
 */

const PORTAL = {
  PI_PROPS: ['PREINSPECT_URL', 'SALESORDER_URL', 'INSTALL_URL'], // Script Properties: the Striven report URLs
  PI_CACHE_SECS: 3600,                                         // portalKeepWarm refreshes it every 30 minutes
  // The Pre-inspect Conversion Report's rules (its CONFIG). Change them here and in that script together.
  PI_RULES: {
    striven: 'https://classicfireplace.striven.com',
    soType: 'Fireplace',               // only this Sales Order Type counts
    team: { colleen: 'Steve Trevor' }, // merge team members into one rep (lower-case match on name)
    stallDays: 30,                     // no approval this long after the visit = stalled
    beforeVisitDays: 60,               // an approval up to this many days before the visit counts as "already sold"
    quoteLookbackDays: 90,             // quotes created this many days before the visit (or later) count
    lostDays: 90,                      // quoted but no approval this long after the visit = lost
  },
  OB_TAB: 'DATA_OPEN_BALANCES',                                // in the Hub (BWR.SHEET_ID)
  CACHE_SECS: 900,                                             // open balances change once a day at most
  PAGES: [['home', 'Overview', 'Home'], ['sales', 'Sales', 'Sales'], ['pre', 'Pre-inspections', 'Pre-inspect'], ['balances', 'Open balances', 'Balances']],
  TITLE: 'Classic Fireplace & BBQ Store',
};

function doGet(e) {
  const p = (e && e.parameter) || {};
  const page = PORTAL.PAGES.some(x => x[0] === p.page) ? p.page : 'home';
  const urls = portalUrls_();
  if (page === 'sales') return bwrSalesPage_(e, portalNav_('sales', urls));

  const data = { page: page, urls: urls, today: bwrToday_() };
  if (page === 'home') {
    data.sales = portalTry_(portalSalesSummary_);
    data.pi = portalTry_(portalPreInspections_);
    data.ob = portalTry_(portalOpenBalances_);
  } else if (page === 'pre') {
    data.pi = portalTry_(portalPreInspections_);
  } else {
    data.ob = portalTry_(portalOpenBalances_);
  }
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  const html = HtmlService.createHtmlOutputFromFile('Portal').getContent()
    .replace('__PORTAL_DATA__', () => json)
    .replace('<!--NAV-->', () => portalNav_(page, urls));
  const name = PORTAL.PAGES.filter(x => x[0] === page)[0][1];
  return HtmlService.createHtmlOutput(html)
    .setTitle(name + ' | ' + PORTAL.TITLE)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/** A report that fails to load shows its error on its own card instead of breaking the whole site. */
function portalTry_(fn) {
  try { return fn(); } catch (err) { return { error: String(err && err.message || err) }; }
}

/** Links between pages. Apps Script pages run inside a frame, so every link opens in the top window. */
function portalUrls_() {
  const base = bwrSnapshotUrl_();
  const out = {};
  PORTAL.PAGES.forEach(x => { out[x[0]] = (base || '') + '?page=' + x[0]; });
  return out;
}

/** The site's top navigation, shared by every page (also put at the top of the Sales page). */
function portalNav_(active, urls) {
  const links = PORTAL.PAGES.map(x => '<a href="' + urls[x[0]] + '" target="_top"' + (x[0] === active ? ' class="on" aria-current="page"' : '') + '><span class="pn-f">' + x[1] + '</span><span class="pn-s">' + x[2] + '</span></a>').join('');
  return '<style>' +
    '.pn{position:relative;z-index:40;background:rgba(251,251,249,.92);-webkit-backdrop-filter:saturate(180%) blur(20px);backdrop-filter:saturate(180%) blur(20px);border-bottom:1px solid rgba(0,0,0,.08);font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Inter","Segoe UI",Roboto,Helvetica,Arial,sans-serif}' +
    '.pn-in{max-width:1240px;margin:0 auto;padding:0 28px;height:52px;display:flex;align-items:center;gap:28px}' +
    '.pn-logo{font-size:15px;font-weight:600;letter-spacing:-.01em;color:#1d1d1f;text-decoration:none;white-space:nowrap}' +
    '.pn-logo i{display:inline-block;width:9px;height:9px;border-radius:50%;background:#b8862b;margin-right:9px;vertical-align:1px}' +
    '.pn-links{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none}.pn-links::-webkit-scrollbar{display:none}' +
    '.pn-links a{font-size:14px;color:#424245;text-decoration:none;padding:7px 13px;border-radius:999px;white-space:nowrap;transition:background .15s,color .15s}' +
    '.pn-links a:hover{background:rgba(0,0,0,.05);color:#1d1d1f}' +
    '.pn-links a.on{background:#1d1d1f;color:#fff}' +
    '.pn-s{display:none}@media (max-width:520px){.pn-f{display:none}.pn-s{display:inline}}' +
    '@media (max-width:720px){.pn-in{padding:0 14px;gap:12px}.pn-logo span{display:none}.pn-links a{padding:7px 11px;font-size:13.5px}}' +
    'body.meet .pn{display:none}.jump .jbrand{display:none}' +
    '</style><nav class="pn" aria-label="Reports"><div class="pn-in"><a class="pn-logo" href="' + urls.home + '" target="_top"><i></i><span>Classic Fireplace</span></a>' +
    '<div class="pn-links">' + links + '</div></div></nav>';
}

/* =========================================================================
 * Sales: the few numbers the Overview needs, from the Sales Snapshot's saved numbers (no rebuild)
 * ========================================================================= */
function portalSalesSummary_() {
  const snap = bwrSnapshotData_(false);
  const m = snap.models['Whole company'] || snap.models[snap.views[0]];
  const fig = {};
  (m.figures || []).forEach(f => { fig[f.key] = { value: f.value, prev: f.prev, ly: f.lastYear === undefined ? null : f.lastYear }; });
  const t = m.targets && m.targets.total;
  return {
    cur: snap.cur, prev: snap.prev, updated: snap.updated, headline: m.headline && m.headline.title,
    approved: fig.approved || null, invoiced: fig.invoiced || null, quotes: fig.quotes || null, jobs: fig.jobs || null,
    target: t ? { month: m.targets.month, mtd: t.mtd, target: t.target, projected: t.projected, status: t.status } : null,
    chase: m.chase ? { n: m.chase.n, usd: m.chase.usd } : null,
  };
}

/* =========================================================================
 * Pre-inspections: straight from the three Striven reports the Pre-inspect Conversion Report script uses.
 * The server only fetches and trims; the page runs the same rules as that script's buildModel (see Portal.html),
 * so the period and sales rep filters answer instantly. The report URLs hold access keys: they live only in
 * Script Properties (PREINSPECT_URL, SALESORDER_URL, INSTALL_URL), never in this file.
 * ========================================================================= */
function portalPreInspections_(force) {
  const cache = CacheService.getScriptCache(), key = 'PORTAL_PI3';
  if (!force) {
    const hit = portalCacheGet_(cache, key);
    if (hit) return JSON.parse(hit);
  }
  const out = portalFetchPreInspections_();
  portalCachePut_(cache, key, JSON.stringify(out), PORTAL.PI_CACHE_SECS);
  return out;
}

/** Every 30 minutes (installed by portalSetup): fetches the reports so no visitor waits the ~10 seconds it takes. */
function portalKeepWarm() {
  const t = Date.now();
  const d = portalPreInspections_(true);
  console.log('portalKeepWarm: ' + d.pre.length + ' visits, ' + d.sos.length + ' orders, ' + d.inst.length + ' install tasks in ' + (Date.now() - t) + ' ms');
}

/** Run once from the editor after adding the three Script Properties. */
function portalSetup() {
  const props = PropertiesService.getScriptProperties();
  const missing = PORTAL.PI_PROPS.filter(k => !String(props.getProperty(k) || '').trim());
  if (missing.length) throw new Error('Add these Script Properties first (Project Settings → Script properties): ' + missing.join(', '));
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'portalKeepWarm').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('portalKeepWarm').timeBased().everyMinutes(30).create();
  portalKeepWarm();
}

function portalFetchPreInspections_() {
  const props = PropertiesService.getScriptProperties();
  const url = k => {
    const v = String(props.getProperty(k) || '').trim();
    if (!v) throw new Error('Script Property ' + k + ' is missing. Add the Striven report URL, then run portalSetup.');
    return v;
  };
  const pre = portalStriven_(url('PREINSPECT_URL'), 'pre-inspect');
  const allSos = portalStriven_(url('SALESORDER_URL'), 'sales order');
  const allInst = portalStriven_(url('INSTALL_URL'), 'install task');
  // Keep only what the rules can use: the pre-inspected customers' Fireplace orders, and the install tasks of those orders.
  const custKey = r => String(r.CustomerCustomerId || r.CustomerNumber || '');
  const custs = {}; pre.forEach(p => { custs[custKey(p)] = 1; });
  const pick = (o, f) => { const r = {}; f.forEach(k => { if (o[k] !== undefined && o[k] !== null && o[k] !== '') r[k] = o[k]; }); return r; };
  const sos = allSos.filter(o => o.Type === PORTAL.PI_RULES.soType && custs[custKey(o)])
    .map(o => pick(o, ['SalesRep', 'SalesOrderId', 'OrderDate', 'SONumber', 'SOName', 'ApprovedOn', 'SOStatus', 'CustomerNumber', 'CustomerCustomerId', 'SOTotal']));
  const soNums = {}; sos.forEach(o => { soNums[String(o.SONumber)] = 1; });
  const inst = allInst.filter(x => soNums[String(x.SalesOrderNumber)] ||
      (String(x.TaskName || '').match(/SO\s*#?\s*(\d{4,})/gi) || []).some(m => soNums[m.replace(/\D/g, '')]))
    .map(x => pick(x, ['TaskNumber', 'SalesOrderNumber', 'TaskName', 'TaskStatus', 'CompletionDate', 'StartDate', 'DueDate']));
  const reps = {}; allSos.forEach(o => { if (o.SalesRep) reps[o.SalesRep] = 1; });
  return {
    pre: pre.map(p => pick(p, ['Number', 'StartDate', 'AssignedTo', 'Status', 'RequestedBy', 'CustomerCustomerId', 'CustomerName', 'CustomerNumber'])),
    sos: sos, inst: inst, reps: Object.keys(reps), rules: PORTAL.PI_RULES,
    fetched: Utilities.formatDate(new Date(), BWR.TZ, "MMM d, h:mm a"),
  };
}

/** All pages of one Striven report. The error never includes the URL (it holds the access key). */
function portalStriven_(first, what) {
  let rows = [], next = first, guard = 0;
  while (next && guard++ < 50) {
    const res = UrlFetchApp.fetch(next, { muteHttpExceptions: true });
    if (res.getResponseCode() !== 200) throw new Error('The Striven ' + what + ' report did not answer (HTTP ' + res.getResponseCode() + ').');
    const j = JSON.parse(res.getContentText());
    rows = rows.concat(j.data || []);
    next = j.nextPage;
  }
  return rows;
}

/** A long string in the script cache, in 90 KB pieces (one cache entry holds at most 100 KB). */
function portalCachePut_(cache, key, str, secs) {
  const parts = {}; let n = 0;
  for (let i = 0; i < str.length; i += 90000) parts[key + '_' + (n++)] = str.slice(i, i + 90000);
  parts[key + '_N'] = String(n);
  try { cache.putAll(parts, secs); } catch (e) { console.log('portalCachePut_: ' + e.message); }
}
function portalCacheGet_(cache, key) {
  const n = Number(cache.get(key + '_N') || 0);
  if (!n) return '';
  const keys = []; for (let i = 0; i < n; i++) keys.push(key + '_' + i);
  const got = cache.getAll(keys);
  return keys.every(k => got[k] != null) ? keys.map(k => got[k]).join('') : '';
}

/* =========================================================================
 * Open balances: the Hub tab DATA_OPEN_BALANCES (refreshed from Striven's open balance report by the Hub)
 * ========================================================================= */
function portalOpenBalances_() {
  const cache = CacheService.getScriptCache(), key = 'PORTAL_OB';
  const hit = cache.get(key);
  if (hit) return JSON.parse(hit);
  const ss = SpreadsheetApp.openById(BWR.SHEET_ID);
  const t = portalTable_(ss, PORTAL.OB_TAB, ['Customer Name', 'Open Balance']);
  const keep = ['Fetched At', 'Customer Number', 'Customer Name', 'Transaction Type', 'Transaction Number', 'Transaction Amount',
    'Transaction Date', 'Open Balance', 'Created By', 'Transaction Memo'];
  const idx = keep.map(h => t.h.indexOf(h));
  const out = { h: keep, r: t.r.map(r => idx.map(i => i < 0 ? '' : r[i])) };
  try { cache.put(key, JSON.stringify(out), PORTAL.CACHE_SECS); } catch (e) { /* read again next time */ }
  return out;
}

/**
 * A tab as {h: header names, r: rows}, starting at the first row that holds every name in mustHave (report tabs often
 * have a title block above the table). Dates become yyyy-MM-dd text; empty trailing rows are dropped.
 */
function portalTable_(ss, name, mustHave) {
  const sh = ss.getSheetByName(name);
  if (!sh) throw new Error('Tab "' + name + '" not found.');
  const vals = sh.getDataRange().getValues();
  let at = -1;
  for (let i = 0; i < vals.length && at < 0; i++) {
    const row = vals[i].map(c => String(c).trim());
    if (mustHave.every(h => row.indexOf(h) >= 0)) at = i;
  }
  if (at < 0) throw new Error('Tab "' + name + '" has no header row with ' + mustHave.join(', ') + '.');
  const h = vals[at].map(c => String(c).trim());
  let width = h.length;
  while (width > 0 && !h[width - 1]) width--;
  const r = [];
  for (let i = at + 1; i < vals.length; i++) {
    const row = vals[i].slice(0, width).map(c => c instanceof Date ? Utilities.formatDate(c, BWR.TZ, 'yyyy-MM-dd') : c);
    if (row.some(c => c !== '' && c !== null)) r.push(row);
  }
  return { h: h.slice(0, width), r: r };
}
