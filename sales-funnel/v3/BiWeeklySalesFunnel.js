/**
 * Bi-weekly Sales Funnel Report — Classic Fireplace & BBQ Store
 * ----------------------------------------------------------------------------
 * Lives in the Striven Central Data Hub Apps Script project.
 * Pulls sales orders, install tasks and invoices from the Striven REST API,
 * keeps them in BWR_* sheets, and emails a bi-weekly report:
 *   A. This period vs last: quotes created, approved, installed, invoiced
 *   B. Funnel (last 90 days): customers quoted -> approved -> installed -> invoiced
 *   C. Timing (SLA): quote->approved, approved->installed, installed->invoiced
 *   D. Exceptions to chase
 *
 * Entry points
 *   bwrSelfTest()      Run first. Checks credentials, lists task types, one-day searches.
 *   bwrSetup()         One-time. Creates sheets and triggers.
 *   bwrSync()          Daily trigger (1 AM). Resumable: also performs the first backfill.
 *   bwrWeeklyCheck()   Weekly trigger (Monday 7 AM). Sends only on report Mondays.
 *   bwrPreviewReport() Builds the current report and emails it to you only.
 *   bwrRefreshDashboard() Rebuilds the BWR_DASHBOARD tab (also runs after every sync and every report).
 *
 * Script Properties used
 *   CLIENT_ID, CLIENT_SECRET                   (already set in the Hub)
 *   BWR_INSTALL_TASK_TYPE_IDS                  e.g. "12" or "12,15" (see bwrSelfTest output)
 *   BWR_RECIPIENTS                             comma-separated emails
 *   BWR_INSTALL_ORDER_TYPES                    optional; comma-separated order type names that always need an
 *                                              install (e.g. "Install,Gas Install"). Approved orders of these types
 *                                              with NO install task are flagged under "no install booked".
 *
 * Version 3 (2026-12-01) — v2 plus the BWR_DASHBOARD tab; see sales-funnel/CHANGELOG.md
 *
 * Project settings: time zone must be America/Toronto (Striven returns company-time dates).
 */

const BWR = {
  TZ: 'America/Toronto',
  API: 'https://api.striven.com',
  PROPS: { clientId: 'CLIENT_ID', clientSecret: 'CLIENT_SECRET' }, // same names the Hub's BiWeeklySales script uses
  SHEET_ID: '13OKw69We9tsIWzEQwNOl4aAHh11qrsICSOt781O2upU', // Striven Central Data Hub
  BACKFILL_DAYS: 180,       // first sync goes back this far
  RESCAN_DAYS: 3,           // every sync re-reads the last few days to catch late edits
  FUNNEL_DAYS: 90,          // funnel cohort and timing window
  PERIOD_DAYS: 14,
  ANCHOR_PERIOD_END: '2026-12-13', // a Sunday; report periods are 14-day blocks ending on Sundays aligned to this
  PAGE_SIZE: 100,
  BATCH: 10,                // parallel requests per UrlFetchApp.fetchAll batch
  SCAN_CHUNK_DAYS: 5,       // days scanned per parallel batch
  // Run budget. Google Workspace allows 30-minute executions (the Hub's first run lasted 1,802 s before it was stopped),
  // so the default is 25 min. Set Script Property BWR_MAX_RUN_MIN to 5 on a consumer account (6-minute limit).
  MAX_RUN_MS: 25 * 60 * 1000,
  INVOICE_RECHECK_DAYS: 7,  // a Full order whose final invoice could not be found is retried this often
  INVOICE_REFRESH_DAYS: 7,  // how often open (not fully invoiced) orders are re-read in case invoicing didn't bump LastUpdated
  INVOICE_REFRESH_LOOKBACK: 180, // ...limited to orders approved within this many days
  DETAIL_MAX_FAILS: 3,      // a record whose detail fetch fails this many runs in a row is parked (NeedsDetail = 'FAILED')
  SANITY_DAY_MAX: 400,      // a one-day "created"/"status changed" search above this means Striven ignored the filter: stop, don't page
  SANITY_UPDATED_MAX: 3000, // same for one-day "last updated" searches, which can legitimately spike on bulk edits
  // Filters confirmed against the live API on 2026-12-01 (bwrDiagnoseFilters):
  //   sales orders: DateCreatedRange, LastUpdatedDateRange, StatusChangedTo + StatusChangedDateRange all work.
  //   tasks: DateCreatedRange and LastUpdatedDateRange work; type and status-change filters are IGNORED,
  //   so task searches are date-only and install types are picked out of the rows (each row carries Type and Status).
  STATUS: { INCOMPLETE: 18, QUOTED: 19, PENDING: 20, DECLINED: 21, APPROVED: 22, CANCELED: 23, LOST: 24, IN_PROGRESS: 25, COMPLETED: 27 },
  TASK: { OPEN: 48, DONE: 50, CANCELED: 51, ON_HOLD: 68 },
  INVOICE_STATUS: { NO: 167, PARTIAL: 168, FULL: 169 },
  INVOICE_VOIDED: 161,
  INSTALL_FIELD: /install(ation)?\s*status/i,
  INSTALL_DONE_TEXT: /completely done/i,
  TARGETS: { quoteToApproved: 14, approvedToInstalled: 21, installedToInvoiced: 3, quoteStale: 30 },
  SHEETS: { orders: 'BWR_ORDERS', tasks: 'BWR_TASKS', state: 'BWR_STATE', report: 'BWR_REPORT', dashboard: 'BWR_DASHBOARD', usage: 'API_USAGE_LOG' },
  DASH_TREND_PERIODS: 13,   // two-week periods shown in the dashboard trend (13 = ~6 months, the backfill depth)
  DATASET_KEY: 'BWR_SALES_FUNNEL',
};

const BWR_ORDER_COLS = ['SOId', 'Number', 'Name', 'Type', 'Store', 'Rep', 'CustomerId', 'Customer', 'Total',
  'StatusId', 'Status', 'InvoiceStatusId', 'DateCreated', 'ApprovedDate', 'InvoicedDate', 'LastUpdated', 'IsChangeOrder', 'ParentId', 'StoreSource', 'DetailSyncedAt', 'NeedsDetail',
  // v2 columns (appended so existing v1 sheets keep their column positions)
  'ApprovedSource', 'InvoiceCheckedAt', 'DetailFails', 'DetailError'];
const BWR_TASK_COLS = ['TaskId', 'SOId', 'TaskType', 'StatusId', 'Status', 'StartDate', 'DoneDate', 'InstallResult', 'DetailSyncedAt', 'NeedsDetail',
  'DoneDateSource', 'DetailFails', 'DetailError'];

/* =========================================================================
 * Entry points
 * ========================================================================= */

function bwrSetup() {
  const ss = SpreadsheetApp.openById(BWR.SHEET_ID);
  bwrEnsureSheet_(ss, BWR.SHEETS.orders, BWR_ORDER_COLS);
  bwrEnsureSheet_(ss, BWR.SHEETS.tasks, BWR_TASK_COLS);
  bwrEnsureSheet_(ss, BWR.SHEETS.state, ['Key', 'Value']);
  bwrEnsureSheet_(ss, BWR.SHEETS.report, ['Bi-weekly Sales Funnel Report']);
  ScriptApp.getProjectTriggers()
    .filter(t => ['bwrSync', 'bwrWeeklyCheck'].indexOf(t.getHandlerFunction()) >= 0)
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('bwrSync').timeBased().everyDays(1).atHour(1).inTimezone(BWR.TZ).create();
  ScriptApp.newTrigger('bwrWeeklyCheck').timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(7).inTimezone(BWR.TZ).create();
  Logger.log('Setup done. Run bwrSync() by hand a few times to finish the backfill (it resumes where it stopped).');
}

function bwrSelfTest() {
  const api = new BwrApi_();
  const log = m => Logger.log(m);
  const count = (path, filters) => {
    try {
      const r = api.request_('post', path, Object.assign({ PageIndex: 0, PageSize: 1 }, filters)) || {};
      return String(r.TotalCount !== undefined ? r.TotalCount : (r.totalCount !== undefined ? r.totalCount : '?'));
    } catch (e) { return 'ERROR ' + String(e.message || e).slice(0, 120); }
  };
  const today = bwrToday_(), from7 = bwrAddDays_(today, -7);
  const r7 = { DateFrom: from7 + 'T00:00:00', DateTo: today + 'T23:59:59' };

  log('--- 1. Sales-order search: why did the Nov 17 backtest return 0 rows? ---');
  log('No filter at all (all orders):                     ' + count('/v1/sales-orders/search', {}));
  log('Created last 7 days (yyyy-MM-ddTHH:mm:ss):         ' + count('/v1/sales-orders/search', { DateCreatedRange: r7 }));
  log('Created last 7 days (date only):                   ' + count('/v1/sales-orders/search', { DateCreatedRange: { DateFrom: from7, DateTo: today } }));
  log('Created last 7 days + SortExpression DateCreated:  ' + count('/v1/sales-orders/search', { DateCreatedRange: r7, SortExpression: 'DateCreated', SortOrder: 1 }));
  log('Created Sep 18 - Oct 1, 2024 (old backtest):       ' + count('/v1/sales-orders/search', { DateCreatedRange: { DateFrom: '2024-09-18T00:00:00', DateTo: '2024-10-01T23:59:59' } }));
  log('Status changed to Approved, last 7 days:           ' + count('/v1/sales-orders/search', { StatusChangedTo: BWR.STATUS.APPROVED, StatusChangedDateRange: r7 }));
  log('Status changed to Completed, last 7 days:          ' + count('/v1/sales-orders/search', { StatusChangedTo: BWR.STATUS.COMPLETED, StatusChangedDateRange: r7 }));
  log('If "No filter" is > 0 but the dated searches are 0, the date-range filter is the problem; send these lines to Pramodh.');

  log('--- 2. Task types (put the install type id in BWR_INSTALL_TASK_TYPE_IDS) ---');
  const types = api.get('/v2/tasks/types?active=true');
  (Array.isArray(types) ? types : (types && types.Data) || []).forEach(t => log('  ' + t.Id + '  ' + t.Name));
  const ids = (PropertiesService.getScriptProperties().getProperty('BWR_INSTALL_TASK_TYPE_IDS') || '').split(',').map(Number).filter(Boolean);
  log('Install type ids in use: ' + (ids.join(', ') || '(none yet; bwrSync detects them)'));
  log('Tasks (all types) updated in last 7 days: ' + count('/v2/tasks/search', { LastUpdatedDateRange: r7 }));

  log('--- 3. Sample approved order (checks the fields the report reads) ---');
  const appr = api.searchAll('/v1/sales-orders/search', { StatusChangedTo: BWR.STATUS.APPROVED, StatusChangedDateRange: r7 });
  if (appr.length) {
    const d = api.get('/v1/sales-orders/' + appr[0].Id);
    const st = bwrStore_(d);
    log('SO ' + d.OrderNumber + ' | status now ' + bwrName_(d.Status) + ' | type ' + bwrName_(d.Type) + ' | store ' + st.name + ' (' + st.source + ')' +
      ' | rep ' + bwrName_(d.SalesRep) + ' | invoice status ' + bwrName_(d.InvoiceStatus) + ' | change order ' + !!d.IsChangeOrder);
  }
  log('API calls used: ' + api.calls);
}

/**
 * Tries each date/type filter spelling once (1 record per call, about 30 calls) over the last 7 days and logs the
 * TotalCount Striven returns, next to the unfiltered total. A filter Striven honours gives a much smaller number than
 * "no filter"; one it ignores gives the same number. Also logs the fields on one search row of each kind.
 * Writes nothing. Run it, then send the log.
 */
