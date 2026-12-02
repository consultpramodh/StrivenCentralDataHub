# Bi-weekly Sales Funnel Report — versions

Apps Script source for the bi-weekly sales funnel email (BWR_* sheets in the Striven Central Data Hub).
Each version is a complete, self-contained file: paste **one** of them into the Hub project as a single script file.

| Version | File | Status |
|---|---|---|
| v1 | [`v1/BiWeeklySalesFunnel.js`](v1/BiWeeklySalesFunnel.js) | Original draft (2026-12-01), kept unchanged for reference |
| v2 | [`v2/BiWeeklySalesFunnel.js`](v2/BiWeeklySalesFunnel.js) | Review fixes below |
| v3 | [`v3/BiWeeklySalesFunnel.js`](v3/BiWeeklySalesFunnel.js) | Current — v2 plus the dashboard |

## Deployment note (all versions): Hub manifest scopes

The Hub's `PATCH_SOURCE/appsscript.json` sets `oauthScopes` explicitly and currently lists only
`spreadsheets`, `script.external_request` and `script.projects.readonly`. With an explicit list, Apps Script does **not**
add scopes automatically, so these calls will fail with a permission error until the scopes are added:

| Call | Needs scope |
|---|---|
| `MailApp.sendEmail` (report email) | `https://www.googleapis.com/auth/script.send_mail` |
| `ScriptApp.newTrigger` / `getProjectTriggers` (`bwrSetup`) | `https://www.googleapis.com/auth/script.scriptapp` |
| `Session.getActiveUser().getEmail()` (`bwrPreviewReport`) | `https://www.googleapis.com/auth/userinfo.email` |

The sync and the dashboard need only the existing scopes. The manifest is not changed here because the Hub is deployed
by the repository's workflows; add the scopes there when this script goes live.

## v3 — 2026-12-01: dashboard

New **`BWR_DASHBOARD`** tab in the Hub sheet, rebuilt by the script (no web-app deployment, no new scopes):

1. **This period vs last**: the four KPIs (quotes, approved, installs, fully invoiced) with $ and % change, coloured.
2. **Trend**: the last 13 two-week periods (about 6 months, the backfill depth), with an *Orders per period* column
   chart and a *Dollars per period* line chart. Periods before the first synced day are left out rather than shown as zero.
3. **This period by sales rep / by store**.
4. **Funnel** (90-day customer cohort) with a bar chart, **funnel by sales rep** and **by order type**, with the
   quote → approved rate coloured green ≥ 45%, yellow ≥ 30%, red below (reps/types with fewer than 5 quotes uncoloured).
5. **Timing vs targets** (red when more than 30% of orders are over target) and **median days by store**.
6. **Exceptions**: a summary, then *every* order to chase (the email shows the top 10), with a note column
   (`No install task`, `Install task not scheduled`, or the install result).

When it refreshes
- After every `bwrSync()` once the backfill is done (a dashboard error is logged but never fails the sync).
- Whenever the report is sent or previewed. The email button now opens the dashboard (falls back to `BWR_REPORT`).
- By hand: run `bwrRefreshDashboard()`.

It always shows the **last completed** two-week period, so it matches the most recent email.
The report model (`bwrBuildModel_`) is unchanged from v2; v3 only adds `bwrLoadModelInputs_`, `bwrLastPeriodEnd_` and the dashboard code.

Upgrading from v2: replace the script file, then run `bwrRefreshDashboard()` once.

### v3 hardening after the first live run (2026-12-01)
The first live `bwrSync()` ran for 30 minutes and was killed with nothing saved. The cause was almost certainly a date
filter Striven ignored, so each "one day" search paged through the whole history. Changes:
- **Clock checks everywhere**: every API call, page, batch and retry wait checks the 5-minute budget. A run that hits
  it stops cleanly, saves, and logs `BACKFILL IN PROGRESS - run again`.
- **Saved after every 5-day block**, not only at the end of the scan.
- **Ignored-filter guard**: a one-day search with more than `SANITY_DAY_MAX` (400) records stops the run with a message
  naming the search, before any of that block is stored.
- **`bwrDiagnoseFilters()`**: tries each order/task filter spelling once (1 record per call, about 30 calls, writes nothing)
  and logs Striven's TotalCount for each against the unfiltered total, plus the fields on a sample row.
- **Install task types detected by name** when `BWR_INSTALL_TASK_TYPE_IDS` is empty (found 92, 106, 115 in production).

### Task searches rebuilt from the live filter test (2026-12-01)
`bwrDiagnoseFilters()` on the live API showed: sales-order `DateCreatedRange`, `LastUpdatedDateRange` and
`StatusChangedTo` + `StatusChangedDateRange` work. For tasks, **every type filter and the status-change filter are
ignored** (each returned all 10,610 tasks), while `DateCreatedRange` and `LastUpdatedDateRange` work. This is why the
first sync never finished. Changes:
- Task searches are now date-only (created / last updated per day, all types). Install tasks are picked out of the
  rows by `Type.Id`, since every row carries `Type` and `Status`.
- **Install done date** = the first day the task is seen Done in a last-updated search (`DoneDateSource = LAST_UPDATED`).
  A completion date on the task detail, if Striven has one, replaces it (`COMPLETED_FIELD`). The first sync logs one
  task detail's fields so that field can be confirmed.
