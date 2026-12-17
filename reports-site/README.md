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

## Pages

* `…/exec`: Overview
* `…/exec?page=sales`: Sales. Add `&view=<name>` to open a view, or `&meet=1` for meeting mode.
* `…/exec?page=pre`: Pre-inspections
* `…/exec?page=balances`: Open balances