function bwrDiagnoseFilters() {
  const api = new BwrApi_(Date.now() + 5 * 60 * 1000);
  const today = bwrToday_(), from = bwrAddDays_(today, -7);
  const T = { DateFrom: from + 'T00:00:00', DateTo: today + 'T23:59:59' };
  const D = { DateFrom: from, DateTo: today };
  const log = m => Logger.log(m);
  const probe = (label, path, filters, showRow) => {
    const t0 = Date.now();
    try {
      const r = api.request_('post', path, Object.assign({ PageIndex: 0, PageSize: 1 }, filters)) || {};
      const total = r.TotalCount !== undefined ? r.TotalCount : '?';
      log((label + ':').padEnd(58) + String(total).padStart(8) + '   (' + (Date.now() - t0) + ' ms)');
      const row = (r.Data || [])[0];
      if (showRow && row) log('    row fields: ' + JSON.stringify(row).slice(0, 600));
      return total;
    } catch (e) {
      log((label + ':').padEnd(58) + '   ERROR ' + String(e.message || e).slice(0, 160));
      return null;
    }
  };
  const SO = '/v1/sales-orders/search', TK = '/v2/tasks/search';
  log('=== Sales orders (last 7 days: ' + from + ' to ' + today + ') ===');
  probe('SO no filter', SO, {}, true);
  probe('SO DateCreatedRange (date+time)', SO, { DateCreatedRange: T });
  probe('SO DateCreatedRange (date only)', SO, { DateCreatedRange: D });
  probe('SO CreatedDateRange', SO, { CreatedDateRange: T });
  probe('SO DateCreatedFrom/To', SO, { DateCreatedFrom: T.DateFrom, DateCreatedTo: T.DateTo });
  probe('SO OrderDateRange', SO, { OrderDateRange: T });
  probe('SO LastUpdatedDateRange', SO, { LastUpdatedDateRange: T });
  probe('SO StatusChangedTo Approved + StatusChangedDateRange', SO, { StatusChangedTo: BWR.STATUS.APPROVED, StatusChangedDateRange: T });
  probe('SO StatusChangedTo Approved only', SO, { StatusChangedTo: BWR.STATUS.APPROVED });
  probe('SO StatusChangedDateRange only', SO, { StatusChangedDateRange: T });
  probe('SO Status = Approved (current)', SO, { Status: BWR.STATUS.APPROVED });
  probe('SO StatusIds [Approved] (current)', SO, { StatusIds: [BWR.STATUS.APPROVED] });

  const ids = (PropertiesService.getScriptProperties().getProperty('BWR_INSTALL_TASK_TYPE_IDS') || '92').split(',').map(Number).filter(Boolean);
  const id = ids[0];
  log('=== Tasks (install type ' + id + ') ===');
  probe('Task no filter', TK, {}, true);
  probe('Task TaskType: id', TK, { TaskType: id });
  probe('Task TaskTypeId: id', TK, { TaskTypeId: id });
  probe('Task TaskTypes: [id]', TK, { TaskTypes: [id] });
  probe('Task TaskTypeIds: [id]', TK, { TaskTypeIds: [id] });
  probe('Task TaskType: {Id}', TK, { TaskType: { Id: id } });
  probe('Task TaskType + DateCreatedFrom/To', TK, { TaskType: id, DateCreatedFrom: T.DateFrom, DateCreatedTo: T.DateTo });
  probe('Task TaskType + DateCreatedRange', TK, { TaskType: id, DateCreatedRange: T });
  probe('Task TaskType + StatusChangedTo Done + ...DateFrom/To', TK, { TaskType: id, StatusChangedTo: BWR.TASK.DONE, StatusChangedDateFrom: T.DateFrom, StatusChangedDateTo: T.DateTo });
  probe('Task TaskType + StatusChangedTo Done + ...DateRange', TK, { TaskType: id, StatusChangedTo: BWR.TASK.DONE, StatusChangedDateRange: T });
  probe('Task TaskType + Status Done (current)', TK, { TaskType: id, Status: BWR.TASK.DONE });
  probe('Task TaskType + LastUpdatedDateFrom/To', TK, { TaskType: id, LastUpdatedDateFrom: T.DateFrom, LastUpdatedDateTo: T.DateTo });
  probe('Task TaskType + LastUpdatedDateRange', TK, { TaskType: id, LastUpdatedDateRange: T });
  probe('Task TaskType + DueDateFrom/To', TK, { TaskType: id, DueDateFrom: T.DateFrom, DueDateTo: T.DateTo });
  probe('Task TaskType + StartDateRange', TK, { TaskType: id, StartDateRange: T });
  log('API calls: ' + api.calls + '. Send this whole log to Pramodh / Claude.');
}

/** Daily sync. Safe to run any time; resumes an unfinished backfill. */
function bwrSync() {
  const started = Date.now();
  const runMin = Number(PropertiesService.getScriptProperties().getProperty('BWR_MAX_RUN_MIN'));
  if (runMin > 0) BWR.MAX_RUN_MS = Math.min(runMin, 28) * 60 * 1000;
  const deadline = started + BWR.MAX_RUN_MS;
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return;
  let api = null, store = null;
  let msg = '', rowsOut = 0, ok = true;
  try {
    api = new BwrApi_(deadline);
    store = new BwrStore_();
    const installTypes = bwrInstallTypeIds_(api);
    const installSet = {};
    installTypes.forEach(id => { installSet[id] = true; });
    const today = bwrToday_();
    const scanned = store.state('lastScannedDay');
    const backfilling = !store.state('backfillDone');
    if (!store.state('scanStart')) store.setState('scanStart', bwrAddDays_(today, -BWR.BACKFILL_DAYS));
    // While backfilling, resume the day after the last one scanned; afterwards, re-read the last few days.
    let day = !scanned ? store.state('scanStart')
      : (backfilling ? bwrAddDays_(scanned, 1) : bwrAddDays_(scanned, -BWR.RESCAN_DAYS + 1));
    let days = 0;

    // 1. Scan day by day (several days in parallel): created / approved / progressed / updated / installed.
    let rowsSeen = 0;
    while (day <= today && Date.now() - started < BWR.MAX_RUN_MS * 0.6) {
      const chunk = [];
      // While Striven is rate-limiting us, scan one day at a time so every finished day is saved.
      const chunkDays = api.minIntervalMs ? 1 : BWR.SCAN_CHUNK_DAYS;
      for (let k = 0; k < chunkDays && bwrAddDays_(day, k) <= today; k++) chunk.push(bwrAddDays_(day, k));
      const items = [];
      chunk.forEach(d => {
        const range = bwrRange_(d), f = bwrTaskRange_(d);
        items.push({ tag: ['created', d], path: '/v1/sales-orders/search', filters: { DateCreatedRange: range } });
        items.push({ tag: ['approved', d], path: '/v1/sales-orders/search', filters: { StatusChangedTo: BWR.STATUS.APPROVED, StatusChangedDateRange: range } });
        // Orders can skip Approved (Quoted -> In Progress / Completed); these give a fallback approved date.
        items.push({ tag: ['progressed', d], path: '/v1/sales-orders/search', filters: { StatusChangedTo: BWR.STATUS.IN_PROGRESS, StatusChangedDateRange: range } });
        items.push({ tag: ['progressed', d], path: '/v1/sales-orders/search', filters: { StatusChangedTo: BWR.STATUS.COMPLETED, StatusChangedDateRange: range } });
        if (!backfilling) items.push({ tag: ['soUpdated', d], path: '/v1/sales-orders/search', filters: { LastUpdatedDateRange: range }, maxTotal: BWR.SANITY_UPDATED_MAX });
        // Tasks: Striven ignores type/status filters, so search all task types by date and keep install types below.
        // "Updated" runs during the backfill too: it is the only way to see when a task was marked Done.
        items.push({ tag: ['taskCreated', d], path: '/v2/tasks/search', filters: { DateCreatedRange: range } });
        items.push({ tag: ['taskUpdated', d], path: '/v2/tasks/search', filters: { LastUpdatedDateRange: range }, maxTotal: BWR.SANITY_UPDATED_MAX });
      });
      items.forEach(it => { it.maxTotal = it.maxTotal || BWR.SANITY_DAY_MAX; });
      const results = api.searchMany(items);
      const failed = results.filter(r => r.failed);
      if (failed.length) throw new Error('Search failed for ' + failed[0].tag.join(' ') + ': ' + failed[0].error);
      const suspect = results.filter(r => r.suspectTotal);
      if (suspect.length) {
        throw new Error('Striven ignored the filter on the "' + suspect[0].tag[0] + '" search: one day (' + suspect[0].tag[1] + ') returned ' +
          suspect[0].suspectTotal + ' records. Nothing from this block was saved. Run bwrDiagnoseFilters() and send its log. ' +
          'Other suspect searches: ' + suspect.slice(1).map(r => r.tag[0] + '=' + r.suspectTotal).join(', '));
      }
      results.forEach(res => {
        const kind = res.tag[0], d = res.tag[1];
        rowsSeen += res.rows.length;
        res.rows.forEach(r => {
          if (kind === 'created') store.touchOrder(r.Id, { DateCreated: d });
          else if (kind === 'approved') store.markApproved(r.Id, d);
          else if (kind === 'progressed') store.markProgressed(r.Id, d);
          else if (kind === 'soUpdated') store.touchOrder(r.Id, {});
          else if (kind === 'taskCreated' || kind === 'taskUpdated') {
            if (!installSet[Number(r.Type && r.Type.Id)]) return; // not an install task
            const isDone = Number(r.Status && r.Status.Id) === BWR.TASK.DONE;
            if (isDone && kind === 'taskUpdated') store.markTaskDone(r.Id, bwrDay_(r.LastUpdatedDate) || d);
            else store.touchTask(r.Id, {});
          }
        });
      });
      day = bwrAddDays_(chunk[chunk.length - 1], 1);
      store.setState('lastScannedDay', chunk[chunk.length - 1]);
      days += chunk.length;
      store.save(); // every block is kept, even if the run is stopped later
    }
    if (day > today && backfilling) store.setState('backfillDone', today);

    // 1b. Weekly: re-read approved orders that are not fully invoiced, in case invoicing doesn't bump LastUpdated.
    let refreshed = 0;
    const lastRefresh = store.state('lastInvoiceRefresh');
    if (store.state('backfillDone') && (!lastRefresh || bwrDaysBetween_(lastRefresh, today) >= BWR.INVOICE_REFRESH_DAYS)) {
      refreshed = store.markOpenInvoicingForRefresh(bwrAddDays_(today, -BWR.INVOICE_REFRESH_LOOKBACK));
      store.setState('lastInvoiceRefresh', today);
    }
    store.save(); // checkpoint: scan progress survives even if a later step is killed at the 6-minute limit

    // 2. Details for anything new or changed, fetched in parallel batches.
    const orderIds = store.ordersNeedingDetail();
    let o = 0, detailFails = 0;
    while (o < orderIds.length && Date.now() - started < BWR.MAX_RUN_MS * 0.8) {
      const ids = orderIds.slice(o, o + BWR.BATCH * 5);
      api.many(ids.map(id => ({ method: 'get', path: '/v1/sales-orders/' + id }))).forEach((d, k) => {
        if (d && d.__failed) { store.detailFailed('order', ids[k], d); detailFails++; } else store.applyOrderDetail(d);
      });
      o += ids.length;
    }
    const taskIds = store.tasksNeedingDetail();
    let t = 0;
    while (t < taskIds.length && Date.now() - started < BWR.MAX_RUN_MS * 0.9) {
      const ids = taskIds.slice(t, t + BWR.BATCH * 5);
      api.many(ids.map(id => ({ method: 'get', path: '/v2/tasks/' + id }))).forEach((d, k) => {
        if (d && d.__failed) { store.detailFailed('task', ids[k], d); detailFails++; return; }
        if (!store.state('taskDetailFieldsLogged') && d) { // one-time: shows which fields a task detail has (completion date, custom fields)
          Logger.log('Task detail fields (' + ids[k] + '): ' + JSON.stringify(d).slice(0, 1500));
          store.setState('taskDetailFieldsLogged', bwrToday_());
        }
        store.applyTaskDetail(d);
      });
      t += ids.length;
    }
    store.save(); // checkpoint

    // 3. Invoiced date for fully invoiced orders that don't have one yet (time-boxed, including inside the lookup).
    let inv = 0;
    const invoiceCache = {};
    const recheckBefore = bwrAddDays_(today, -BWR.INVOICE_RECHECK_DAYS);
    for (const so of store.ordersNeedingInvoiceDate(recheckBefore)) {
      if (Date.now() > deadline) break;
      const date = bwrFinalInvoiceDate_(api, so, invoiceCache, deadline);
      if (date === null) break; // ran out of time mid-lookup; next run continues
      if (date) { store.setInvoicedDate(so.SOId, date); inv++; } else store.setInvoiceChecked(so.SOId, today);
    }

    store.save();
    rowsOut = rowsSeen;
    msg = 'Scanned ' + days + ' day(s) to ' + store.state('lastScannedDay') + '; order details ' + o + '/' + orderIds.length +
      '; task details ' + t + '/' + taskIds.length + (detailFails ? ' (' + detailFails + ' failed)' : '') +
      '; invoiced dates ' + inv + (refreshed ? '; re-read ' + refreshed + ' open-invoicing orders' : '') +
      (store.state('backfillDone') ? '' : '; BACKFILL IN PROGRESS - run again') +
      (store.state('backfillDone') && (store.ordersNeedingDetail().length || store.tasksNeedingDetail().length)
        ? '; DETAILS PENDING (' + store.ordersNeedingDetail().length + ' orders, ' + store.tasksNeedingDetail().length + ' tasks) - run again' : '') +
      ' | ' + api.statsLine();

    // 4. Dashboard: refreshed once the backfill is done, if there is time left. A failure here never fails the sync.
    if (store.state('backfillDone') && Date.now() < deadline + 30 * 1000) {
      try { bwrRefreshDashboard_(store.ss, bwrLastPeriodEnd_(), null); msg += '; dashboard refreshed'; }
      catch (e) { msg += '; dashboard FAILED: ' + String(e && e.message || e).slice(0, 150); }
    }
  } catch (e) {
    if (bwrIsTimeUp_(e)) {
      // Normal for a long backfill: save what we have and let the next run continue.
      try { if (store) store.save(); } catch (e2) { msg += ' | save failed: ' + e2; }
      msg = 'Stopped at the time limit; scanned to ' + (store ? store.state('lastScannedDay') : '?') +
        (store && store.state('backfillDone') ? '' : '; BACKFILL IN PROGRESS - run again') + ' | ' + api.statsLine();
      Logger.log(msg);
      return;
    }
    ok = false;
    msg = String(e && e.message || e);
    try { if (store) store.save(); } catch (e2) { msg += ' | save failed: ' + e2; }
    throw e;
  } finally {
    bwrLog_('bwrSync', ok, msg, api ? api.calls : 0, rowsOut, (Date.now() - started) / 1000);
    lock.releaseLock();
  }
}