- Last-updated searches have their own guard (3,000 per day) because bulk edits can spike them.

### Throughput after the second live run (2026-12-01)
The second live run scanned 20 days in 5 minutes: 165 calls in 303 s, mostly waiting. Changes:
- **25-minute run budget** (was 5). The Hub is on Google Workspace (the first run lasted 1,802 s), which allows 30-minute
  executions. Override with Script Property `BWR_MAX_RUN_MIN` (e.g. `5` on a consumer account).
- **Rate-limit pacing**: after a 429 the client switches to a steady rate (about 55/min to start; slower only if Striven
  still refuses 20 s later), uses smaller batches, and speeds back up after 50 successes in a row. Retries wait out a
  rate limit within the run budget instead of failing the search.
- While paced, the scan works **one day per block**, so every finished day is saved.
- Every sync log line now ends with `API: … calls, … rate-limited (429), slept …s, waiting on Striven …s`.
- After the backfill, the log says `DETAILS PENDING - run again` until every order and task detail is loaded.
- Tested against a mock Striven limited to 60 requests/minute: full 6-month backfill in 3 runs.

### State dates (2026-12-02)
Every run after the first failed with `RangeError: Invalid time value`. Sheets had turned the `lastScannedDay` text
(`2026-06-23`) in `BWR_STATE` into a date, and the script read it back as `Tue Jun 23 2026 …`. The state is now
written as plain text, and dates already stored that way are read back as `yyyy-MM-dd`, so the existing `BWR_STATE`
needs no clean-up. Date checks no longer use `instanceof Date`.

Follow-up: the live `BWR_STATE` cells had by then been re-saved as the Date's long text
(`Tue Jun 23 2026 00:00:00 GMT-0400 (Eastern Daylight Time)`) in text format, so the first fix still failed.
`bwrDay_` now also reads that long form (in company time), every state value goes through it, and `bwrAddDays_`
names the bad value instead of throwing `Invalid time value`.

## v2 — 2026-12-01

### Sync reliability
- **A deleted/inaccessible record no longer stops the sync.** `BwrApi_.many()` returns `{__failed, Code, Error}` instead of throwing.
  Order/task details that 404/403 are parked at once (`NeedsDetail = FAILED`, reason in `DetailError`); other errors are
  parked after `DETAIL_MAX_FAILS` (3) runs. Failed searches still stop the run, so no day is silently skipped.
- **Progress is saved at checkpoints** (after the scan and after the detail fetch), so hitting the 6-minute limit
  no longer throws away the whole run.
- **Invoice lookup is time-boxed inside the lookup**, fetching a customer's invoices in slices and stopping at the deadline.
- Full orders whose final invoice can't be matched are retried every `INVOICE_RECHECK_DAYS` (7) instead of every night (`InvoiceCheckedAt`).
- Backfill resumes on the day after the last scanned day instead of re-reading 2 days each run.
- `Retry-After` given as an HTTP date no longer produces a NaN sleep.
- Lock and store setup moved inside `try`, so the lock is always released and the failure is logged.

### Report accuracy
- **"Approved, no install booked" now catches jobs with no install task at all** for order types listed in the new
  Script Property `BWR_INSTALL_ORDER_TYPES`. The email table gains an "Install task" column (`none` / `not scheduled`).
- **Orders that skip Approved** (Quoted → In Progress / Completed) get a fallback approved date (`ApprovedSource = FALLBACK`).
  A real Approved change always wins. The fallback is ignored for orders created before the scan window.
- **Weekly re-read of approved, not-fully-invoiced orders** (last 180 days), in case invoicing doesn't change the order's
  LastUpdated date in Striven.
- **Funnel $ is consistent:** quoted $ per customer = max(largest quote, total approved), so approved $ can't exceed quoted $.
- **Install done date fallback:** a Done task whose "changed to Done" day wasn't seen uses the task's completed/last-updated
  date (`DoneDateSource = FALLBACK`); a real status-change date always replaces it.
- Canceled/declined/lost change orders are no longer added to the parent order's value.

### Sheet changes (backward compatible)
New columns are **appended** to the right, so existing v1 data keeps its positions; the header row is rewritten on each save.
- `BWR_ORDERS`: `ApprovedSource`, `InvoiceCheckedAt`, `DetailFails`, `DetailError`
- `BWR_TASKS`: `DoneDateSource`, `DetailFails`, `DetailError`
- `BWR_STATE`: `scanStart`, `lastInvoiceRefresh`

### Upgrading from v1
1. Replace the v1 script file with `v2/BiWeeklySalesFunnel.js`.
2. Optional: set Script Property `BWR_INSTALL_ORDER_TYPES` (exact Striven order type names, comma-separated).
3. If v1 already completed its backfill, clear `lastScannedDay` and `backfillDone` in `BWR_STATE` and run `bwrSync()` a few
   times, so the new In Progress / Completed searches cover the full 180 days.
4. Run `bwrPreviewReport()` and compare with the v1 preview.

### Still to confirm against live Striven data
- The task-detail field names used for the done-date fallback (`DateCompleted`, `CompletedDate`, …).
- Whether `/v1/invoices/search` rows already include the order and `TxnDate` (if so, the per-invoice GETs can be dropped).
