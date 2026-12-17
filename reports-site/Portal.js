/**
 * Classic Fireplace & BBQ Store — the reports site.
 *
 * One web app, four pages, one navigation. The site loads once: the menu stays at the top, and pages switch in the
 * browser without going back to the server. doGet sends only what is already in the cache (never waits on Striven or
 * a sheet); the page asks for anything missing with portalLoad, and keeps the last copy it saw so it can show it at
 * once next time.
 *
 *   Overview         ?page=home (the default)  the headline of each report, and what needs attention
 *   Sales            ?page=sales               the Sales Snapshot page, from the numbers its own project saves in the Hub
 *   Pre-inspections  ?page=pre                 from the Striven reports behind the Pre-inspect Conversion Report
 *   Open balances    ?page=balances            Striven's open balance report (the Hub tab DATA_OPEN_BALANCES if Striven is down)
 *
 * Its own Apps Script project ("Reports"), separate from the Sales Snapshot project, which keeps running as it is.
 * Files: Portal.gs (this file), Portal.html (the site's page) and SalesPage.gs (the Sales Snapshot's page, made by
 * tools/make-sales-page.js from sales-snapshot/BWR_SalesSnapshot.js).
 *
 * Read only: nothing here writes to any sheet or runs a sync. It reads what other scripts keep up to date:
 *   Hub BWR_SNAPSHOT        the Sales Snapshot's numbers (rebuilt nightly by the Sales Snapshot project)
 *   Hub BWR_PROFILES        its customer profiles (for the customer lookup on the Sales page)
 *   Hub DATA_OPEN_BALANCES  a copy of Striven's open balance report: only used when Striven cannot be reached
 *   Striven reports         pre-inspects, sales orders and install tasks (the Pre-inspect Conversion Report's three),
 *                           and the open balance report (its URL from the Hub's private tab OPEN_BALANCE_PRIVATE_CONFIG)
 */

const PORTAL = {
  HUB_ID: '13OKw69We9tsIWzEQwNOl4aAHh11qrsICSOt781O2upU',     // Striven Central Data Hub
  TZ: 'America/Toronto',
  URL_PROP: 'PORTAL_URL',                                      // optional: this web app's /exec link, for links between pages
  SALES: {
    snapTab: 'BWR_SNAPSHOT', profilesTab: 'BWR_PROFILES', profileBuckets: 200, // as in the Sales Snapshot (BWR)
    cacheSecs: 21600,                                          // portalKeepWarm reads the Hub again every 30 minutes
    links: { order: 'https://classicfireplace.striven.com/next/crm#/sales-orders/{id}',
      customer: 'https://classicfireplace.striven.com/CRM/AccountDashboard.aspx?AccountID={id}' },
  },
  PI_PROPS: ['PREINSPECT_URL', 'SALESORDER_URL', 'INSTALL_URL'], // Script Properties: the Striven report URLs
  PI_CACHE_SECS: 21600,                                        // portalKeepWarm refreshes it every 30 minutes; kept 6 h in case a refresh fails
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
  OB_TAB: 'DATA_OPEN_BALANCES',                                // in the Hub
  CACHE_SECS: 21600,                                           // open balances: portalKeepWarm reads Striven again every 30 minutes
  PAGES: [['home', 'Overview', 'Home'], ['sales', 'Sales', 'Sales'], ['pre', 'Pre-inspections', 'Pre-inspect'], ['balances', 'Open balances', 'Balances']],
  TITLE: 'Classic Fireplace & BBQ Store',
};