/** Weekly trigger: sends on Mondays that close a 14-day period. */
function bwrWeeklyCheck() {
  const periodEnd = bwrAddDays_(bwrToday_(), -1); // yesterday, a Sunday
  const diff = bwrDaysBetween_(BWR.ANCHOR_PERIOD_END, periodEnd);
  if (((diff % BWR.PERIOD_DAYS) + BWR.PERIOD_DAYS) % BWR.PERIOD_DAYS !== 0) return;
  bwrSendReport_(periodEnd, bwrRecipients_());
}

/** Builds the report for the most recent completed period and emails it to the person running it. */
function bwrPreviewReport() {
  bwrSendReport_(bwrLastPeriodEnd_(), [Session.getActiveUser().getEmail()], true);
}

/** Rebuilds the BWR_DASHBOARD tab for the most recent completed period. Safe to run any time. */
function bwrRefreshDashboard() {
  bwrRefreshDashboard_(SpreadsheetApp.openById(BWR.SHEET_ID), bwrLastPeriodEnd_(), null);
}

/** Last day of the most recent completed 14-day period (a Sunday on or before yesterday). */
function bwrLastPeriodEnd_() {
  const yesterday = bwrAddDays_(bwrToday_(), -1);
  const diff = bwrDaysBetween_(BWR.ANCHOR_PERIOD_END, yesterday);
  const back = ((diff % BWR.PERIOD_DAYS) + BWR.PERIOD_DAYS) % BWR.PERIOD_DAYS;
  return bwrAddDays_(yesterday, -back);
}

/* =========================================================================
 * Striven API client
 * ========================================================================= */

function BwrApi_(deadline) {
  this.calls = 0;
  this.token = null;
  this.deadline = deadline || 0; // epoch ms; 0 = no limit. Past it, every call throws BWR_TIMEUP (caught by bwrSync).
  this.batch = BWR.BATCH;        // parallel requests per batch; halved (down to 2) whenever Striven rate-limits us
  this.minIntervalMs = 0;        // 0 = full speed. After a 429: average spacing between requests (a steady rate, not bursts)
  this.nextAt = 0;               // earliest time the next request may go out while pacing
  this.okStreak = 0;             // successful requests since the last 429; a long streak speeds back up
  this.lastSlowAt = 0;           // when the pace was last reduced (one burst of 429s counts once)
  this.stats = { r429: 0, r5xx: 0, sleepMs: 0, waitMs: 0, maxPages: 0, maxPagesTag: '' };
}

/** One line for the usage log: where the time went. */
BwrApi_.prototype.statsLine = function () {
  const s = this.stats;
  return 'API: ' + this.calls + ' calls, ' + s.r429 + ' rate-limited (429), ' + s.r5xx + ' server errors, slept ' +
    Math.round(s.sleepMs / 1000) + 's, waiting on Striven ' + Math.round(s.waitMs / 1000) + 's, batch size now ' + this.batch + (this.minIntervalMs ? ', pacing 1 request per ' + (this.minIntervalMs / 1000).toFixed(1) + 's' : '') +
    (s.maxPages > 1 ? ', biggest search ' + s.maxPages + ' pages (' + s.maxPagesTag + ')' : '');
};

BwrApi_.prototype.checkTime_ = function () {
  if (this.deadline && Date.now() > this.deadline) throw new Error('BWR_TIMEUP');
};
BwrApi_.prototype.sleep_ = function (ms) {
  const left = this.deadline ? this.deadline - Date.now() : ms;
  if (left <= 0) throw new Error('BWR_TIMEUP');
  const t = Math.min(ms, left);
  this.stats.sleepMs += t;
  Utilities.sleep(t);
};
function bwrIsTimeUp_(e) { return String(e && e.message || e).indexOf('BWR_TIMEUP') === 0; }

BwrApi_.prototype.auth_ = function () {
  const cache = CacheService.getScriptCache();
  const cached = cache.get('BWR_STRIVEN_TOKEN');
  if (cached) { this.token = cached; return; }
  const p = PropertiesService.getScriptProperties();
  const id = p.getProperty(BWR.PROPS.clientId), secret = p.getProperty(BWR.PROPS.clientSecret);
  if (!id || !secret) throw new Error('Missing Script Properties ' + BWR.PROPS.clientId + ' / ' + BWR.PROPS.clientSecret);
  // Same token request as the Hub's BiWeeklySales script (confirmed working on Nov 17).
  const res = UrlFetchApp.fetch(BWR.API + '/accesstoken', {
    method: 'post',
    contentType: 'application/x-www-form-urlencoded',
    headers: { Authorization: 'Basic ' + Utilities.base64Encode(id + ':' + secret) },
    payload: 'grant_type=client_credentials&ClientId=' + encodeURIComponent(id),
    muteHttpExceptions: true,
  });
  this.calls++;
  if (res.getResponseCode() !== 200) throw new Error('Striven token error ' + res.getResponseCode() + ': ' + res.getContentText().slice(0, 300));
  const body = JSON.parse(res.getContentText());
  this.token = body.access_token;
  const ttl = Math.max(60, Math.min(21000, Number(body.expires_in || 3600) - 120));
  cache.put('BWR_STRIVEN_TOKEN', this.token, ttl);
};

BwrApi_.prototype.request_ = function (method, path, body) {
  if (!this.token) this.auth_();
  // Rate limits (429) and server errors are retried for as long as the run's time budget allows (the deadline stops it);
  // other errors throw at once.
  for (let attempt = 0; attempt < 12; attempt++) {
    this.checkTime_();
    this.pace_(1);
    const opts = {
      method: method,
      headers: { Authorization: 'Bearer ' + this.token, Accept: 'application/json' },
      muteHttpExceptions: true,
    };
    if (body) { opts.contentType = 'application/json'; opts.payload = JSON.stringify(body); }
    const t0 = Date.now();
    const res = UrlFetchApp.fetch(BWR.API + path, opts);
    this.stats.waitMs += Date.now() - t0;
    this.calls++;
    const code = res.getResponseCode();
    if (code === 429) this.stats.r429++; else if (code >= 500) this.stats.r5xx++;
    if (code >= 200 && code < 300) {
      this.ok_(1);
      const txt = res.getContentText();
      return txt ? bwrPascal_(JSON.parse(txt)) : null;
    }
    if (code === 401 && attempt === 0) {
      CacheService.getScriptCache().remove('BWR_STRIVEN_TOKEN');
      this.token = null; this.auth_();
      continue;
    }
    if (code === 429 || code >= 500) {
      const h = res.getHeaders();
      const ra = Number(h['Retry-After'] || h['retry-after']); // NaN when absent or sent as an HTTP date
      if (code === 429) this.slowDown_();
      const wait = isFinite(ra) && ra > 0 ? ra : Math.min(Math.pow(2, attempt + 1), 15);
      this.sleep_(Math.min(Math.max(wait, 1), 60) * 1000);
      continue;
    }
    throw new Error('Striven ' + method.toUpperCase() + ' ' + path + ' -> ' + code + ': ' + res.getContentText().slice(0, 300));
  }
  throw new Error('Striven retries exhausted: ' + path);
};

BwrApi_.prototype.get = function (path) { return this.request_('get', path); };

/**
 * Rate pacing. After a 429 the client keeps an average of one request per minIntervalMs (starting at ~55/min, slower by
 * 1.5x on each further 429, at most one per 5s) and sends smaller batches. Every 50 successes in a row it speeds up 20%,
 * back to full speed once the spacing drops under 0.2s.
 */
BwrApi_.prototype.slowDown_ = function () {
  this.okStreak = 0;
  // A burst of 429s (several requests in flight when the limit hit) counts as one signal: only slow down again if
  // Striven still refuses 20s after the last slowdown, i.e. the current pace itself is too fast.
  if (this.minIntervalMs && Date.now() - this.lastSlowAt < 20000) return;
  this.lastSlowAt = Date.now();
  this.batch = Math.max(2, Math.floor(this.batch / 2));
  this.minIntervalMs = Math.min(this.minIntervalMs ? Math.round(this.minIntervalMs * 1.5) : 1100, 5000);
};
BwrApi_.prototype.pace_ = function (n) {
  if (!this.minIntervalMs) return;
  const wait = this.nextAt - Date.now();
  if (wait > 0) this.sleep_(wait);
  this.nextAt = Math.max(Date.now(), this.nextAt) + n * this.minIntervalMs;
};
BwrApi_.prototype.ok_ = function (n) {
  if (!this.minIntervalMs) return;
  this.okStreak += n;
  if (this.okStreak >= 50) {
    this.okStreak = 0;
    this.minIntervalMs = Math.round(this.minIntervalMs * 0.8);
    if (this.minIntervalMs < 200) { this.minIntervalMs = 0; this.batch = BWR.BATCH; }
  }
};

/**
 * Runs many requests in parallel (UrlFetchApp.fetchAll, BWR.BATCH at a time).
 * reqs: [{method:'get'|'post', path, body?}]. Failed ones retry one at a time through request_().
 * Returns parsed bodies in the same order. A request that still fails (e.g. 404 for a deleted record)
 * comes back as {__failed: true, Code, Error} instead of throwing, so one bad record can't stop a run.
 */
BwrApi_.prototype.many = function (reqs) {
  if (!this.token) this.auth_();
  const out = new Array(reqs.length);
  for (let i = 0; i < reqs.length;) {
    this.checkTime_();
    const batch = reqs.slice(i, i + this.batch);
    this.pace_(batch.length);
    const t0 = Date.now();
    const res = UrlFetchApp.fetchAll(batch.map(r => {
      const o = { url: BWR.API + r.path, method: r.method, muteHttpExceptions: true,
        headers: { Authorization: 'Bearer ' + this.token, Accept: 'application/json' } };
      if (r.body) { o.contentType = 'application/json'; o.payload = JSON.stringify(r.body); }
      return o;
    }));
    this.stats.waitMs += Date.now() - t0;
    this.calls += batch.length;
    const retry = [];
    let limited = 0, waitHint = 0;
    res.forEach((x, j) => {
      const code = x.getResponseCode();
      if (code >= 200 && code < 300) { this.ok_(1); const t = x.getContentText(); out[i + j] = t ? bwrPascal_(JSON.parse(t)) : null; return; }
      if (code === 429) {
        limited++;
        const h = x.getHeaders(); const ra = Number(h['Retry-After'] || h['retry-after']);
        if (isFinite(ra) && ra > waitHint) waitHint = ra;
      } else if (code >= 500) this.stats.r5xx++;
      retry.push(j);
    });
    if (limited) {
      // Rate-limited: wait once for the whole batch (not once per request) and send smaller batches from now on.
      this.stats.r429 += limited;
      this.slowDown_();
      this.sleep_(Math.min(Math.max(waitHint || 5, 1), 60) * 1000);
    }
    retry.forEach(j => {
      try {
        out[i + j] = this.request_(batch[j].method, batch[j].path, batch[j].body); // retry alone (handles 401/429/5xx)
      } catch (e) {
        if (bwrIsTimeUp_(e)) throw e;
        const m = String(e && e.message || e);
        const c = m.match(/-> (\d{3}):/);
        out[i + j] = { __failed: true, Code: c ? Number(c[1]) : 0, Error: m.slice(0, 300) };
      }
    });
    i += batch.length;
  }
  return out;
};

