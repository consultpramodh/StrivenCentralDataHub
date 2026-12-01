# Bi-weekly Sales Funnel Report — versions

Apps Script source for the bi-weekly sales funnel email (BWR_* sheets in the Striven Central Data Hub).
Each version is a complete, self-contained file: paste **one** of them into the Hub project as a single script file.

| Version | File | Status |
|---|---|---|
| v1 | [`v1/BiWeeklySalesFunnel.js`](v1/BiWeeklySalesFunnel.js) | Original draft (2026-12-01), kept unchanged for reference |
| v2 | [`v2/BiWeeklySalesFunnel.js`](v2/BiWeeklySalesFunnel.js) | Current — review fixes below |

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