function doGet(e) {
  const p = (e && e.parameter) || {};
  const page = PORTAL.PAGES.some(x => x[0] === p.page) ? p.page : 'home';
  const urls = portalUrls_();
  // The Sales Snapshot page on its own (no shared menu): the fallback when it cannot run inside the site.
  if (page === 'sales' && p.full) return portalSalesPage_(e, portalNav_('sales', urls));

  // Only what the cache already holds, as JSON text spliced in as is: no sheet read, no Striven fetch, no re-parse.
  const parts = {
    page: JSON.stringify(page), urls: JSON.stringify(urls), view: JSON.stringify(String(p.view || '')), meet: p.meet ? 'true' : 'false',
    today: JSON.stringify(Utilities.formatDate(new Date(), PORTAL.TZ, 'yyyy-MM-dd')),
    sales: portalCached_('sales') || 'null', pi: portalCached_('pi') || 'null', ob: portalCached_('ob') || 'null',
  };
  if (page === 'sales') parts.salesPage = JSON.stringify(portalCachedSalesPage_(p.view, !!p.meet) || null);
  const json = ('{' + Object.keys(parts).map(k => JSON.stringify(k) + ':' + parts[k]).join(',') + '}').replace(/</g, '\\u003c');
  const html = HtmlService.createHtmlOutputFromFile('Portal').getContent()
    .replace('__PORTAL_DATA__', () => json)
    .replace('<div id="pn-slot">__PORTAL_NAV__</div>', () => portalNav_(page, urls));   // a text marker: Apps Script drops HTML comments from files
  const name = PORTAL.PAGES.filter(x => x[0] === page)[0][1];
  return HtmlService.createHtmlOutput(html)
    .setTitle(name + ' | ' + PORTAL.TITLE)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/**
 * Called by the page (google.script.run) for one report it does not have yet, or to refresh one.
 * kind: 'sales' (the Overview's numbers), 'pi', 'ob', or 'salesPage' (the Sales Snapshot page, as HTML).
 * Returns JSON text, not an object: Apps Script hands a long string back much faster than a large object.
 */
function portalLoad(kind, view, meet) {
  try {
    if (kind === 'sales') return portalSalesSummaryJson_(false);
    if (kind === 'pi') return JSON.stringify(portalPreInspections_(false));
    if (kind === 'ob') return JSON.stringify(portalOpenBalances_(false));
    if (kind === 'salesPage') return JSON.stringify(portalSalesHtml_(view, !!meet));
    return JSON.stringify({ error: 'Unknown report: ' + kind });
  } catch (err) {
    return JSON.stringify({ error: String(err && err.message || err) });
  }
}

/** A report's JSON text if the cache holds it, else ''. Never reads a sheet or Striven. */
function portalCached_(kind) {
  try {
    const cache = CacheService.getScriptCache();
    if (kind === 'sales') return cache.get('PORTAL_SALES_SUM') || '';
    if (kind === 'pi') return portalCacheGet_(cache, 'PORTAL_PI3');
    if (kind === 'ob') return portalCacheGet_(cache, 'PORTAL_OB3');
  } catch (e) { /* the page will ask for it */ }
  return '';
}

/** A report that fails to load shows its error on its own card instead of breaking the whole site. */
function portalTry_(fn) {
  try { return fn(); } catch (err) { return { error: String(err && err.message || err) }; }
}

/** Links between pages. Apps Script pages run inside a frame, so every link opens in the top window. */
function portalUrls_() {
  let base = PropertiesService.getScriptProperties().getProperty(PORTAL.URL_PROP) || '';
  if (!base) try { base = ScriptApp.getService().getUrl() || ''; } catch (e) { base = ''; }
  const out = {};
  PORTAL.PAGES.forEach(x => { out[x[0]] = (base || '') + '?page=' + x[0]; });
  return out;
}

/** The site's top navigation, shared by every page (also put at the top of the Sales page). */
function portalNav_(active, urls) {
  const links = PORTAL.PAGES.map(x => '<a href="' + urls[x[0]] + '" data-pg="' + x[0] + '" target="_top"' + (x[0] === active ? ' class="on" aria-current="page"' : '') + '><span class="pn-f">' + x[1] + '</span><span class="pn-s">' + x[2] + '</span></a>').join('');
  return '<style>' +
    '.pn{position:-webkit-sticky;position:sticky;top:0;z-index:40;background:rgba(251,251,249,.92);-webkit-backdrop-filter:saturate(180%) blur(20px);backdrop-filter:saturate(180%) blur(20px);border-bottom:1px solid rgba(0,0,0,.08);font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Inter","Segoe UI",Roboto,Helvetica,Arial,sans-serif}' +
    '.pn-in{max-width:1240px;margin:0 auto;padding:0 28px;height:52px;display:flex;align-items:center;gap:28px}' +
    '.pn-logo{font-size:15px;font-weight:600;letter-spacing:-.01em;color:#1d1d1f;text-decoration:none;white-space:nowrap}' +
    '.pn-logo i{display:inline-block;width:9px;height:9px;border-radius:50%;background:#b8862b;margin-right:9px;vertical-align:1px}' +
    '.pn-links{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none}.pn-links::-webkit-scrollbar{display:none}' +
    '.pn-links a{font-size:14px;color:#424245;text-decoration:none;padding:7px 13px;border-radius:999px;white-space:nowrap;transition:background .15s,color .15s}' +
    '.pn-links a:hover{background:rgba(0,0,0,.05);color:#1d1d1f}' +
    '.pn-links a.on{background:#1d1d1f;color:#fff}' +
    '.pn-s{display:none}@media (max-width:520px){.pn-f{display:none}.pn-s{display:inline}}' +
    '@media (max-width:720px){.pn-in{padding:0 14px;gap:12px}.pn-logo span{display:none}.pn-links a{padding:7px 11px;font-size:13.5px}}' +
    '.pn-st{margin-left:auto;flex:none;font-size:12.5px;color:#6e6e73;white-space:nowrap;display:flex;align-items:center;gap:7px}' +
    '.pn-st i{width:7px;height:7px;border-radius:50%;background:#1f7a4d;flex:none}.pn-st.busy i{background:#b8862b;animation:pnp 1s ease-in-out infinite}' +
    '@keyframes pnp{50%{opacity:.25}}@media (max-width:720px){.pn-st span{display:none}}' +
    'body.meet .pn{display:none}.jump .jbrand{display:none}' +
    '</style><nav class="pn" aria-label="Reports"><div class="pn-in"><a class="pn-logo" href="' + urls.home + '" data-pg="home" target="_top"><i></i><span>Classic Fireplace</span></a>' +
    '<div class="pn-links">' + links + '</div><span class="pn-st" id="pn-st" aria-live="polite"></span></div></nav>';
}

/* =========================================================================
 * Sales: the Sales Snapshot's page and numbers. The Sales Snapshot project builds the numbers every night and saves a
 * copy in the Hub tab BWR_SNAPSHOT; this project reads that copy (and keeps it in its own cache), never rebuilds it.
 * ========================================================================= */
function portalSnapshot_(force) {
  const cache = CacheService.getScriptCache(), key = 'PORTAL_SNAP';
  let json = force ? '' : portalCacheGet_(cache, key);
  if (!json) {
    const sh = SpreadsheetApp.openById(PORTAL.HUB_ID).getSheetByName(PORTAL.SALES.snapTab);
    if (!sh || sh.getLastRow() < 2) throw new Error('The Hub has no Sales Snapshot numbers yet (tab ' + PORTAL.SALES.snapTab + '). Run bwrRefreshSnapshot() in the Sales Snapshot project.');
    json = sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues().filter(r => r[1] !== '')
      .sort((a, b) => a[0] - b[0]).map(r => String(r[1])).join('');
    portalCachePut_(cache, key, json, PORTAL.SALES.cacheSecs);
  }
  return JSON.parse(json);
}

/** ?page=sales&full=1: the Sales Snapshot's own page (SalesPage.gs) as a page of its own, with this site's navigation. */
function portalSalesPage_(e, navHtml) {
  const p = (e && e.parameter) || {};
  let html;
  try { html = portalSalesHtml_(p.view, !!p.meet); }
  catch (err) {
    return HtmlService.createHtmlOutput('<!DOCTYPE html><html><body style="margin:0;font-family:-apple-system,Segoe UI,Roboto,sans-serif">' + navHtml +
      '<p style="max-width:720px;margin:48px auto;padding:0 24px;color:#7a1f14">' + String(err.message).replace(/</g, '&lt;') + '</p></body></html>')
      .setTitle('Sales | ' + PORTAL.TITLE).addMetaTag('viewport', 'width=device-width, initial-scale=1');
  }
  return HtmlService.createHtmlOutput(html.replace('<body>', () => '<body>' + navHtml))
    .setTitle('Sales | ' + PORTAL.TITLE).addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/**
 * The Sales Snapshot page as one HTML text, with the saved numbers spliced in as JSON text (no parse and re-stringify
 * of the large snapshot). Inside the site it is shown in a frame under the menu; the site passes it google.script.
 */
function portalSalesHtml_(view, meet) {
  const cache = CacheService.getScriptCache();
  let json = portalCacheGet_(cache, 'PORTAL_SNAP');
  if (!json) { portalSnapshot_(true); json = portalCacheGet_(cache, 'PORTAL_SNAP'); }
  if (!json) throw new Error('The Sales Snapshot numbers could not be read from the Hub.');
  return portalSalesWrap_(json, view, meet);
}
/** The same, but only from the cache ('' when it is not there yet). */
function portalCachedSalesPage_(view, meet) {
  try {
    const json = portalCacheGet_(CacheService.getScriptCache(), 'PORTAL_SNAP');
    return json ? portalSalesWrap_(json, view, meet) : '';
  } catch (e) { return ''; }
}
function portalSalesWrap_(json, view, meet) {
  const opts = JSON.stringify({ view: String(view || ''), meet: !!meet, links: PORTAL.SALES.links }).replace(/</g, '\\u003c');
  const snap = '(function (s, o) { s.start = s.views.indexOf(o.view) >= 0 ? o.view : s.views[0]; s.meet = o.meet; s.links = o.links; return s; })(' +
    json.replace(/</g, '\\u003c') + ', ' + opts + ')';
  return SALES_PAGE_HTML.replace('__SNAPSHOT_JSON__', () => snap);
}

/* The Sales page's customer lookup calls these two by name (google.script.run). They read the profiles the Sales
 * Snapshot project saves nightly in the Hub tab BWR_PROFILES (Key | Part | Json), as its own functions do. */
function bwrFindCustomers(q) {
  const X = JSON.parse(portalLong_('BWR_CPX') || 'null');
  if (!X) return { error: 'Customer profiles are not in the Hub yet: run bwrBuildProfiles() in the Sales Snapshot project.' };
  q = String(q || '').trim().toLowerCase();
  if (q.length < 2) return { list: [] };
  const byNum = X.numbers[q.replace(/^#|^so\s*/, '')], words = q.split(/\s+/);
  return { list: X.index.filter(r => r[0] === byNum || words.every(w => String(r[1]).toLowerCase().indexOf(w) >= 0)).slice(0, 12), built: X.built };
}
function bwrCustomerProfile(key) {
  key = String(key);
  let h = 0; for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) | 0;  // the Sales Snapshot's bucket hash
  const all = JSON.parse(portalLong_('BWR_CP' + (Math.abs(h) % PORTAL.SALES.profileBuckets)) || '{}');
  return all[key] ? { p: all[key], links: PORTAL.SALES.links } : { error: 'That customer was not found. Profiles are rebuilt every night.' };
}
/** One saved profile piece from BWR_PROFILES, kept in this project's cache for an hour. */
function portalLong_(key) {
  const cache = CacheService.getScriptCache(), ck = 'PORTAL_' + key;
  const hit = portalCacheGet_(cache, ck);
  if (hit) return hit;
  const sh = SpreadsheetApp.openById(PORTAL.HUB_ID).getSheetByName(PORTAL.SALES.profilesTab);
  if (!sh || sh.getLastRow() < 2) return '';
  const keys = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues(), at = [];
  keys.forEach((r, i) => { if (String(r[0]) === key) at.push(i + 2); });
  if (!at.length) return '';
  const str = sh.getRange(at[0], 2, at[at.length - 1] - at[0] + 1, 2).getValues().sort((a, b) => a[0] - b[0]).map(r => String(r[1])).join('');
  portalCachePut_(cache, ck, str, 3600);
  return str;
}

/* =========================================================================
 * Sales: the few numbers the Overview needs
 * ========================================================================= */
function portalSalesSummaryJson_(force) {
  const cache = CacheService.getScriptCache();
  const hit = force ? '' : cache.get('PORTAL_SALES_SUM');
  if (hit) return hit;
  const json = JSON.stringify(portalSalesSummary_(force));
  try { cache.put('PORTAL_SALES_SUM', json, PORTAL.SALES.cacheSecs); } catch (e) { /* computed again next time */ }
  return json;
}
function portalSalesSummary_(force) {
  const snap = portalSnapshot_(!!force);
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

/** Every 30 minutes (installed by portalSetup): reads every report into the cache so no visitor waits (~15 seconds). */
function portalKeepWarm() {
  const t = Date.now();
  try { portalSalesSummaryJson_(true); } catch (e) { console.log('portalKeepWarm: Sales numbers not read (' + e.message + ')'); }
  let ob = null;
  try { ob = portalOpenBalances_(true); } catch (e) { console.log('portalKeepWarm: open balances not read (' + e.message + ')'); }
  const d = portalPreInspections_(true);
  console.log('portalKeepWarm: ' + d.pre.length + ' visits, ' + d.sos.length + ' orders, ' + d.inst.length + ' install tasks' +
    (ob ? ', ' + ob.r.length + ' open balance rows' : '') + ' in ' + (Date.now() - t) + ' ms');
}

/** Run once from the editor after adding the three Script Properties: starts the 30-minute refresh. */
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
    fetched: Utilities.formatDate(new Date(), PORTAL.TZ, "MMM d, h:mm a"),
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
 * Open balances: Striven's open balance report, read straight from Striven every 30 minutes (portalKeepWarm), like
 * the pre-inspections. Its URL holds an access key, so it is never in this file: it comes from this project's Script
 * Property STRIVEN_OPEN_BALANCE_REPORT_URL if set, otherwise from the Hub's private tab OPEN_BALANCE_PRIVATE_CONFIG
 * (the same place the Open Balance weekly email reads it). If Striven cannot be reached, the Hub tab
 * DATA_OPEN_BALANCES is used instead, and the page says how old it is.
 * ========================================================================= */
const PORTAL_OB = {
  URL_PROP: 'STRIVEN_OPEN_BALANCE_REPORT_URL',
  PRIVATE_TAB: 'OPEN_BALANCE_PRIVATE_CONFIG',
  KEEP: ['Fetched At', 'Customer Number', 'Customer Name', 'Transaction Type', 'Transaction Number', 'Transaction Amount',
    'Transaction Date', 'Open Balance', 'Created By', 'Transaction Memo'],
  // Striven's field for each column above ('' = filled in here)
  FIELDS: ['', 'CustomerNumber', 'CustomerName', 'TransactionType', 'TransactionNumber', 'TransactionAmount',
    'TransactionDate', 'OpenBalance', 'CreatedBy', 'TransactionMemo'],
};

function portalOpenBalances_(force) {
  const cache = CacheService.getScriptCache(), key = 'PORTAL_OB3';
  const hit = force ? '' : portalCacheGet_(cache, key);
  if (hit) return JSON.parse(hit);
  let out;
  try {
    out = portalOpenBalancesFromStriven_();
  } catch (e) {
    console.log('Open balances: Striven not read (' + e.message + '), using the Hub tab ' + PORTAL.OB_TAB);
    out = portalOpenBalancesFromHub_();
    out.liveError = String(e.message || e).slice(0, 200);
  }
  portalCachePut_(cache, key, JSON.stringify(out), PORTAL.CACHE_SECS);
  return out;
}

function portalOpenBalanceUrl_() {
  const prop = String(PropertiesService.getScriptProperties().getProperty(PORTAL_OB.URL_PROP) || '').trim();
  if (prop) return prop;
  const sh = SpreadsheetApp.openById(PORTAL.HUB_ID).getSheetByName(PORTAL_OB.PRIVATE_TAB);
  if (sh && sh.getLastRow() >= 2) {
    const rows = sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues();
    for (const r of rows) if (String(r[0] || '').trim() === PORTAL_OB.URL_PROP) return String(r[1] || '').trim();
  }
  return '';
}

function portalOpenBalancesFromStriven_() {
  const url = portalOpenBalanceUrl_();
  if (!url) throw new Error('No open balance report URL (Script Property ' + PORTAL_OB.URL_PROP + ' or the Hub tab ' + PORTAL_OB.PRIVATE_TAB + ').');
  if (!/^https:\/\/api\.striven\.com\//i.test(url)) throw new Error('The open balance report URL is not a Striven report link.');
  const data = portalStriven_(url, 'open balance');
  if (data.length && data[0].OpenBalance === undefined) throw new Error('The Striven report has no OpenBalance field.');
  const now = Utilities.formatDate(new Date(), PORTAL.TZ, "yyyy-MM-dd'T'HH:mm:ss");
  return {
    h: PORTAL_OB.KEEP, src: 'striven', fetched: now,
    r: data.map(row => PORTAL_OB.FIELDS.map(f => f ? (row[f] == null ? '' : row[f]) : now)),
  };
}

function portalOpenBalancesFromHub_() {
  const t = portalTable_(SpreadsheetApp.openById(PORTAL.HUB_ID), PORTAL.OB_TAB, ['Customer Name', 'Open Balance']);
  const idx = PORTAL_OB.KEEP.map(h => t.h.indexOf(h));
  return { h: PORTAL_OB.KEEP, src: 'hub', r: t.r.map(r => idx.map(i => i < 0 ? '' : r[i])) };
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
    const row = vals[i].slice(0, width).map(c => c instanceof Date ? Utilities.formatDate(c, PORTAL.TZ, 'yyyy-MM-dd') : c);
    if (row.some(c => c !== '' && c !== null)) r.push(row);
  }
  return { h: h.slice(0, width), r: r };
}