/**
 * Parallel searches. items: [{path, filters, tag}]. Page 0 of every search runs in parallel;
 * the rare search with more than one page fetches its remaining pages one at a time.
 * An item with maxTotal whose TotalCount is above it is NOT paged: it comes back with suspectTotal set
 * (a one-day search that big means the date filter was ignored).
 * Returns [{tag, rows, total, failed?, error?, suspectTotal?}].
 */
BwrApi_.prototype.searchMany = function (items) {
  const first = this.many(items.map(it => ({ method: 'post', path: it.path,
    body: Object.assign({ PageIndex: 0, PageSize: BWR.PAGE_SIZE }, it.filters) })));
  return items.map((it, k) => {
    const res = first[k] || {};
    if (res.__failed) return { tag: it.tag, rows: [], failed: true, error: res.Error };
    let rows = (res.Data || res.data || []).slice();
    const total = Number(res.TotalCount || res.totalCount || 0);
    if (it.maxTotal && total > it.maxTotal) return { tag: it.tag, rows: [], total: total, suspectTotal: total };
    const pages = Math.ceil(total / BWR.PAGE_SIZE);
    if (pages > this.stats.maxPages) { this.stats.maxPages = pages; this.stats.maxPagesTag = (it.tag || []).join(' ') + ', ' + total + ' rows'; }
    for (let page = 1; rows.length < total && page < 200; page++) {
      this.checkTime_();
      const r = this.request_('post', it.path, Object.assign({ PageIndex: page, PageSize: BWR.PAGE_SIZE }, it.filters)) || {};
      const d = r.Data || r.data || [];
      if (!d.length) break;
      rows = rows.concat(d);
    }
    return { tag: it.tag, rows: rows, total: total };
  });
};

/** Posts a search and follows every page. Returns the Data rows. */
BwrApi_.prototype.searchAll = function (path, filters) {
  const out = [];
  for (let page = 0; page < 200; page++) {
    const body = Object.assign({ PageIndex: page, PageSize: BWR.PAGE_SIZE }, filters);
    const res = this.request_('post', path, body) || {};
    const rows = res.Data || res.data || [];
    rows.forEach(r => out.push(r));
    const total = Number(res.TotalCount || res.totalCount || 0);
    if (!rows.length || out.length >= total) break;
  }
  return out;
};

/* =========================================================================
 * Sheet-backed store
 * ========================================================================= */

function BwrStore_() {
  this.ss = SpreadsheetApp.openById(BWR.SHEET_ID);
  this.orders = bwrReadTable_(this.ss, BWR.SHEETS.orders, BWR_ORDER_COLS, 'SOId');
  this.tasks = bwrReadTable_(this.ss, BWR.SHEETS.tasks, BWR_TASK_COLS, 'TaskId');
  this.kv = {};
  const sh = this.ss.getSheetByName(BWR.SHEETS.state);
  if (sh && sh.getLastRow() > 1) {
    sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues().forEach(r => { if (r[0]) this.kv[r[0]] = bwrStateValue_(r[1]); });
  }
}

BwrStore_.prototype.state = function (k) { return this.kv[k] || ''; };
BwrStore_.prototype.setState = function (k, v) { this.kv[k] = v; };

BwrStore_.prototype.order_ = function (id) {
  const key = String(id);
  if (!this.orders[key]) this.orders[key] = { SOId: key, NeedsDetail: 'Y' };
  return this.orders[key];
};

BwrStore_.prototype.touchOrder = function (id, fields) {
  const o = this.order_(id);
  Object.keys(fields).forEach(k => { if (!o[k]) o[k] = fields[k]; });
  o.NeedsDetail = 'Y';
};

/** Keeps the FIRST day an order changed to Approved. A real Approved date always replaces a fallback one. */
BwrStore_.prototype.markApproved = function (id, day) {
  const o = this.order_(id);
  if (!o.ApprovedDate || o.ApprovedSource === 'FALLBACK' || day < o.ApprovedDate) {
    o.ApprovedDate = day;
    o.ApprovedSource = 'APPROVED';
  }
  o.NeedsDetail = 'Y';
};

/**
 * Fallback approved date for orders that skipped the Approved status (Quoted -> In Progress / Completed).
 * Only used when no real Approved change was seen; the report ignores it for orders created before the scan window.
 */
BwrStore_.prototype.markProgressed = function (id, day) {
  const o = this.order_(id);
  if (!o.ApprovedDate || (o.ApprovedSource === 'FALLBACK' && day < o.ApprovedDate)) {
    o.ApprovedDate = day;
    o.ApprovedSource = 'FALLBACK';
  }
  o.NeedsDetail = 'Y';
};

/** Records a failed detail fetch. 404 = deleted in Striven: parked at once. Other errors: parked after DETAIL_MAX_FAILS runs. */
BwrStore_.prototype.detailFailed = function (kind, id, res) {
  const rec = kind === 'order' ? this.order_(id) : (this.tasks[String(id)] || (this.tasks[String(id)] = { TaskId: String(id) }));
  rec.DetailFails = Number(rec.DetailFails || 0) + 1;
  rec.DetailError = (res.Code ? res.Code + ' ' : '') + String(res.Error || '').slice(0, 200);
  if (res.Code === 404 || res.Code === 403 || rec.DetailFails >= BWR.DETAIL_MAX_FAILS) rec.NeedsDetail = 'FAILED';
};

/** Flags approved, not-fully-invoiced, not-closed orders for a fresh detail read. Returns how many. */
BwrStore_.prototype.markOpenInvoicingForRefresh = function (approvedSince) {
  const closed = [BWR.STATUS.CANCELED, BWR.STATUS.DECLINED, BWR.STATUS.LOST];
  let n = 0;
  Object.keys(this.orders).forEach(k => {
    const o = this.orders[k];
    if (o.NeedsDetail === 'FAILED' || !o.ApprovedDate || o.ApprovedDate < approvedSince) return;
    if (Number(o.InvoiceStatusId) === BWR.INVOICE_STATUS.FULL || closed.indexOf(Number(o.StatusId)) >= 0) return;
    if (o.NeedsDetail !== 'Y') { o.NeedsDetail = 'Y'; n++; }
  });
  return n;
};

BwrStore_.prototype.touchTask = function (id, fields) {
  const key = String(id);
  if (!this.tasks[key]) this.tasks[key] = { TaskId: key };
  const t = this.tasks[key];
  if (fields.DoneDate && (!t.DoneDate || t.DoneDateSource === 'FALLBACK' || fields.DoneDate > t.DoneDate)) { // last time it was marked Done
    t.DoneDate = fields.DoneDate;
    t.DoneDateSource = 'STATUS_CHANGE';
  }
  t.NeedsDetail = 'Y';
};

/**
 * Records the day an install task was seen Done in a "last updated" search. Keeps the FIRST such day, so later edits to a
 * finished task don't move its done date. A completion date from the task detail (applyTaskDetail) replaces it.
 */
BwrStore_.prototype.markTaskDone = function (id, day) {
  const key = String(id);
  if (!this.tasks[key]) this.tasks[key] = { TaskId: key };
  const t = this.tasks[key];
  if (!t.DoneDate || t.DoneDateSource === 'FALLBACK') { t.DoneDate = day; t.DoneDateSource = 'LAST_UPDATED'; }
  t.NeedsDetail = 'Y';
};

BwrStore_.prototype.ordersNeedingDetail = function () {
  return Object.keys(this.orders).filter(k => this.orders[k].NeedsDetail === 'Y');
};
BwrStore_.prototype.tasksNeedingDetail = function () {
  return Object.keys(this.tasks).filter(k => this.tasks[k].NeedsDetail === 'Y');
};

BwrStore_.prototype.applyOrderDetail = function (d) {
  if (!d || !d.Id) return;
  const o = this.order_(d.Id);
  o.Number = d.OrderNumber || o.Number || '';
  o.Name = d.OrderName || '';
  o.Type = bwrName_(d.Type);
  const cls = bwrStore_(d);
  o.Store = cls.name || o.Store || '';
  o.StoreSource = cls.source;
  o.IsChangeOrder = d.IsChangeOrder ? 'Y' : '';
  o.ParentId = d.ParentId ? String(d.ParentId) : '';
  o.Rep = bwrName_(d.SalesRep);
  o.CustomerId = d.Customer ? String(d.Customer.Id || '') : '';
  o.Customer = d.Customer ? (d.Customer.Name || '') : '';
  o.Total = Number(d.OrderTotal || 0);
  o.StatusId = d.Status ? Number(d.Status.Id) : '';
  o.Status = bwrName_(d.Status);
  o.InvoiceStatusId = d.InvoiceStatus ? Number(d.InvoiceStatus.Id) : '';
  if (d.DateCreated) o.DateCreated = bwrDay_(d.DateCreated);
  o.LastUpdated = d.LastUpdatedDate ? bwrDay_(d.LastUpdatedDate) : '';
  if (o.InvoiceStatusId !== BWR.INVOICE_STATUS.FULL) { o.InvoicedDate = ''; o.InvoiceCheckedAt = ''; } // a later change order can re-open invoicing
  o.DetailSyncedAt = bwrNowStamp_();
  o.DetailFails = '';
  o.DetailError = '';
  o.NeedsDetail = '';
};

BwrStore_.prototype.applyTaskDetail = function (d) {
  if (!d || !d.Id) return;
  const t = this.tasks[String(d.Id)] || (this.tasks[String(d.Id)] = { TaskId: String(d.Id) });
  t.SOId = d.SalesOrder && d.SalesOrder.Id ? String(d.SalesOrder.Id) : '';
  t.TaskType = bwrName_(d.Type);
  t.StatusId = d.Status ? Number(d.Status.Id) : '';
  t.Status = bwrName_(d.Status);
  t.StartDate = d.StartDateTime ? bwrDay_(d.StartDateTime) : (d.DueDateTime ? bwrDay_(d.DueDateTime) : '');
  if (t.StatusId !== BWR.TASK.DONE) { t.DoneDate = ''; t.DoneDateSource = ''; } // open / re-opened task
  else {
    // Best: a real completion date on the task detail (field name not confirmed yet; the first sync logs the fields).
    const completed = bwrDay_(d.DateCompleted || d.CompletedDate || d.CompletedDateTime || d.CompletedOn || d.DoneDate || d.MarkedDoneDate || '');
    if (completed) { t.DoneDate = completed; t.DoneDateSource = 'COMPLETED_FIELD'; }
    else if (!t.DoneDate) {
      // Done before the scan window (never seen in a "last updated" search): use the task's last-updated date.
      const fb = bwrDay_(d.LastUpdatedDate || d.LastUpdated || '');
      if (fb) { t.DoneDate = fb; t.DoneDateSource = 'FALLBACK'; }
    }
  }
  const fields = [].concat(d.MarkDoneCustomFields || [], d.InfoCustomFields || []);
  const f = fields.filter(x => BWR.INSTALL_FIELD.test(x.Name || (x.Field && x.Field.Name) || ''))[0];
  t.InstallResult = f ? String(f.ValueText || bwrName_(f.Value) || f.Value || '') : '';
  t.DetailSyncedAt = bwrNowStamp_();
  t.DetailFails = '';
  t.DetailError = '';
  t.NeedsDetail = '';
};

/** Full orders with no invoiced date, skipping ones already checked without a match since recheckBefore. */
BwrStore_.prototype.ordersNeedingInvoiceDate = function (recheckBefore) {
  return Object.keys(this.orders).map(k => this.orders[k])
    .filter(o => Number(o.InvoiceStatusId) === BWR.INVOICE_STATUS.FULL && !o.InvoicedDate && o.CustomerId)
    .filter(o => !o.InvoiceCheckedAt || !recheckBefore || o.InvoiceCheckedAt <= recheckBefore);
};

BwrStore_.prototype.setInvoicedDate = function (id, day) { const o = this.order_(id); o.InvoicedDate = day; o.InvoiceCheckedAt = ''; };
BwrStore_.prototype.setInvoiceChecked = function (id, day) { this.order_(id).InvoiceCheckedAt = day; };

