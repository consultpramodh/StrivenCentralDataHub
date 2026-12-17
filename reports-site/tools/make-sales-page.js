#!/usr/bin/env node
// Makes reports-site/SalesPage.js (SalesPage.gs in the Reports project) from the Sales Snapshot's own page, so both
// projects show the same Sales page. Run it after changing sales-snapshot/BWR_SalesSnapshot.js:
//   node reports-site/tools/make-sales-page.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..');
const src = fs.readFileSync(path.join(root, 'sales-snapshot', 'BWR_SalesSnapshot.js'), 'utf8');
const ver = (src.match(/^const BWR_VERSION = '([^']+)';/m) || [])[1];
const start = src.indexOf('const BWR_PAGE_HTML = `');
const end = src.indexOf('</html>\n`;', start);
if (!ver || start < 0 || end < 0) throw new Error('BWR_VERSION or BWR_PAGE_HTML not found in BWR_SalesSnapshot.js');
const body = src.slice(start + 'const BWR_PAGE_HTML = '.length, end + '</html>\n`'.length);
if (/\$\{/.test(body)) throw new Error('The page template uses ${…}; it would not work outside its own file.');
const out = '/**\n * The Sales Snapshot\'s page, copied from sales-snapshot/BWR_SalesSnapshot.js (version ' + ver + ').\n' +
  ' * Made by reports-site/tools/make-sales-page.js. Do not edit here: change the Sales Snapshot, then run that again.\n */\n' +
  "const SALES_PAGE_VERSION = '" + ver + "';\n\nconst SALES_PAGE_HTML = " + body + ';\n';
fs.writeFileSync(path.join(root, 'reports-site', 'SalesPage.js'), out);
console.log('SalesPage.js written: Sales Snapshot page ' + ver + ', ' + Math.round(out.length / 1024) + ' KB');
