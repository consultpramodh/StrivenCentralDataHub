# Reports site (Apps Script project "Reports")

One web app for Classic Fireplace & BBQ Store: **Overview · Sales · Pre-inspections · Open balances**.

It is its own Apps Script project. The Sales Snapshot project (`sales-snapshot/`) and the Pre-inspect Conversion
Report keep running as they are. This project only reads what they and the Hub already keep up to date. It runs no
sync and writes to no sheet.

| Page | Reads |
|---|---|
| Sales | Hub tab `BWR_SNAPSHOT` (saved nightly by the Sales Snapshot project), and `BWR_PROFILES` for the customer lookup |
| Pre-inspections | The three Striven reports the Pre-inspect Conversion Report uses, with that report's rules (`PI_RULES` in `Portal.js`) |
| Open balances | Hub tab `DATA_OPEN_BALANCES` (the Hub's Open Balance module) |

## Files

| In this folder | In the Apps Script editor |
|---|---|
| `Portal.js` | Script file `Portal` |
| `Portal.html` | HTML file `Portal` (the name must be exactly `Portal`) |
| `SalesPage.js` | Script file `SalesPage` |

`SalesPage.js` is a copy of the Sales Snapshot's page. Don't edit it. After changing
`sales-snapshot/BWR_SalesSnapshot.js`, make it again with `node reports-site/tools/make-sales-page.js`, then paste
it into the Reports project.

## Set up (once)

1. Go to script.google.com and choose **New project**. Name it "Reports".
2. Add the three files above.
3. Under **Project Settings → Script properties**, add:
   * `PREINSPECT_URL`, `SALESORDER_URL` and `INSTALL_URL`: the Striven report URLs, the same values as in the
     pre-inspection script. They contain access keys, so keep them out of code.
   * `PORTAL_URL` (optional): this web app's `/exec` link. Add it after the first deployment if links between pages
     open the wrong address.
4. Run `portalSetup` once and allow access. It starts a refresh every 30 minutes (Sales numbers from the Hub, and
   the Striven pre-inspect reports), so no visitor waits.
5. Go to **Deploy → New deployment → Web app**. Set Execute as: *Me*, and Who has access: *anyone in your
   organization* (or who you choose).

## How it loads (11.2)

* The site loads once. The menu stays at the top while you scroll, and Overview, Sales, Pre-inspections and Open
  balances switch in the browser without reloading. Each page keeps its filters and scroll position when you come back.
* `doGet` sends only what the server's cache already holds, so the first paint never waits on Striven or a sheet.
  Anything missing is fetched in the background (`portalLoad`), with a placeholder in its place.
* `portalKeepWarm` (every 30 minutes) fills the cache for all four pages: Sales numbers, the Overview's Sales summary,
  the Striven pre-inspect reports and the open balances. Cached copies last 6 hours, so one failed refresh is not seen.
* The browser keeps the last copy it saw of each report and shows it at once next time, then refreshes it. The status
  at the right of the menu says "Updating…", "Up to date" or "Showing the last saved copy".
* Sales runs inside the site, in a frame under the menu, with its own sticky bar. Meeting mode hides the site menu.
  `?page=sales&full=1` opens it as a page of its own, if the frame ever cannot load.

## Pages

* `…/exec`: Overview
* `…/exec?page=sales`: Sales. Add `&view=<name>` to open a view, or `&meet=1` for meeting mode. `&full=1` opens it on its own page.
* `…/exec?page=pre`: Pre-inspections
* `…/exec?page=balances`: Open balances

## Updating from 11.1 to 11.2

1. Paste `Portal.js` over the script file `Portal`, and `Portal.html` over the HTML file `Portal`. `SalesPage` is unchanged.
2. Run `portalSetup` once, so the cache holds the Overview's Sales summary and the open balances as well.
3. **Deploy → Manage deployments**, edit the web app, choose **Version: New version**, then **Deploy**. The link stays the same.

## 11.3: charts, colour, and open balances straight from Striven

- Each report has its own colour everywhere: Sales blue, Pre-inspections aqua, Open balances orange. The Overview cards
  are now charts (this fortnight vs before and last year, month-to-date against target with the projected pace, where
  every visited customer ended up, ageing columns), and Needs attention is a ranked bar chart. Hover any bar for its value.
- Pre-inspections adds dollars by stage, sales reps at a glance, a visit-to-installed timeline and install status.
  Open balances adds ageing columns (tap one to filter) and "Who owes the most".
- Open balances are read straight from Striven's open balance report every 30 minutes by `portalKeepWarm`, like the
  pre-inspections. The URL holds an access key, so it is never in code: it comes from this project's Script Property
  `STRIVEN_OPEN_BALANCE_REPORT_URL` if set, otherwise from the Hub's private tab `OPEN_BALANCE_PRIVATE_CONFIG`. If
  Striven cannot be read, the page falls back to the Hub tab `DATA_OPEN_BALANCES` and says how old it is.
- The menu is pinned to the top of every page: it no longer relies on the page scrolling (sticky), the page area under
  it scrolls on its own, so the menu stays put however Google's web app frame lays the page out.

Update: paste Portal.js into Portal.gs and Portal.html into Portal, save, then Deploy → Manage deployments → edit →
New version → Deploy. Run `portalKeepWarm` once to load the fresh open balances now (no new setup needed).