BwrStore_.prototype.save = function () {
  bwrWriteTable_(this.ss, BWR.SHEETS.orders, BWR_ORDER_COLS, this.orders);
  bwrWriteTable_(this.ss, BWR.SHEETS.tasks, BWR_TASK_COLS, this.tasks);
  const sh = this.ss.getSheetByName(BWR.SHEETS.state);
  const rows = Object.keys(this.kv).map(k => [k, this.kv[k]]);
  sh.getRange(2, 1, Math.max(sh.getLastRow() - 1, 1), 2).clearContent();
  if (rows.length) {
    const rng = sh.getRange(2, 1, rows.length, 2);
    rng.setNumberFormat('@'); // plain text: stops Sheets turning "2026-06-23" into a date
    rng.setValues(rows);
  }
};

/**
 * Date of the invoice that completed the order: latest non-voided invoice linked to it.
 * Returns '' when none matches, or null when the deadline was reached before the lookup finished
 * (nothing is cached in that case, so the next run starts the customer again).
 */
function bwrFinalInvoiceDate_(api, so, cache, deadline) {
  const key = 'c' + so.CustomerId;
  if (!cache[key]) {
    const found = api.searchAll('/v1/invoices/search', { CustomerId: Number(so.CustomerId) });
    // Fetch invoice details in slices so a customer with a long history can't run past the 6-minute limit.
    const details = [];
    for (let i = 0; i < found.length; i += BWR.BATCH * 2) {
      if (deadline && Date.now() > deadline) return null;
      api.many(found.slice(i, i + BWR.BATCH * 2).map(r => ({ method: 'get', path: '/v1/invoices/' + r.Id })))
        .forEach(x => details.push(x));
    }
    cache[key] = details;
  }
  const dates = cache[key]
    .filter(inv => inv && !inv.__failed && inv.Order && String(inv.Order.Id) === String(so.SOId))
    .filter(inv => !(inv.Status && Number(inv.Status.Id) === BWR.INVOICE_VOIDED))
    .map(inv => bwrDay_(inv.TxnDate || inv.DateCreated))
    .filter(Boolean)
    .sort();
  return dates.length ? dates[dates.length - 1] : '';
}

/* =========================================================================
 * Report model (pure functions: no API or sheet calls)
 * ========================================================================= */

/**
 * @param {Object[]} orders rows from BWR_ORDERS
 * @param {Object[]} tasks rows from BWR_TASKS
 * @param {string} periodEnd 'yyyy-MM-dd' (inclusive)
 * @param {Object=} opts { scanStart: 'yyyy-MM-dd' first day the sync scanned,
 *                         installOrderTypes: [order type names that always need an install] }
 */
function bwrBuildModel_(orders, tasks, periodEnd, opts) {
  opts = opts || {};
  const installTypes = (opts.installOrderTypes || []).map(s => String(s).trim().toLowerCase()).filter(Boolean);
  const needsInstallByType = o => installTypes.indexOf(String(o.Type || '').trim().toLowerCase()) >= 0;
  // A fallback approved date (from In Progress / Completed) is only trusted for orders created inside the scan window;
  // older orders may have been approved before the window, so their first In Progress day isn't their approval day.
  const approvedDateOf = o => (o.ApprovedSource === 'FALLBACK' && opts.scanStart && o.DateCreated && o.DateCreated < opts.scanStart)
    ? '' : (o.ApprovedDate || '');
  const P = BWR.PERIOD_DAYS;
  const cur = { from: bwrAddDays_(periodEnd, -(P - 1)), to: periodEnd };
  const prev = { from: bwrAddDays_(cur.from, -P), to: bwrAddDays_(cur.from, -1) };
  const funnelFrom = bwrAddDays_(periodEnd, -(BWR.FUNNEL_DAYS - 1));
  const inR = (d, r) => !!d && d >= r.from && d <= r.to;

  // Attach installs to orders.
  const bySo = {};
  tasks.forEach(t => { if (t.SOId) (bySo[t.SOId] = bySo[t.SOId] || []).push(t); });
  // Change orders are folded into their parent: their approved value is added to the parent's total.
  const coAdd = {};
  orders.filter(o => o.IsChangeOrder === 'Y' && o.ParentId && approvedDateOf(o) &&
      [BWR.STATUS.CANCELED, BWR.STATUS.DECLINED, BWR.STATUS.LOST].indexOf(Number(o.StatusId)) < 0)
    .forEach(o => { coAdd[o.ParentId] = (coAdd[o.ParentId] || 0) + Number(o.Total || 0); });
  const rows = orders
    .filter(o => o.DateCreated && Number(o.StatusId) !== BWR.STATUS.INCOMPLETE && o.Number && o.IsChangeOrder !== 'Y')
    .map(o => {
      const ts = bySo[o.SOId] || [];
      const done = ts.filter(t => Number(t.StatusId) === BWR.TASK.DONE && t.DoneDate);
      const full = done.filter(t => !t.InstallResult || BWR.INSTALL_DONE_TEXT.test(t.InstallResult));
      const partial = done.filter(t => t.InstallResult && !BWR.INSTALL_DONE_TEXT.test(t.InstallResult));
      const open = ts.filter(t => [BWR.TASK.OPEN, BWR.TASK.ON_HOLD].indexOf(Number(t.StatusId)) >= 0);
      const installedDate = full.map(t => t.DoneDate).sort()[0] || '';
      return Object.assign({}, o, {
        Total: Number(o.Total || 0) + (coAdd[o.SOId] || 0),
        HasInstall: ts.length > 0,
        NeedsInstall: ts.length > 0 || needsInstallByType(o),
        InstallTaskCount: ts.length,
        InstalledDate: installedDate,
        InstallScheduled: open.map(t => t.StartDate).filter(Boolean).sort()[0] || '',
        InstallProblem: partial.length ? partial[partial.length - 1].InstallResult : '',
        ApprovedDate: approvedDateOf(o),
        InvoicedDate: o.InvoicedDate || '',
        Store: o.Store || 'Unassigned',
        Rep: o.Rep || 'Unassigned',
        Type: o.Type || 'Unassigned',
      });
    });

  // A. Activity this period vs last.
  const activity = (r) => ({
    created: bwrSum_(rows.filter(o => inR(o.DateCreated, r))),
    approved: bwrSum_(rows.filter(o => inR(o.ApprovedDate, r))),
    installed: bwrSum_(rows.filter(o => inR(o.InstalledDate, r))),
    invoiced: bwrSum_(rows.filter(o => inR(o.InvoicedDate, r))),
  });
  const byDim = (dim) => bwrGroup_(rows, dim).map(g => ({
    key: g.key,
    created: bwrSum_(g.items.filter(o => inR(o.DateCreated, cur))),
    approved: bwrSum_(g.items.filter(o => inR(o.ApprovedDate, cur))),
    installed: bwrSum_(g.items.filter(o => inR(o.InstalledDate, cur))),
    invoiced: bwrSum_(g.items.filter(o => inR(o.InvoicedDate, cur))),
  })).filter(x => x.created.n + x.approved.n + x.installed.n + x.invoiced.n > 0)
    .sort((a, b) => b.created.usd - a.created.usd);

  // B. Funnel: customers with a quote created in the window, followed to the end of the period.
  const cohort = rows.filter(o => inR(o.DateCreated, { from: funnelFrom, to: periodEnd }));
  const funnel = (items) => {
    const cust = {};
    items.forEach(o => {
      const k = o.CustomerId || ('so' + o.SOId);
      const c = cust[k] || (cust[k] = { maxQuote: 0, quoted: 0, approved: 0, installed: 0, invoiced: 0, needsInstall: false });
      c.maxQuote = Math.max(c.maxQuote, o.Total); // several options for one job count once (largest option)
      if (o.ApprovedDate && o.ApprovedDate <= periodEnd) c.approved += o.Total;
      if (o.NeedsInstall) c.needsInstall = true;
      if (o.InstalledDate && o.InstalledDate <= periodEnd) c.installed += o.Total;
      if (o.InvoicedDate && o.InvoicedDate <= periodEnd) c.invoiced += o.Total;
    });
    const list = Object.keys(cust).map(k => cust[k]);
    // Quoted $ = the larger of the biggest single quote and everything the customer approved, so a customer
    // with two real jobs never shows approved $ above quoted $ (v1 could exceed 100%).
    list.forEach(c => { c.quoted = Math.max(c.maxQuote, c.approved); });
    const step = (f, v) => ({ n: list.filter(f).length, usd: list.filter(f).reduce((s, c) => s + v(c), 0) });
    const quoted = step(() => true, c => c.quoted);
    const approved = step(c => c.approved > 0, c => c.approved);
    const installable = list.filter(c => c.approved > 0 && c.needsInstall).length;
    const installed = step(c => c.installed > 0, c => c.installed);
    const invoiced = step(c => c.invoiced > 0, c => c.invoiced);
    return { quoted, approved, installable, installed, invoiced };
  };
  const funnelAll = funnel(cohort);
  const funnelByRep = bwrGroup_(cohort, 'Rep').map(g => Object.assign({ key: g.key }, funnel(g.items)))
    .sort((a, b) => b.quoted.n - a.quoted.n);
  const funnelByType = bwrGroup_(cohort, 'Type').map(g => Object.assign({ key: g.key }, funnel(g.items)));

  // C. Timing: each step measured on orders that finished that step inside the funnel window.
  const win = { from: funnelFrom, to: periodEnd };
  const steps = [
    { key: 'quoteToApproved', label: 'Quote → approved', a: 'DateCreated', b: 'ApprovedDate', target: BWR.TARGETS.quoteToApproved },
    { key: 'approvedToInstalled', label: 'Approved → installed', a: 'ApprovedDate', b: 'InstalledDate', target: BWR.TARGETS.approvedToInstalled },
    { key: 'installedToInvoiced', label: 'Installed → fully invoiced', a: 'InstalledDate', b: 'InvoicedDate', target: BWR.TARGETS.installedToInvoiced },
    { key: 'endToEnd', label: 'Quote → fully invoiced (installed jobs)', a: 'DateCreated', b: 'InvoicedDate', target: null, filter: o => !!o.InstalledDate },
  ];
  const timing = (items) => steps.map(s => {
    const d = items.filter(o => o[s.a] && inR(o[s.b], win) && (!s.filter || s.filter(o)))
      .map(o => Math.max(0, bwrDaysBetween_(o[s.a], o[s.b])));
    return { label: s.label, n: d.length, median: bwrPct_(d, 0.5), p80: bwrPct_(d, 0.8), target: s.target,
      over: s.target === null ? null : d.filter(x => x > s.target).length };
  });
  const timingAll = timing(rows);
  const timingByStore = bwrGroup_(rows, 'Store').map(g => ({ key: g.key, steps: timing(g.items) }))
    .filter(g => g.steps.some(s => s.n > 0));

  // D. Exceptions as of the period end.
  const age = d => bwrDaysBetween_(d, periodEnd);
  const isOpenStage = o => [BWR.STATUS.QUOTED, BWR.STATUS.PENDING].indexOf(Number(o.StatusId)) >= 0;
  const notClosed = o => [BWR.STATUS.CANCELED, BWR.STATUS.DECLINED, BWR.STATUS.LOST].indexOf(Number(o.StatusId)) < 0;
  const exceptions = {
    // Approved jobs that need an install (task exists, or order type is in BWR_INSTALL_ORDER_TYPES) with none done or booked.
    approvedNoInstall: rows.filter(o => o.ApprovedDate && notClosed(o) && o.NeedsInstall && !o.InstalledDate && !o.InstallScheduled && !o.InstallProblem &&
      age(o.ApprovedDate) > BWR.TARGETS.approvedToInstalled).sort((a, b) => b.Total - a.Total),
    installedNotInvoiced: rows.filter(o => o.InstalledDate && !o.InvoicedDate && age(o.InstalledDate) > BWR.TARGETS.installedToInvoiced)
      .sort((a, b) => b.Total - a.Total),
    installProblems: rows.filter(o => o.InstallProblem && !o.InstalledDate).sort((a, b) => b.Total - a.Total),
    staleQuotes: rows.filter(o => isOpenStage(o) && age(o.DateCreated) > BWR.TARGETS.quoteStale && age(o.DateCreated) <= BWR.FUNNEL_DAYS)
      .sort((a, b) => b.Total - a.Total),
  };

  return {
    periodEnd, cur, prev, funnelFrom,
    activity: { cur: activity(cur), prev: activity(prev) },
    byRep: byDim('Rep'), byStore: byDim('Store'), byType: byDim('Type'),
    funnelAll, funnelByRep, funnelByType,
    timingAll, timingByStore,
    exceptions,
    orderCount: rows.length,
  };
}

/* =========================================================================
 * Email + sheet output
 * ========================================================================= */

/** Reads everything bwrBuildModel_ needs from the Hub sheet once: {orders, tasks, opts}. */
function bwrLoadModelInputs_(ss) {
  const orders = Object.values(bwrReadTable_(ss, BWR.SHEETS.orders, BWR_ORDER_COLS, 'SOId'));
  const tasks = Object.values(bwrReadTable_(ss, BWR.SHEETS.tasks, BWR_TASK_COLS, 'TaskId'));
  const kv = {};
  const st = ss.getSheetByName(BWR.SHEETS.state);
  if (st && st.getLastRow() > 1) st.getRange(2, 1, st.getLastRow() - 1, 2).getValues().forEach(r => { if (r[0]) kv[r[0]] = bwrStateValue_(r[1]); });
  return { orders, tasks, opts: {
    scanStart: kv.scanStart || '',
    installOrderTypes: (PropertiesService.getScriptProperties().getProperty('BWR_INSTALL_ORDER_TYPES') || '').split(','),
  } };
}

function bwrSendReport_(periodEnd, recipients, isPreview) {
  const ss = SpreadsheetApp.openById(BWR.SHEET_ID);
  const inputs = bwrLoadModelInputs_(ss);
  const m = bwrBuildModel_(inputs.orders, inputs.tasks, periodEnd, inputs.opts);
  bwrWriteReportSheet_(ss, m);
  // The email's button opens the dashboard; fall back to the plain report tab if the dashboard can't be built.
  let target = ss.getSheetByName(BWR.SHEETS.report);
  try { target = bwrRefreshDashboard_(ss, periodEnd, inputs); } catch (e) { Logger.log('Dashboard failed: ' + e); }
  const html = bwrRenderHtml_(m, ss.getUrl() + '#gid=' + target.getSheetId());
  const subject = (isPreview ? '[PREVIEW] ' : '') + 'Sales funnel — bi-weekly report · ' + bwrNice_(m.cur.from) + ' – ' + bwrNice_(m.cur.to);
  MailApp.sendEmail({ to: recipients.join(','), subject: subject, htmlBody: html, name: 'Classic Fireplace Reports' });
  bwrLog_('bwrSendReport', true, subject + ' -> ' + recipients.join(','), 0, m.orderCount, 0);
}

function bwrRenderHtml_(m, sheetUrl) {
  const S = {
    wrap: 'font-family:Arial,Helvetica,sans-serif;color:#1F2937;max-width:760px',
    sub: 'color:#6B7280;font-size:12px;margin-bottom:14px',
    tile: 'background:#F3F4F6;padding:14px 10px;text-align:center;border-radius:6px;width:25%',
    tl: 'color:#6B7280;font-size:11px;font-weight:bold;text-transform:uppercase',
    tv: 'color:#1F2937;font-size:24px;font-weight:bold;margin:4px 0',
    ts: 'color:#6B7280;font-size:11px',
    th: 'background:#1F2937;color:#fff;padding:6px 8px;font-size:12px;text-align:left',
    td: 'padding:5px 8px;font-size:12px;border-bottom:1px solid #E5E7EB;',
    num: 'text-align:right;',
    h3: 'margin:18px 0 6px',
    bad: 'background:#FDE2E1', ok: 'background:#DCF5E7', warn: 'background:#FEF9C3',
  };
  const esc = s => String(s === null || s === undefined ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const money = n => '$' + Math.round(n || 0).toLocaleString('en-CA');
  const pct = (a, b) => b ? Math.round(100 * a / b) + '%' : '—';
  const delta = (a, b) => { if (!b) return a ? 'new' : '—'; const d = Math.round(100 * (a - b) / b); return (d > 0 ? '+' : '') + d + '% vs last'; };
  const table = (head, body, numFrom) => '<table cellspacing="0" style="border-collapse:collapse;width:100%"><tr>' +
    head.map(h => '<th style="' + S.th + '">' + esc(h) + '</th>').join('') + '</tr>' +
    body.map(r => '<tr>' + r.map((c, i) => {
      const cell = (c && typeof c === 'object') ? c : { v: c };
      return '<td style="' + S.td + (i >= numFrom ? S.num : '') + (cell.style || '') + '">' + (cell.raw ? cell.v : esc(cell.v)) + '</td>';
    }).join('') + '</tr>').join('') + '</table>';

  const a = m.activity.cur, p = m.activity.prev;
  const tile = (label, cur, prev, note) => '<td style="' + S.tile + '"><div style="' + S.tl + '">' + label + '</div><div style="' + S.tv + '">' + cur.n +
    '</div><div style="' + S.ts + '">' + money(cur.usd) + ' · ' + delta(cur.n, prev.n) + (note ? '<br>' + note : '') + '</div></td>';

  let h = '<div style="' + S.wrap + '"><h2 style="margin:0">Sales funnel — bi-weekly report</h2>' +
    '<div style="' + S.sub + '">' + bwrNice_(m.cur.from) + ' – ' + bwrNice_(m.cur.to) + ' · all order types except Incomplete · from the Striven API</div>' +
    '<table cellspacing="6" cellpadding="0" style="width:100%;border-collapse:separate"><tr>' +
    tile('Quotes created', a.created, p.created) + tile('Approved', a.approved, p.approved) +
    tile('Installs done', a.installed, p.installed) + tile('Fully invoiced', a.invoiced, p.invoiced) + '</tr></table>';

  // A. By rep / store / type
  const actRows = list => list.map(x => [x.key, x.created.n, money(x.created.usd), x.approved.n, money(x.approved.usd), x.installed.n, x.invoiced.n, money(x.invoiced.usd)]);
  const actHead = ['', 'Quotes', 'Quoted $', 'Approved', 'Approved $', 'Installed', 'Invoiced', 'Invoiced $'];
  h += '<h3 style="' + S.h3 + '">This period by sales rep</h3>' + table(actHead, actRows(m.byRep), 1);
  h += '<h3 style="' + S.h3 + '">This period by store</h3>' + table(actHead, actRows(m.byStore), 1);
  h += '<h3 style="' + S.h3 + '">This period by order type</h3>' + table(actHead, actRows(m.byType), 1);

  // B. Funnel
  const f = m.funnelAll;
  h += '<h3 style="' + S.h3 + '">Funnel · customers quoted ' + bwrNice_(m.funnelFrom) + ' – ' + bwrNice_(m.periodEnd) + '</h3>' +
    table(['Step', 'Customers', 'Of quoted', '$'], [
      ['Quoted', f.quoted.n, '100%', money(f.quoted.usd)],
      ['Approved', f.approved.n, pct(f.approved.n, f.quoted.n), money(f.approved.usd)],
      ['Installed (of ' + f.installable + ' approved jobs with an install)', f.installed.n, pct(f.installed.n, f.quoted.n), money(f.installed.usd)],
      ['Fully invoiced', f.invoiced.n, pct(f.invoiced.n, f.quoted.n), money(f.invoiced.usd)],
    ], 1);
  const conv = (x) => {
    const r = x.quoted.n ? x.approved.n / x.quoted.n : 0;
    return { v: pct(x.approved.n, x.quoted.n), style: x.quoted.n < 5 ? '' : (r >= 0.45 ? S.ok : r >= 0.3 ? S.warn : S.bad) };
  };
  h += '<h3 style="' + S.h3 + '">Funnel by sales rep</h3>' + table(['Sales rep', 'Quoted', 'Approved', 'Quote → approved', 'Installed', 'Invoiced', 'Quoted $', 'Approved $'],
    m.funnelByRep.map(x => [x.key, x.quoted.n, x.approved.n, conv(x), x.installed.n, x.invoiced.n, money(x.quoted.usd), money(x.approved.usd)]), 1);
  h += '<h3 style="' + S.h3 + '">Funnel by order type</h3>' + table(['Type', 'Quoted', 'Approved', 'Quote → approved', 'Installed', 'Invoiced', 'Approved $'],
    m.funnelByType.map(x => [x.key, x.quoted.n, x.approved.n, conv(x), x.installed.n, x.invoiced.n, money(x.approved.usd)]), 1);

  // C. Timing
  const tRow = s => [s.label, s.n, s.median === null ? '—' : s.median + ' d', s.p80 === null ? '—' : s.p80 + ' d',
    s.target === null ? '—' : s.target + ' d',
    s.over === null ? '—' : { v: s.over + ' (' + pct(s.over, s.n) + ')', style: s.n && s.over / s.n > 0.3 ? S.bad : '' }];
  h += '<h3 style="' + S.h3 + '">Timing · steps finished in the last ' + BWR.FUNNEL_DAYS + ' days</h3>' +
    table(['Step', 'Orders', 'Median', 'Slowest 20% over', 'Target', 'Over target'], m.timingAll.map(tRow), 1);
  h += '<h3 style="' + S.h3 + '">Median days by store</h3>' + table(['Store', 'Quote → approved', 'Approved → installed', 'Installed → invoiced'],
    m.timingByStore.map(g => [g.key].concat(g.steps.slice(0, 3).map(s => s.median === null ? '—' : s.median + ' d (' + s.n + ')'))), 1);

  // D. Exceptions
  const ex = (title, list, cols) => list.length ? '<h3 style="' + S.h3 + '">' + title + ' · ' + list.length + ' orders, ' +
    money(list.reduce((s, o) => s + o.Total, 0)) + '</h3>' + table(['SO', 'Customer', 'Rep', 'Store'].concat(cols.map(c => c[0])),
      list.slice(0, 10).map(o => ['SO ' + o.Number, o.Customer, o.Rep, o.Store].concat(cols.map(c => c[1](o)))), 4) : '';
  const E = m.exceptions;
  h += ex('Approved over ' + BWR.TARGETS.approvedToInstalled + ' days, no install booked', E.approvedNoInstall,
    [['Install task', o => o.InstallTaskCount ? 'not scheduled' : 'none'],
      ['Approved', o => bwrNice_(o.ApprovedDate)], ['Days', o => bwrDaysBetween_(o.ApprovedDate, m.periodEnd)], ['Value', o => money(o.Total)]]);
  h += ex('Installed, not fully invoiced after ' + BWR.TARGETS.installedToInvoiced + ' days', E.installedNotInvoiced,
    [['Installed', o => bwrNice_(o.InstalledDate)], ['Days', o => bwrDaysBetween_(o.InstalledDate, m.periodEnd)], ['Value', o => money(o.Total)]]);
  h += ex('Installs partly done or not completed', E.installProblems,
    [['Result', o => o.InstallProblem], ['Value', o => money(o.Total)]]);
  h += ex('Quotes open over ' + BWR.TARGETS.quoteStale + ' days', E.staleQuotes,
    [['Created', o => bwrNice_(o.DateCreated)], ['Days', o => bwrDaysBetween_(o.DateCreated, m.periodEnd)], ['Value', o => money(o.Total)]]);

  h += '<p style="margin:20px 0 6px"><a href="' + esc(sheetUrl) + '" style="background:#1F2937;color:#fff;padding:9px 16px;border-radius:5px;text-decoration:none;font-size:13px">Open the dashboard (Google Sheet)</a></p>' +
    '<p style="color:#6B7280;font-size:11px;line-height:1.5">Quotes = sales orders created in the period (all types, excluding Incomplete). ' +
    'Approved = first day the order\'s status changed to Approved (or, if it skipped Approved, to In Progress / Completed). ' +
    'Installed = install task marked Done with Installation Status "Completely Done" (or blank). ' +
    'Fully invoiced = order invoice status Full, dated by its last non-voided invoice. Funnel counts each customer once; ' +
    'quoted $ is their largest quote, or their total approved $ if that is higher. ' +
    'Change orders are added to their parent order, not counted as new quotes. Timing uses calendar days.</p></div>';
  return h;
}

function bwrWriteReportSheet_(ss, m) {
  const sh = ss.getSheetByName(BWR.SHEETS.report) || ss.insertSheet(BWR.SHEETS.report);
  sh.clear();
  const out = [];
  const push = r => out.push(r);
  push(['Bi-weekly Sales Funnel Report', bwrNice_(m.cur.from) + ' – ' + bwrNice_(m.cur.to), 'Generated ' + bwrNowStamp_()]);
  push([]);
  push(['A. Activity', 'This period #', 'This period $', 'Last period #', 'Last period $']);
  ['created', 'approved', 'installed', 'invoiced'].forEach(k => push([k, m.activity.cur[k].n, m.activity.cur[k].usd, m.activity.prev[k].n, m.activity.prev[k].usd]));
  push([]);
  push(['B. Funnel by rep (' + m.funnelFrom + ' to ' + m.periodEnd + ')', 'Quoted', 'Approved', 'Installed', 'Invoiced', 'Quoted $', 'Approved $']);
  m.funnelByRep.forEach(x => push([x.key, x.quoted.n, x.approved.n, x.installed.n, x.invoiced.n, x.quoted.usd, x.approved.usd]));
  push([]);
  push(['C. Timing', 'Orders', 'Median days', 'Slowest 20% over (days)', 'Target', 'Over target']);
  m.timingAll.forEach(s => push([s.label, s.n, s.median, s.p80, s.target, s.over]));
  push([]);
  push(['D. Exceptions', 'SO', 'Customer', 'Rep', 'Store', 'Value', 'Key date']);
  [['Approved, no install booked', m.exceptions.approvedNoInstall, 'ApprovedDate'],
    ['Installed, not invoiced', m.exceptions.installedNotInvoiced, 'InstalledDate'],
    ['Install problem', m.exceptions.installProblems, 'ApprovedDate'],
    ['Quote open > ' + BWR.TARGETS.quoteStale + ' days', m.exceptions.staleQuotes, 'DateCreated']]
    .forEach(([label, list, dk]) => list.forEach(o => push([label, o.Number, o.Customer, o.Rep, o.Store, o.Total, o[dk]])));
  const width = Math.max.apply(null, out.map(r => r.length));
  const grid = out.map(r => r.concat(Array(width - r.length).fill('')));
  sh.getRange(1, 1, grid.length, width).setValues(grid);
  sh.getRange(1, 1).setFontWeight('bold').setFontSize(13);
}

/* =========================================================================
 * Dashboard (BWR_DASHBOARD tab in the Hub sheet)
 * ========================================================================= */

const BWR_DASH = {
  ink: '#1F2937', muted: '#6B7280', head: '#1F2937', band: '#F9FAFB', white: '#FFFFFF',
  ok: '#DCF5E7', warn: '#FEF9C3', bad: '#FDE2E1',
  series: ['#2563EB', '#16A34A', '#D97706', '#7C3AED'],
  TXT: '@', INT: '0', USD: '$#,##0', PCT: '0%', CHG: '+0%;-0%;0%',
};

/**
 * Rebuilds the BWR_DASHBOARD tab for the period ending periodEnd:
 *   KPIs vs last period · trend of the last DASH_TREND_PERIODS periods (2 charts) · this period by rep / store ·
 *   90-day funnel (chart) · funnel by rep / order type · timing vs targets · every open exception.
 * inputs: from bwrLoadModelInputs_ (null = read the sheets now). Returns the dashboard sheet.
 */
function bwrRefreshDashboard_(ss, periodEnd, inputs) {
  inputs = inputs || bwrLoadModelInputs_(ss);
  const build = pe => bwrBuildModel_(inputs.orders, inputs.tasks, pe, inputs.opts);
  const m = build(periodEnd);
  const D = BWR_DASH;

  // Trend: only periods that start on/after the first synced day; earlier ones would look falsely empty.
  const dataFrom = inputs.opts.scanStart || bwrAddDays_(periodEnd, -BWR.BACKFILL_DAYS);
  const trend = [];
  for (let k = BWR.DASH_TREND_PERIODS - 1; k >= 0; k--) {
    const pe = bwrAddDays_(periodEnd, -k * BWR.PERIOD_DAYS);
    if (bwrAddDays_(pe, -(BWR.PERIOD_DAYS - 1)) < dataFrom) continue;
    trend.push({ end: pe, m: k === 0 ? m : build(pe) });
  }

  const sh = ss.getSheetByName(BWR.SHEETS.dashboard) || ss.insertSheet(BWR.SHEETS.dashboard);
  sh.getCharts().forEach(c => sh.removeChart(c));
  sh.clear();
  sh.setHiddenGridlines(true);
  sh.setColumnWidth(1, 240);
  for (let c = 2; c <= 8; c++) sh.setColumnWidth(c, 100);

  const w = new BwrDashWriter_(sh);
  w.title('Sales funnel dashboard');
  w.note(bwrNice_(m.cur.from) + ' – ' + bwrNice_(m.cur.to) + ' (last completed two-week period) · updated ' + bwrNowStamp_() +
    ' · all order types except Incomplete · from Striven via the Hub sync');
  w.gap();

  // 1. KPIs
  const kpiKeys = [['Quotes created', 'created'], ['Approved', 'approved'], ['Installs done', 'installed'], ['Fully invoiced', 'invoiced']];
  const kpiRows = kpiKeys.map(([label, k]) => {
    const c = m.activity.cur[k], p = m.activity.prev[k];
    return [label, c.n, c.usd, p.n, p.usd, p.n ? (c.n - p.n) / p.n : (c.n ? 'new' : '—')];
  });
  const kpi = w.table('This period vs last', ['', 'This period', 'This period $', 'Last period', 'Last period $', 'Change (#)'],
    kpiRows, [D.TXT, D.INT, D.USD, D.INT, D.USD, D.CHG]);
  w.shade(kpi, 5, kpiRows.map(r => typeof r[5] !== 'number' ? '' : r[5] > 0.05 ? D.ok : r[5] < -0.05 ? D.bad : ''));
  sh.getRange(kpi.first, 2, kpi.n, 1).setFontWeight('bold').setFontSize(13);

  // 2. Trend + charts (charts sit to the right of the tables, columns J onward)
  const trendRows = trend.map(t => {
    const a = t.m.activity.cur;
    return [bwrNice_(t.end).replace(/, \d{4}$/, ''), a.created.n, a.created.usd, a.approved.n, a.approved.usd, a.installed.n, a.invoiced.n, a.invoiced.usd];
  });
  const tr = w.table('Trend · two-week periods (period ending)', ['Period ending', 'Quotes', 'Quoted $', 'Approved', 'Approved $', 'Installed', 'Invoiced', 'Invoiced $'],
    trendRows, [D.TXT, D.INT, D.USD, D.INT, D.USD, D.INT, D.INT, D.USD]);
  if (tr.n > 1) {
    const col = c => sh.getRange(tr.header, c, tr.n + 1, 1);
    bwrDashChart_(sh, 'column', [col(1), col(2), col(4), col(6), col(7)], 'Orders per period', tr.header - 1, 10, 560, 300);
    bwrDashChart_(sh, 'line', [col(1), col(3), col(5), col(8)], 'Dollars per period', tr.header - 1, 16, 560, 300);
  }

  // 3. This period by rep / store
  const actHead = ['', 'Quotes', 'Quoted $', 'Approved', 'Approved $', 'Installed', 'Invoiced', 'Invoiced $'];
  const actFmt = [D.TXT, D.INT, D.USD, D.INT, D.USD, D.INT, D.INT, D.USD];
  const actRows = list => list.map(x => [x.key, x.created.n, x.created.usd, x.approved.n, x.approved.usd, x.installed.n, x.invoiced.n, x.invoiced.usd]);
  w.table('This period by sales rep', actHead, actRows(m.byRep), actFmt);
  w.table('This period by store', actHead, actRows(m.byStore), actFmt);

  // 4. Funnel (90-day cohort) + chart
  const f = m.funnelAll;
  const share = x => f.quoted.n ? x / f.quoted.n : 0;
  const fu = w.table('Funnel · customers quoted ' + bwrNice_(m.funnelFrom) + ' – ' + bwrNice_(m.periodEnd), ['Step', 'Customers', 'Of quoted', '$'], [
    ['Quoted', f.quoted.n, 1, f.quoted.usd],
    ['Approved', f.approved.n, share(f.approved.n), f.approved.usd],
    ['Installed (of ' + f.installable + ' approved jobs needing an install)', f.installed.n, share(f.installed.n), f.installed.usd],
    ['Fully invoiced', f.invoiced.n, share(f.invoiced.n), f.invoiced.usd],
  ], [D.TXT, D.INT, D.PCT, D.USD]);
  bwrDashChart_(sh, 'bar', [sh.getRange(fu.header, 1, 5, 1), sh.getRange(fu.header, 2, 5, 1)], 'Funnel · customers', fu.header - 1, 10, 560, 260);

  const rate = x => x.quoted.n ? x.approved.n / x.quoted.n : 0;
  const rateColor = x => x.quoted.n < 5 ? '' : rate(x) >= 0.45 ? D.ok : rate(x) >= 0.3 ? D.warn : D.bad;
  const fr = w.table('Funnel by sales rep', ['Sales rep', 'Quoted', 'Approved', 'Quote → approved', 'Installed', 'Invoiced', 'Quoted $', 'Approved $'],
    m.funnelByRep.map(x => [x.key, x.quoted.n, x.approved.n, rate(x), x.installed.n, x.invoiced.n, x.quoted.usd, x.approved.usd]),
    [D.TXT, D.INT, D.INT, D.PCT, D.INT, D.INT, D.USD, D.USD]);
  w.shade(fr, 3, m.funnelByRep.map(rateColor));
  const ft = w.table('Funnel by order type', ['Order type', 'Quoted', 'Approved', 'Quote → approved', 'Installed', 'Invoiced', 'Approved $'],
    m.funnelByType.map(x => [x.key, x.quoted.n, x.approved.n, rate(x), x.installed.n, x.invoiced.n, x.approved.usd]),
    [D.TXT, D.INT, D.INT, D.PCT, D.INT, D.INT, D.USD]);
  w.shade(ft, 3, m.funnelByType.map(rateColor));

  // 5. Timing
  const tm = w.table('Timing · steps finished in the last ' + BWR.FUNNEL_DAYS + ' days (calendar days)',
    ['Step', 'Orders', 'Median', 'Slowest 20% over', 'Target', 'Over target', 'Over target %'],
    m.timingAll.map(s => [s.label, s.n, s.median === null ? '—' : s.median, s.p80 === null ? '—' : s.p80,
      s.target === null ? '—' : s.target, s.over === null ? '—' : s.over, s.over === null || !s.n ? '—' : s.over / s.n]),
    [D.TXT, D.INT, D.INT, D.INT, D.INT, D.INT, D.PCT]);
  w.shade(tm, 6, m.timingAll.map(s => s.over !== null && s.n && s.over / s.n > 0.3 ? D.bad : ''));
  const med = s => s.median === null ? '—' : s.median + ' d (' + s.n + ')';
  w.table('Median days by store (orders)', ['Store', 'Quote → approved', 'Approved → installed', 'Installed → invoiced'],
    m.timingByStore.map(g => [g.key, med(g.steps[0]), med(g.steps[1]), med(g.steps[2])]), [D.TXT, D.TXT, D.TXT, D.TXT]);

  // 6. Exceptions: summary, then every order to chase
  const E = m.exceptions;
  const exDefs = [
    ['Approved over ' + BWR.TARGETS.approvedToInstalled + ' days, no install booked', E.approvedNoInstall, 'ApprovedDate'],
    ['Installed, not fully invoiced after ' + BWR.TARGETS.installedToInvoiced + ' days', E.installedNotInvoiced, 'InstalledDate'],
    ['Install partly done / not completed', E.installProblems, 'ApprovedDate'],
    ['Quote open over ' + BWR.TARGETS.quoteStale + ' days', E.staleQuotes, 'DateCreated'],
  ];
  const es = w.table('Exceptions to chase', ['Exception', 'Orders', 'Value $'],
    exDefs.map(([label, list]) => [label, list.length, list.reduce((s, o) => s + o.Total, 0)]), [D.TXT, D.INT, D.USD]);
  w.shade(es, 1, exDefs.map(([, list]) => list.length ? D.warn : ''));
  const exRows = [];
  exDefs.forEach(([label, list, dk]) => list.forEach(o => exRows.push([label, 'SO ' + o.Number, o.Customer, o.Rep, o.Store,
    o[dk] || '', o[dk] ? bwrDaysBetween_(o[dk], m.periodEnd) : '', o.Total,
    o.InstallProblem || (list === E.approvedNoInstall ? (o.InstallTaskCount ? 'Install task not scheduled' : 'No install task') : '')])));
  w.table('Exception detail · as of ' + bwrNice_(m.periodEnd), ['Exception', 'SO', 'Customer', 'Rep', 'Store', 'Since', 'Days', 'Value $', 'Note'],
    exRows, [D.TXT, D.TXT, D.TXT, D.TXT, D.TXT, D.TXT, D.INT, D.USD, D.TXT]);

  w.note('Quotes = sales orders created (all types, excluding Incomplete; change orders added to their parent). Approved = first change to Approved ' +
    '(or In Progress / Completed if Approved was skipped). Installed = install task Done with Installation Status "Completely Done" (or blank). ' +
    'Fully invoiced = invoice status Full, dated by the last non-voided invoice. Funnel counts each customer once.');
  return sh;
}

/** Writes stacked blocks (section title, dark header row, formatted data) down columns A–I. */
function BwrDashWriter_(sh) { this.sh = sh; this.row = 1; }

BwrDashWriter_.prototype.title = function (text) {
  this.sh.getRange(this.row++, 1).setValue(text).setFontSize(18).setFontWeight('bold').setFontColor(BWR_DASH.ink);
};
BwrDashWriter_.prototype.note = function (text) {
  this.sh.getRange(this.row++, 1).setNumberFormat('@').setValue(text).setFontSize(9).setFontColor(BWR_DASH.muted);
};
BwrDashWriter_.prototype.gap = function () { this.row++; };

/** Returns {header, first, n, cols}: header row number, first data row, data row count, column count. */
BwrDashWriter_.prototype.table = function (title, head, rows, formats) {
  const sh = this.sh, D = BWR_DASH, cols = head.length;
  sh.getRange(this.row++, 1).setValue(title).setFontSize(12).setFontWeight('bold').setFontColor(D.ink);
  const header = this.row;
  sh.getRange(header, 1, 1, cols).setValues([head]).setBackground(D.head).setFontColor(D.white).setFontWeight('bold').setFontSize(10);
  sh.getRange(header, 2, 1, cols - 1).setHorizontalAlignment('right');
  const n = rows.length;
  if (n) {
    const rng = sh.getRange(header + 1, 1, n, cols);
    rng.setNumberFormats(rows.map(() => formats)); // before values, so text like "Nov 29" isn't turned into a date
    rng.setValues(rows.map(r => r.map(v => (v === null || v === undefined) ? '' : v)));
    rng.setFontSize(10).setFontColor(D.ink);
    rng.setBackgrounds(rows.map((r, i) => r.map(() => (i % 2 ? D.band : D.white))));
    sh.getRange(header + 1, 2, n, cols - 1).setHorizontalAlignment('right');
  } else {
    sh.getRange(header + 1, 1).setValue('Nothing to show for this period.').setFontSize(10).setFontColor(D.muted);
  }
  this.row = header + 1 + Math.max(n, 1) + 1;
  return { header: header, first: header + 1, n: n, cols: cols };
};

/** Colours one data column of a table; '' keeps the row's banding. colIdx is 0-based. */
BwrDashWriter_.prototype.shade = function (tbl, colIdx, colors) {
  if (!tbl.n) return;
  this.sh.getRange(tbl.first, colIdx + 1, tbl.n, 1)
    .setBackgrounds(colors.map((c, i) => [c || (i % 2 ? BWR_DASH.band : BWR_DASH.white)]));
};

/** Inserts a native chart. ranges include the header row (series names); the first range is the category axis. */
function bwrDashChart_(sh, type, ranges, title, row, col, width, height) {
  let b = sh.newChart();
  b = type === 'line' ? b.asLineChart() : type === 'bar' ? b.asBarChart() : b.asColumnChart();
  ranges.forEach(r => { b = b.addRange(r); });
  sh.insertChart(b.setNumHeaders(1)
    .setPosition(Math.max(row, 1), col, 0, 0)
    .setOption('title', title)
    .setOption('legend', { position: type === 'bar' ? 'none' : 'bottom' })
    .setOption('colors', BWR_DASH.series)
    .setOption('width', width).setOption('height', height)
    .build());
}

/* =========================================================================
 * Helpers
 * ========================================================================= */

/**
 * Install task type ids. Uses Script Property BWR_INSTALL_TASK_TYPE_IDS; when it is empty and an api is given,
 * looks the types up in Striven by name (the way cf_taskmapping matches install tasks), saves the ids to the property
 * and logs them, so the first sync doesn't need bwrSelfTest first. Names like "Pre-Install" or "Install Reminder" are skipped.
 */
function bwrInstallTypeIds_(api) {
  const props = PropertiesService.getScriptProperties();
  const v = props.getProperty('BWR_INSTALL_TASK_TYPE_IDS') || '';
  const ids = v.split(',').map(s => Number(s.trim())).filter(n => n > 0);
  if (ids.length) return ids;
  if (!api) throw new Error('Set Script Property BWR_INSTALL_TASK_TYPE_IDS (run bwrSelfTest to list task types).');
  const res = api.get('/v2/tasks/types?active=true');
  const types = Array.isArray(res) ? res : (res && res.Data) || [];
  const hits = types.filter(t => bwrIsInstallTypeName_(t.Name));
  if (!hits.length) {
    throw new Error('No install task type found by name; set BWR_INSTALL_TASK_TYPE_IDS. Active types: ' +
      types.map(t => t.Id + ' ' + t.Name).join(', ').slice(0, 400));
  }
  const found = hits.map(t => Number(t.Id)).filter(n => n > 0);
  props.setProperty('BWR_INSTALL_TASK_TYPE_IDS', found.join(','));
  Logger.log('BWR_INSTALL_TASK_TYPE_IDS set automatically to ' + hits.map(t => t.Id + ' (' + t.Name + ')').join(', '));
  return found;
}

/** True for "Install", "Installation", "Gas Install", "Installs"; false for pre-install, reminders, inspections, removals. */
function bwrIsInstallTypeName_(name) {
  const n = String(name || '').toLowerCase();
  return /\binstall(ation|s)?\b/.test(n) && !/\bpre[\s-]?install|reminder|inspect|uninstall|removal/.test(n);
}

function bwrRecipients_() {
  const v = PropertiesService.getScriptProperties().getProperty('BWR_RECIPIENTS') || '';
  const list = v.split(',').map(s => s.trim()).filter(Boolean);
  if (!list.length) throw new Error('Set Script Property BWR_RECIPIENTS.');
  return list;
}

/** Store = the order's class; if blank, the line-item class carrying the most value (from the Hub's BiWeeklySales script). */
function bwrStore_(d) {
  if (d.LineItemsClass && d.LineItemsClass.Name) return { name: d.LineItemsClass.Name, source: 'ORDER_CLASS' };
  const byClass = {};
  (d.LineItems || []).forEach(li => {
    const n = li.Class && li.Class.Name;
    if (n) byClass[n] = (byClass[n] || 0) + (Number(li.Qty) || 0) * (Number(li.Price) || 0);
  });
  let best = '', bestV = -Infinity;
  Object.keys(byClass).forEach(n => { if (byClass[n] > bestV) { best = n; bestV = byClass[n]; } });
  return best ? { name: best, source: 'LINE_CLASS' } : { name: '', source: 'NONE' };
}

/**
 * Striven returns camelCase keys (id, name, data, totalCount) even though its docs show PascalCase.
 * Every response is converted to PascalCase (Id, Name, Data, TotalCount) so the rest of the script reads one style.
 */
function bwrPascal_(v) {
  if (Array.isArray(v)) return v.map(bwrPascal_);
  if (v && typeof v === 'object') {
    const o = {};
    Object.keys(v).forEach(k => { o[k.charAt(0).toUpperCase() + k.slice(1)] = bwrPascal_(v[k]); });
    return o;
  }
  return v;
}

/**
 * A BWR_STATE value as text. Every BWR_STATE value is a day. Older saves left them as a Sheets Date, or as the Date's
 * long text ("Tue Jun 23 2026 00:00:00 GMT-0400 (Eastern Daylight Time)"); both are turned back into yyyy-MM-dd.
 */
function bwrStateValue_(v) {
  if (v === '' || v === null || v === undefined) return '';
  return bwrDay_(v) || String(v);
}
/** True for any Date object (works even when the Date came from another script realm). */
function bwrIsDate_(v) { return Object.prototype.toString.call(v) === '[object Date]'; }

function bwrName_(x) { return x && typeof x === 'object' ? String(x.Name || '') : (x ? String(x) : ''); }
function bwrToday_() { return Utilities.formatDate(new Date(), BWR.TZ, 'yyyy-MM-dd'); }
function bwrNowStamp_() { return Utilities.formatDate(new Date(), BWR.TZ, 'yyyy-MM-dd HH:mm'); }

/** Striven dates come back in company time, e.g. "2026-11-02T10:31:00" or "11/02/2026 10:31 AM". */
function bwrDay_(s) {
  if (!s) return '';
  if (bwrIsDate_(s)) return Utilities.formatDate(s, BWR.TZ, 'yyyy-MM-dd');
  const str = String(s);
  let m = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return m[1] + '-' + m[2] + '-' + m[3];
  m = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (m) return m[3] + '-' + ('0' + m[1]).slice(-2) + '-' + ('0' + m[2]).slice(-2);
  // Long Date text, e.g. "Tue Jun 23 2026 00:00:00 GMT-0400 (Eastern Daylight Time)": read it in company time.
  if (/[A-Za-z]{3} \d{1,2} \d{4}/.test(str)) {
    const ms = Date.parse(str.replace(/\s*\(.*\)\s*$/, ''));
    if (isFinite(ms)) return Utilities.formatDate(new Date(ms), BWR.TZ, 'yyyy-MM-dd');
  }
  return '';
}

function bwrAddDays_(day, n) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(day))) throw new Error('bwrAddDays_: expected a yyyy-MM-dd day, got "' + day + '"');
  const d = new Date(Date.UTC(+day.slice(0, 4), +day.slice(5, 7) - 1, +day.slice(8, 10)) + n * 864e5);
  return d.toISOString().slice(0, 10);
}
function bwrDaysBetween_(a, b) { return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5); }
function bwrRange_(day) { return { DateFrom: day + 'T00:00:00', DateTo: day + 'T23:59:59' }; }
function bwrTaskRange_(day) { return { from: day + 'T00:00:00', to: day + 'T23:59:59' }; }
function bwrNice_(day) {
  if (!day) return '';
  const mo = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return mo[+day.slice(5, 7) - 1] + ' ' + (+day.slice(8, 10)) + ', ' + day.slice(0, 4);
}
function bwrSum_(list) { return { n: list.length, usd: list.reduce((s, o) => s + Number(o.Total || 0), 0) }; }
function bwrGroup_(list, key) {
  const g = {};
  list.forEach(o => { const k = o[key] || 'Unassigned'; (g[k] = g[k] || []).push(o); });
  return Object.keys(g).map(k => ({ key: k, items: g[k] }));
}
/** Nearest-rank percentile; null when empty. */
function bwrPct_(arr, p) {
  if (!arr.length) return null;
  const s = arr.slice().sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.max(0, Math.ceil(p * s.length) - 1))];
}

function bwrEnsureSheet_(ss, name, header) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) { sh.getRange(1, 1, 1, header.length).setValues([header]); sh.setFrozenRows(1); }
  return sh;
}

function bwrReadTable_(ss, name, cols, keyCol) {
  const sh = ss.getSheetByName(name);
  const out = {};
  if (!sh || sh.getLastRow() < 2) return out;
  const vals = sh.getRange(2, 1, sh.getLastRow() - 1, cols.length).getValues();
  vals.forEach(r => {
    const o = {};
    cols.forEach((c, i) => { o[c] = bwrIsDate_(r[i]) ? bwrDay_(r[i]) : r[i]; });
    if (o[keyCol] !== '' && o[keyCol] !== null) { o[keyCol] = String(o[keyCol]); out[o[keyCol]] = o; }
  });
  return out;
}

function bwrWriteTable_(ss, name, cols, map) {
  const sh = ss.getSheetByName(name) || bwrEnsureSheet_(ss, name, cols);
  const rows = Object.keys(map).map(k => cols.map(c => (map[k][c] === undefined || map[k][c] === null) ? '' : map[k][c]));
  sh.getRange(1, 1, 1, cols.length).setValues([cols]); // keeps the header current when columns are added (v1 -> v2)
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, cols.length).clearContent();
  if (rows.length) {
    const rng = sh.getRange(2, 1, rows.length, cols.length);
    rng.setNumberFormat('@'); // keep dates as plain yyyy-MM-dd text, ids as text
    rng.setValues(rows);
  }
}

/** Appends one row to the Hub's API_USAGE_LOG, in the columns the Hub's other jobs use. */
function bwrLog_(caller, ok, msg, calls, rows, secs) {
  try {
    const sh = SpreadsheetApp.openById(BWR.SHEET_ID).getSheetByName(BWR.SHEETS.usage);
    if (!sh) { Logger.log(caller + ': ' + msg); return; }
    const runId = 'BWR_' + Utilities.formatDate(new Date(), BWR.TZ, 'yyyyMMdd_HHmmss');
    sh.appendRow([new Date(), runId, BWR.DATASET_KEY, '/v1/sales-orders, /v2/tasks, /v1/invoices', 'POST/GET',
      calls, rows, Math.round(secs * 10) / 10, ok ? 'SUCCESS' : 'FAILED', ok ? String(msg).slice(0, 500) : String(msg).slice(0, 500), caller]);
  } catch (e) { Logger.log('log failed: ' + e); }
}
