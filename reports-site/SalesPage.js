/**
 * The Sales Snapshot's page, copied from sales-snapshot/BWR_SalesSnapshot.js (version 10.9 · 2026-12-16).
 * Made by reports-site/tools/make-sales-page.js. Do not edit here: change the Sales Snapshot, then run that again.
 */
const SALES_PAGE_VERSION = '10.9 · 2026-12-16';

const SALES_PAGE_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sales Snapshot | Classic Fireplace &amp; BBQ Store</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,300..800&display=swap" rel="stylesheet">
<style>
  :root {
    --iron: #1E282E;      /* cast iron: the top of the page */
    --iron-2: #2A363D;
    --iron-line: rgba(255,255,255,.13);
    --stone: #E8ECEA;     /* hearth stone: the page */
    --slab: #F5F7F6;      /* lighter stone: the plot areas */
    --ink: #172024;
    --ink-2: #4F5D64;
    --ink-3: #75838A;
    --rule: #CBD3D2;
    --steel: #A3B2B9;     /* the two weeks before */
    --bar: #2E3E47;       /* these two weeks */
    --brass: #B98A2E;     /* goals and the latest value */
    --brass-hi: #D9AE57;
    --good: #2D7A55;  --good-hi: #6FD09C;
    --bad:  #B23A2E;  --bad-hi:  #F2958A;
    --mono-num: "tnum" 1, "lnum" 1;
  }
  * { box-sizing: border-box; }
  html { -webkit-text-size-adjust: 100%; }
  body { margin: 0; background: var(--stone); color: var(--ink);
    font: 400 15px/1.55 Archivo, "Helvetica Neue", Arial, sans-serif; font-variation-settings: "wdth" 100; }
  .wrap { max-width: 1800px; margin: 0 auto; padding: 0 clamp(20px, 3vw, 56px); }
  button, select { font: inherit; color: inherit; }
  :focus-visible { outline: 2px solid var(--brass-hi); outline-offset: 2px; }

  /* ---- Top: verdict and key figures, on iron */
  .hero { background: var(--iron); color: #fff; padding: 4px 0 0; }
  .bar { display: flex; align-items: center; justify-content: space-between; gap: 24px; flex-wrap: wrap; }
  .brand { display: flex; align-items: baseline; gap: 14px; }
  .brand b { font-size: 15px; font-weight: 650; letter-spacing: .01em; }
  .brand span { font-size: 15px; color: #9FB0B8; }
  .picker { display: flex; align-items: center; gap: 10px; color: #9FB0B8; font-size: 14px; }
  .picker select { appearance: none; -webkit-appearance: none; background: var(--iron-2); border: 1px solid rgba(255,255,255,.22);
    color: #fff; font-weight: 600; font-size: 15px; padding: 9px 40px 9px 14px; border-radius: 6px; cursor: pointer; min-width: 220px;
    background-image: linear-gradient(45deg, transparent 50%, var(--brass-hi) 50%), linear-gradient(135deg, var(--brass-hi) 50%, transparent 50%);
    background-position: calc(100% - 19px) 52%, calc(100% - 14px) 52%; background-size: 5px 5px; background-repeat: no-repeat; }
  .picker select:hover { border-color: var(--brass-hi); }
  .picker select option { color: #000; background: #fff; }
  .period { margin: 14px 0 6px; color: #9FB0B8; font-size: 15px; }
  h1 { margin: 0; max-width: 42ch; font-weight: 720; font-size: clamp(28px, 3.6vw, 44px); line-height: 1.02;
    font-variation-settings: "wdth" 72; letter-spacing: -.005em; }
  h1 .tone { display: inline-block; width: .34em; height: .34em; border-radius: 50%; margin-left: .18em; vertical-align: .12em; background: var(--steel); }
  h1 .tone.slow { background: var(--bad-hi); } h1 .tone.busy { background: var(--good-hi); }
  .lede { margin: 10px 0 0; max-width: 80ch; font-size: 16.5px; line-height: 1.5; color: #D3DCE0; }
  .figs { display: grid; grid-template-columns: repeat(6, 1fr); margin-top: 22px; border-top: 1px solid var(--iron-line); }
  .figs.n4 { grid-template-columns: repeat(4, 1fr); }
  .fig { padding: 14px 18px 14px 0; margin-right: 22px; border-right: 1px solid var(--iron-line); min-width: 0; }
  .fig:last-child { border-right: 0; margin-right: 0; }
  .fig .lab { font-size: 13.5px; color: #A9B8BF; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .fig .val { font-size: 32px; line-height: 1.05; margin: 6px 0 4px; font-weight: 560; font-variation-settings: "wdth" 108;
    font-feature-settings: var(--mono-num); letter-spacing: -.01em; }
  .fig .chg { font-size: 13px; color: #A9B8BF; min-height: 0; font-feature-settings: var(--mono-num); }
  .fig .chg b { font-weight: 650; color: #E7EDF0; }
  .fig .chg b.up { color: var(--good-hi); } .fig .chg b.down { color: var(--bad-hi); }
  .fig svg { display: block; width: 100%; height: 34px; margin: 8px 0 6px; overflow: visible; }
  .fig .norm { min-height: 0; }
  .fignote { margin: 0; padding: 0 0 14px; font-size: 12.5px; color: #8FA0A8; }
  .fig .norm { font-size: 12.5px; color: #8FA0A8; font-feature-settings: var(--mono-num); }
  .flag { display: inline-flex; align-items: center; gap: 5px; font-size: 12px; font-weight: 650; padding: 2px 8px 2px 6px;
    border-radius: 999px; margin-bottom: 6px; }
  .flag.low { background: rgba(242,149,138,.16); color: var(--bad-hi); }
  .flag.high { background: rgba(111,208,156,.15); color: var(--good-hi); }
  .flag.neutral { background: rgba(255,255,255,.08); color: #C9D3D8; }

  /* ---- Sections: a title rail on the left, the evidence on the right */
  main { padding: 0 0 40px; }
  .sec { display: grid; grid-template-columns: 230px minmax(0, 1fr); gap: 32px; padding: 26px 0; scroll-margin-top: 64px; border-top: 1px solid var(--rule); }
  .sec:first-child { border-top: 0; }
  .rail h2 { margin: 0 0 8px; font-size: 20px; line-height: 1.15; font-weight: 680; font-variation-settings: "wdth" 84; }
  .rail p { margin: 0; color: var(--ink-2); font-size: 14.5px; max-width: 34ch; }
  .rail .key { margin-top: 12px; display: grid; gap: 6px; font-size: 13px; color: var(--ink-2); }
  .rail .key i { display: inline-block; width: 14px; height: 10px; border-radius: 2px; margin-right: 8px; vertical-align: -1px; }
  .rail .key i.tick { width: 3px; height: 14px; margin: 0 13px 0 6px; vertical-align: -3px; }
  .rail .say { margin: 0 0 8px; color: var(--ink); font-size: 15px; line-height: 1.5; max-width: 36ch; }
  .rail .how { margin: 0; color: var(--ink-3); font-size: 13.5px; max-width: 36ch; }
  .fig .unit { font-size: 12.5px; color: #A9B8BF; margin: -2px 0 6px; }
  .fig .split { display: grid; gap: 2px; font-size: 12.5px; color: #A9B8BF; margin: 0 0 8px; font-feature-settings: var(--mono-num); }
  .fig .split span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .fig .split b { color: #E7EDF0; font-weight: 600; }
  .fig .split i, .tkey i { display: inline-block; width: 8px; height: 8px; border-radius: 2px; margin-right: 6px; vertical-align: 0; }

  /* orders created by type */
  .types table { margin-top: 22px; }
  .types td .sw { display: inline-block; width: 10px; height: 10px; border-radius: 2px; margin-right: 9px; vertical-align: -1px; }
  .types td.chg.up { color: var(--good); } .types td.chg.down { color: var(--bad); }
  .types td .sub.low { color: var(--bad); font-weight: 600; } .types td .sub.high { color: var(--good); font-weight: 600; }
  .types tr.tot td { font-weight: 650; border-bottom: 0; }
  .types th.chg, .types td.chg { padding-left: 28px; }
  .fig .norm .flag { margin: 0 6px 6px 0; }
  .figs.n5 { grid-template-columns: repeat(5, 1fr); }
  .row.brk { grid-template-columns: 150px minmax(0, 1fr) 260px; }
  .pair { display: grid; gap: 4px; }
  .ln { display: flex; align-items: center; gap: 10px; height: 16px; }
  .ln i { display: block; height: 12px; border-radius: 0 3px 3px 0; min-width: 2px; }
  .ln i.now { background: var(--bar); } .ln i.was { background: var(--steel); }
  .ln span { font-size: 13.5px; font-weight: 620; font-feature-settings: var(--mono-num); white-space: nowrap; }
  .ln span.dim { font-weight: 400; color: var(--ink-3); }
  .note { color: var(--ink-2); font-size: 14.5px; }
  .plot { background: var(--slab); border-radius: 10px; padding: 18px 22px; }
  .rail, .plot, .sec > * { min-width: 0; }

  /* waterfall */
  .wf { overflow-x: auto; }
  .wf svg { width: 100%; min-width: 620px; height: auto; display: block; overflow: visible; }
  .wf text { font-family: inherit; font-feature-settings: var(--mono-num); }

  /* store / rep rows */
  .rows { display: grid; gap: 2px; }
  .row { display: grid; grid-template-columns: 150px 1fr 120px 130px; align-items: center; gap: 22px; padding: 7px 0;
    border-bottom: 1px solid #E1E6E5; }
  .row:last-child { border-bottom: 0; }
  .row .nm { font-weight: 620; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .track { position: relative; height: 22px; }
  .track .fill { position: absolute; left: 0; top: 4px; height: 14px; background: var(--bar); border-radius: 0 4px 4px 0; }
  .track .was { position: absolute; top: 0; width: 3px; height: 22px; background: var(--steel); border-radius: 2px; transform: translateX(-1px); }
  .track .goal { position: absolute; top: -3px; width: 2px; height: 28px; background: var(--brass); }
  .track .goal span { position: absolute; top: -17px; left: 50%; transform: translateX(-50%); font-size: 11.5px; color: #8A6A22; white-space: nowrap; }
  .num { text-align: right; font-feature-settings: var(--mono-num); }
  .num b { display: block; font-size: 16px; font-weight: 620; }
  .num small, .sub { display: block; font-size: 12.5px; color: var(--ink-3); }
  .num small.up { color: var(--good); } .num small.down { color: var(--bad); }
  .q { font-feature-settings: var(--mono-num); font-size: 14px; display: grid; grid-template-columns: auto 1fr; column-gap: 10px; align-items: baseline; }
  .q .qn { grid-row: 1; grid-column: 1; } .q > .sub { grid-row: 1; grid-column: 2; text-align: right; margin: 0; font-size: 12.5px; } .q .rd { grid-row: 2; grid-column: 1 / -1; }
  .q .sub.low { color: var(--bad); font-weight: 600; } .q .sub.high { color: var(--good); font-weight: 600; }
  .others { margin-top: 18px; font-size: 14px; color: var(--ink-2); }

  /* steps */
  .steps .row { grid-template-columns: 230px 1fr 230px; }
  .steps .fill.late { background: var(--bad); }
  .steps .num b { font-size: 18px; }

  /* orders to chase */
  .chips { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 18px; }
  .chip { border: 1px solid var(--rule); background: transparent; border-radius: 999px; padding: 6px 13px; font-size: 13.5px; cursor: pointer; color: var(--ink-2); }
  .chip b { color: var(--ink); font-weight: 650; margin-left: 4px; font-feature-settings: var(--mono-num); }
  .chip:hover { border-color: var(--ink-3); }
  .chip[aria-pressed="true"] { background: var(--iron); border-color: var(--iron); color: #D3DCE0; }
  .chip[aria-pressed="true"] b { color: #fff; }
  table { width: 100%; border-collapse: collapse; font-size: 14.5px; }
  th { text-align: left; font-weight: 600; font-size: 12.5px; color: var(--ink-3); padding: 0 12px 10px 0; border-bottom: 1px solid var(--rule); }
  td { padding: 12px 12px 12px 0; border-bottom: 1px solid #DDE3E2; vertical-align: top; }
  td.c b { font-weight: 620; } td .sub { margin-top: 2px; }
  th.r, td.r { text-align: right; padding-right: 0; font-feature-settings: var(--mono-num); }
  td.days { font-feature-settings: var(--mono-num); white-space: nowrap; }
  td.days.old { color: var(--bad); font-weight: 620; }
  td.v { width: 210px; }
  .vbar { display: flex; align-items: center; justify-content: flex-end; gap: 10px; }
  .vbar i { display: block; height: 8px; background: var(--brass); border-radius: 0 3px 3px 0; opacity: .85; }
  .more { margin-top: 16px; background: none; border: 1px solid var(--rule); border-radius: 6px; padding: 8px 14px; cursor: pointer; font-size: 14px; }
  .more:hover { border-color: var(--ink-3); }
  .empty { padding: 26px 0; color: var(--ink-2); }

  /* 6-month trend */
  .tabs { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 14px; }
  .tab { border: 1px solid var(--rule); background: transparent; border-radius: 6px; padding: 7px 13px; font-size: 13.5px; cursor: pointer; color: var(--ink-2); }
  .tab:hover { border-color: var(--ink-3); }
  .tab[aria-selected="true"] { background: var(--iron); border-color: var(--iron); color: #fff; font-weight: 600; }
  .tc { overflow-x: auto; }
  .tc svg { width: 100%; height: auto; display: block; overflow: visible; }
  .tc text, .ag text { font-family: inherit; font-feature-settings: var(--mono-num); }

  /* quotes against normal: a band and a dot */
  .rd { position: relative; height: 22px; margin: 2px 0 4px; }
  .rd .ax { position: absolute; left: 0; right: 0; top: 10px; height: 2px; background: #DCE2E1; border-radius: 1px; }
  .rd .band { position: absolute; top: 5px; height: 12px; background: #C9D2D5; border-radius: 6px; }
  .rd .dot { position: absolute; top: 4px; width: 14px; height: 14px; margin-left: -7px; border-radius: 50%; background: var(--bar); border: 2px solid var(--slab); }
  .rd .dot.low { background: var(--bad); } .rd .dot.high { background: var(--good); }
  .q .qn { font-size: 13px; color: var(--ink-2); }
  .q .qn b { color: var(--ink); font-weight: 650; }

  /* work in hand */
  .pipe { display: flex; gap: 2px; height: 46px; }
  .pipe i { display: block; height: 100%; min-width: 3px; }
  .pipe i:first-child { border-radius: 6px 0 0 6px; } .pipe i:last-child { border-radius: 0 6px 6px 0; }
  .pipe-k { display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; margin-top: 18px; }
  .pipe-k > div { border-top: 4px solid; padding-top: 10px; }
  .pipe-k .l { font-size: 13px; color: var(--ink-2); }
  .pipe-k .v { font-size: 24px; font-weight: 600; font-variation-settings: "wdth" 104; font-feature-settings: var(--mono-num); margin: 2px 0; }
  .pipe-k .s { font-size: 12.5px; color: var(--ink-3); font-feature-settings: var(--mono-num); }
  .pipe-sum { display: flex; justify-content: space-between; gap: 16px; font-size: 13px; color: var(--ink-2); margin-bottom: 8px; }
  .pipe-sum b { color: var(--ink); }

  /* how old the orders to chase are */
  .ag { margin-bottom: 26px; }
  .ag-key { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 12.5px; color: var(--ink-2); margin-bottom: 12px; }
  .ag-key i { display: inline-block; width: 12px; height: 10px; border-radius: 2px; margin-right: 6px; vertical-align: -1px; }
  .ag-row { display: grid; grid-template-columns: 200px 1fr 70px; gap: 14px; align-items: center; padding: 6px 0; cursor: pointer;
    background: none; border: 0; width: 100%; text-align: left; border-radius: 6px; }
  .ag-row:hover .nm { text-decoration: underline; }
  .ag-row.dim { opacity: .38; }
  .ag-row .nm { font-size: 13.5px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ag-row .st { display: flex; gap: 2px; height: 20px; }
  .ag-row .st i { display: block; height: 100%; overflow: hidden; }
  .ag-row .st i span { display: block; padding: 0 5px; font-size: 11px; line-height: 20px; font-style: normal; font-weight: 650; color: #fff; white-space: nowrap; font-feature-settings: var(--mono-num); }
  .ag-row .st i:first-child { border-radius: 3px 0 0 3px; } .ag-row .st i:last-child { border-radius: 0 3px 3px 0; }
  .ag-row .t { text-align: right; font-size: 13.5px; font-weight: 620; font-feature-settings: var(--mono-num); }
  .ag-h { font-size: 12.5px; color: var(--ink-3); margin: 0 0 8px; }

  a.sv { color: inherit; text-decoration: none; border-bottom: 1px solid transparent; }
  a.sv:hover { border-bottom-color: currentColor; }
  a.sv .ext { color: var(--ink-3); font-size: 11px; }
  td .sub a.sv { color: var(--ink-2); }

  footer { border-top: 1px solid var(--rule); padding: 26px 0 0; color: var(--ink-3); font-size: 13px; }
  details summary { cursor: pointer; color: var(--ink-2); font-size: 14px; }
  details ul { margin: 12px 0 0; padding-left: 18px; max-width: 90ch; color: var(--ink-2); }
  details li { margin: 5px 0; }
  footer p { margin: 18px 0 0; }

  #tip { position: fixed; pointer-events: none; z-index: 10; background: var(--ink); color: #fff; font-size: 13px; line-height: 1.4;
    padding: 7px 10px; border-radius: 6px; max-width: 260px; opacity: 0; transition: opacity .08s; font-feature-settings: var(--mono-num); }
  #tip.on { opacity: 1; }

  /* period switch above the trend */
  .seg { display: inline-flex; border: 1px solid var(--rule); border-radius: 8px; padding: 3px; gap: 3px; margin-bottom: 12px; flex-wrap: wrap; }
  .seg button { border: 0; background: none; padding: 7px 12px; border-radius: 6px; cursor: pointer; font-size: 13.5px; color: var(--ink-2); }
  .seg button[aria-pressed="true"] { background: var(--iron); color: #fff; font-weight: 600; }
  .tw { overflow-x: auto; -webkit-overflow-scrolling: touch; }
  .mtable { margin-top: 20px; }
  .mtable td.up { color: var(--good); } .mtable td.down { color: var(--bad); }

  /* days from Created to Fully Invoiced */
  .tsel { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 16px; }
  .tsel button { display: inline-flex; align-items: baseline; gap: 8px; padding: 7px 12px; border: 1px solid var(--rule); border-radius: 8px; background: #fff; color: var(--ink); font: inherit; font-size: 13.5px; cursor: pointer; }
  .tsel button b { font-weight: 650; font-feature-settings: var(--mono-num); color: var(--ink-2); } .tsel button b.late { color: var(--bad); }
  .tsel button:hover { border-color: var(--ink-3); }
  .tsel button[aria-pressed="true"] { background: var(--iron); border-color: var(--iron); color: #fff; } .tsel button[aria-pressed="true"] b { color: #fff; }
  .tall { margin-bottom: 10px; } .tall .big { font-size: 26px; font-weight: 650; font-feature-settings: var(--mono-num); margin-right: 10px; }
  .tov { display: grid; gap: 2px; }
  .tov-r { display: grid; grid-template-columns: 300px minmax(0, 1fr) 80px; align-items: center; gap: 14px; padding: 6px 4px; border: 0; border-radius: 6px; background: transparent; font: inherit; color: var(--ink); text-align: left; cursor: pointer; }
  .tov-r:hover { background: #EBF0EF; }
  .tov-r .nm { font-size: 14px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .tov-r .nm .sub { display: inline; margin-left: 8px; font-weight: 400; }
  .tov-r .tr { position: relative; height: 14px; }
  .tov-r .tr i { position: absolute; left: 0; top: 0; height: 14px; border-radius: 0 3px 3px 0; background: #3F678C; } .tov-r .tr i.late { background: var(--bad); }
  .tov-r .tr em { position: absolute; top: -3px; width: 2px; height: 20px; background: var(--brass); }
  .tov-r .d { text-align: right; font-weight: 650; font-feature-settings: var(--mono-num); font-size: 14px; } .tov-r .d.late { color: var(--bad); }
  .tnote { margin-top: 10px; }
  .tg { padding: 10px 0 12px; border-bottom: 1px solid #E1E6E5; }
  .tg:last-child { border-bottom: 0; }
  .tg-top { display: grid; grid-template-columns: 1fr auto; gap: 4px 16px; align-items: baseline; }
  .tg-top b.nm { font-size: 15px; font-weight: 650; }
  .tg-top .tot { text-align: right; font-feature-settings: var(--mono-num); }
  .tg-top .tot b { font-size: 20px; font-weight: 640; }
  .tg-bar { position: relative; display: flex; height: 18px; margin: 6px 0 6px; }
  .tg-bar i { display: block; height: 100%; min-width: 2px; border-right: 2px solid var(--slab); }
  .tg-bar i:first-child { border-radius: 4px 0 0 4px; } .tg-bar i:last-of-type { border-radius: 0 4px 4px 0; border-right: 0; }
  .tg-bar .goal { position: absolute; top: -4px; width: 2px; height: 26px; background: var(--brass); }
  .tg-steps { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px 18px; font-size: 13px; color: var(--ink-2); }
  .tg-steps li { font-feature-settings: var(--mono-num); }
  .tg-steps li b { color: var(--ink); }
  .tg-steps li i { display: inline-block; width: 10px; height: 10px; border-radius: 2px; margin-right: 6px; vertical-align: -1px; }
  .tg-steps li .late { color: var(--bad); font-weight: 600; }
  .tg .sub { margin-top: 6px; }

  /* open sales orders by age */
  .mx { font-size: 13.5px; }
  .mx th, .mx td { white-space: nowrap; }
  .mx td.cell { cursor: pointer; padding: 8px 10px; text-align: right; font-feature-settings: var(--mono-num); border-left: 2px solid var(--slab); }
  .mx td.cell b { display: block; font-weight: 620; } .mx td.cell small { display: block; color: var(--ink-3); font-size: 12px; }
  .mx td.cell:hover, .mx td.cell.on { outline: 2px solid var(--iron); outline-offset: -2px; }
  .mx td.cell.zero { color: var(--ink-3); cursor: default; }
  .mx tr.tot td { font-weight: 650; border-bottom: 0; }
  .mx th:first-child, .mx td:first-child { position: sticky; left: 0; z-index: 1; background: var(--slab); }
  .split-by { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin: 26px 0 10px; font-size: 13.5px; color: var(--ink-2); }
  .split-by .seg { margin: 0; }
  .olist { margin-top: 18px; }
  .olist h3 { font-size: 15px; margin: 0 0 8px; }

  #collect-more .qtiles, #units-more .qtiles { margin-top: 14px; } #units-more details.dt { margin-top: 12px; }
  #units-more td .sub { font-size: 11.5px; color: var(--ink-3); }
  #units-more td.inm, #svci-box td.inm { max-width: 46ch; } #svci-box td.sku { white-space: nowrap; font-size: 12.5px; color: var(--ink-2); } #svci-box td.inm .sub { display: block; } #svci-box td.inm .only-s { display: none; } #svci-box td.r, #svci-box th.r { padding-left: 12px; white-space: nowrap; } #svci-box td.r.sub { padding-right: 12px; color: var(--ink-3); } #units-more td.sku { font-feature-settings: var(--mono-num); white-space: nowrap; font-size: 12.5px; color: var(--ink-2); }
  #units-more td.inm .sub { display: block; }
  .cu { color: var(--good); font-weight: 600; } .cd { color: var(--bad); font-weight: 600; }
  .ubar { display: flex; flex-wrap: wrap; gap: 10px 18px; align-items: center; } .ubar .seg { margin: 0 0 10px; }
  .seg button[disabled] { opacity: .45; cursor: not-allowed; }
  .csrch { position: relative; max-width: 640px; } .csrch input { width: 100%; font: inherit; font-size: 15px; padding: 10px 14px; border: 1px solid #C9D3D2; border-radius: 8px; background: #fff; }
  .clist { display: flex; flex-direction: column; gap: 4px; margin-top: 6px; }
  .cpick { text-align: left; font: inherit; background: #fff; border: 1px solid var(--rule); border-radius: 8px; padding: 8px 12px; cursor: pointer; display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
  .cpick:hover { border-color: var(--iron); } .cpick span { color: var(--ink-3); font-size: 13px; }
  .cprof { margin-top: 14px; } .chead h3 { margin: 0 0 2px; font-size: 22px; } .cflags { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 0 12px; }
  .cf { display: inline-block; font-size: 12px; font-weight: 600; padding: 3px 9px; border-radius: 99px; background: #E4E9E8; color: var(--ink-2); }
  .cf.quote { background: #F3E6C9; color: #7A5A12; } .cf.work { background: #DCE7F0; color: #2F5574; } .cf.owe, .cf.due { background: #F4D9D4; color: #8E2F22; } .cf.ok { background: #DDEBDD; color: #2F6B36; }
  .ctime { margin: 10px 0 6px; } #cust-prof th, #cust-prof td { padding-left: 14px; } #cust-prof th:first-child, #cust-prof td:first-child { padding-left: 0; } #cust-prof td.r, #cust-prof th.r { white-space: nowrap; } #cust-prof td.sku { white-space: nowrap; font-size: 12.5px; color: var(--ink-2); }
  .mgrid table { width: 100%; border-collapse: collapse; }
  .mgrid th, .mgrid td { white-space: nowrap; padding: 8px 14px; }
  .mgrid .gt { background: rgba(255,255,255,.55); }
  .mgrid tr.gh th { text-align: center; font-weight: 650; color: var(--ink); border-bottom: 0; padding: 10px 14px 0; }
  .mgrid tr.gh th span { display: block; padding-bottom: 6px; border-bottom: 2px solid var(--iron); }
  .mgrid tr.gh th.mo { text-align: left; vertical-align: bottom; border-bottom: 1px solid var(--rule); padding-bottom: 8px; }
  .mgrid tr.gh2 th { font-weight: 500; font-size: 11.5px; color: var(--ink-3); padding-top: 6px; border-bottom: 1px solid var(--rule); vertical-align: bottom; }
  .mgrid small { display: block; font-size: 11.5px; color: var(--ink-3); font-weight: 400; margin-top: 1px; }
  .mgrid td.v b { font-weight: 600; } .mgrid td.ge, .mgrid th.ge { padding-right: 18px; }
  .mgrid tbody td { border-bottom: 1px solid var(--rule); } .mgrid tr.now td.mo { font-weight: 650; }
  @media (max-width: 1320px) { .mgrid .hide-m { display: none; } }
  @media (max-width: 1440px) { .mgrid th, .mgrid td { padding: 8px 9px; } .mgrid td.ge, .mgrid th.ge { padding-right: 12px; } .mgrid tr.gh th { padding: 10px 9px 0; } }
  @media (max-width: 700px) { .mgrid th, .mgrid td { padding: 7px 8px; } } .ubnote { margin: -2px 0 10px; font-size: 12px; } .ubnote:empty { display: none; } .uchg { margin: 2px 0 0; text-align: right; font-size: 11.5px; }
  .skuc { display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0 6px; }
  .skuc input, .skuc select { font: inherit; font-size: 14px; padding: 7px 10px; border: 1px solid #C9D3D2; border-radius: 6px; background: #fff; color: var(--ink); }
  .skuc input { flex: 1 1 220px; min-width: 0; } .skut { margin: 4px 0 8px; } #units-more td.r, #units-more th.r { padding-left: 14px; white-space: nowrap; } #collect-more .pl { padding-left: 28px; } #collect-more details.dt { margin-top: 12px; }
  /* customers quoted and their options */
  .qtiles { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
  .qt { background: #fff; border-radius: 8px; padding: 10px 14px; display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  .qt .l { font-size: 12.5px; color: var(--ink-3); } .qt b { font-size: 24px; font-weight: 620; font-feature-settings: var(--mono-num); }
  .qt .c { font-size: 12.5px; font-weight: 650; color: var(--ink-3); } .qt .c.up { color: var(--good); } .qt .c.down { color: var(--bad); }
  .qt .w { font-size: 12px; color: var(--ink-3); }
  .qh { font-size: 14px; margin: 18px 0 8px; } .qbar + .ag-key { margin-top: 10px; }
  .qbar { display: flex; height: 26px; border-radius: 6px; overflow: hidden; background: #E4E9E8; }
  .qbar i { display: flex; align-items: center; justify-content: center; min-width: 2px; }
  .qbar i span { font-size: 12px; font-weight: 650; color: #fff; font-style: normal; } .qbar i span.dk { color: var(--ink); }
  table.qm th + th, table.qm td + td { padding-left: 18px; } table.qm .qn { font-weight: 650; color: var(--ink); }
  table.qm td.days { white-space: nowrap; }
  .qs { font-size: 12px; font-weight: 650; padding: 2px 8px; border-radius: 999px; white-space: nowrap; }
  .qs.approved { background: rgba(45,122,85,.13); color: var(--good); } .qs.open { background: rgba(205,164,83,.2); color: #7A5A16; } .qs.closed { background: rgba(46,62,71,.1); color: var(--ink-3); }
  @media (max-width: 700px) { .qtiles { grid-template-columns: repeat(2, minmax(0, 1fr)); } }

  /* store targets */
  .tgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 16px; }
  .tgrid .tcard.total { grid-column: 1 / -1; }
  .tcard { background: var(--slab); border-radius: 10px; padding: 16px 18px 12px; min-width: 0; }
  .tcard.total { grid-column: 1 / -1; }
  .tcard .hd { display: flex; justify-content: space-between; align-items: center; gap: 10px; }
  .tcard .hd b { font-size: 15px; font-weight: 650; }
  .pill { font-size: 12px; font-weight: 650; padding: 2px 9px; border-radius: 999px; white-space: nowrap; }
  .pill.ahead { background: rgba(45,122,85,.13); color: var(--good); } .pill.on { background: rgba(46,62,71,.1); color: var(--bar); }
  .pill.behind { background: rgba(178,58,46,.12); color: var(--bad); }
  .tcard .fig2 { margin: 8px 0 2px; font-feature-settings: var(--mono-num); font-size: 13.5px; color: var(--ink-2); }
  .tcard .fig2 b { font-size: 22px; color: var(--ink); font-weight: 620; margin-right: 4px; }
  .tcard .tch { min-width: 0; margin-top: 6px; }
  .tcard svg { display: block; max-width: 100%; overflow: visible; }
  .tcard.total { display: grid; grid-template-columns: minmax(220px, 300px) minmax(0, 1fr); column-gap: 28px; align-items: start; }
  .tcard.total .hd { grid-column: 1 / -1; }
  .tcard.total .tch { margin-top: 0; }
  @media (max-width: 760px) { .tcard.total { grid-template-columns: minmax(0, 1fr); } .tcard.total .tch { margin-top: 6px; } }
  .tcard svg text { font-family: inherit; font-feature-settings: var(--mono-num); }

  @media (min-width: 1500px) { .sec { grid-template-columns: 280px minmax(0, 1fr); gap: 40px; } .rail p, .rail .say, .rail .how { max-width: 40ch; } }
  @media (max-width: 1100px) {
    .figs, .figs.n4, .figs.n5 { grid-template-columns: repeat(3, 1fr); }
    .fig:nth-child(3n) { border-right: 0; margin-right: 0; }
    .fig:nth-child(n+4) { border-top: 1px solid var(--iron-line); }
  }
  @media (max-width: 860px) {
    .wrap { padding: 0 20px; }
    .tabs { flex-wrap: nowrap; overflow-x: auto; padding-bottom: 4px; -webkit-overflow-scrolling: touch; }
    .tab { white-space: nowrap; flex: 0 0 auto; }
    .picker { width: 100%; } .picker select { flex: 1; min-width: 0; }
    .tgrid { grid-template-columns: repeat(2, 1fr); }
    .tg-steps { grid-template-columns: 1fr; }
    .period { margin-top: 30px; } .figs { margin-top: 32px; }
    .sec { grid-template-columns: minmax(0, 1fr); gap: 14px; padding: 22px 0; }
    .row { grid-template-columns: 110px 1fr 96px; }
    .tsel { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; margin: 0 -14px 14px; padding: 0 14px; } .tsel::-webkit-scrollbar { display: none; } .tsel button { white-space: nowrap; flex: none; }
    .tov-r { grid-template-columns: minmax(0, 1fr) 70px; gap: 4px 10px; } .tov-r .nm { white-space: normal; } .tov-r .tr { grid-column: 1 / -1; grid-row: 2; }
    .row.brk { grid-template-columns: 110px minmax(0, 1fr); gap: 4px 14px; } .row.brk .q { grid-column: 1 / -1; }
    .row .q { display: none; }
    .steps .row { grid-template-columns: 1fr 110px; } .steps .track { grid-column: 1 / -1; grid-row: 2; }
    td.v { width: auto; } .vbar i { display: none; } .hide-s { display: none; }
    .pipe-k { grid-template-columns: repeat(2, 1fr); }
    .ag-row { grid-template-columns: 130px 1fr 56px; }
    .plot.tc { padding: 18px 14px; }
  }
  @media (max-width: 560px) {
    .tgrid { grid-template-columns: 1fr; }
    .plot { padding: 18px 14px; }
    .mx { font-size: 12.5px; } .mx td.cell { padding: 7px 6px; }
    .mx th:first-child, .mx td:first-child { white-space: normal; min-width: 96px; max-width: 110px; box-shadow: 6px 0 6px -6px rgba(0,0,0,.25); }
    .mx th { white-space: normal; }
    .chip, .tab, .seg button, .more { min-height: 38px; }
    .lede { font-size: 17px; }
    table.cards thead { display: none; }
    table.cards tr { display: grid; grid-template-columns: 1fr auto; gap: 2px 12px; padding: 12px 0; border-bottom: 1px solid #DDE3E2; }
    table.cards td { border: 0; padding: 0; }
    table.cards td.c { grid-column: 1; grid-row: 1; } table.cards td.r { grid-column: 2; grid-row: 1; text-align: right; }
    table.cards td.why { grid-column: 1; grid-row: 2; color: var(--ink-2); font-size: 13px; } table.cards td.days { grid-column: 2; grid-row: 2; text-align: right; font-size: 13px; }
    table.qm td + td { padding-left: 0; }
    #svci-box td.inm { max-width: 52vw; } #svci-box td.inm .only-s { display: block; }
    #units-more td.inm { max-width: 48vw; } #units-more td.inm .sub { display: none; }
    #units-more .nm2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    #units-more td.r, #units-more th.r { padding-left: 8px; }
    .figs, .figs.n4, .figs.n5 { grid-template-columns: repeat(2, 1fr); }
    .fig:nth-child(3n) { border-right: 1px solid var(--iron-line); margin-right: 22px; }
    .fig:nth-child(2n) { border-right: 0; margin-right: 0; }
    .fig:nth-child(n+3) { border-top: 1px solid var(--iron-line); }
    .fig .val { font-size: 32px; }
  }
  details.dt { margin-top: 14px; }
  details.dt > summary { display: inline-flex; cursor: pointer; font-size: 14px; font-weight: 600; color: var(--ink-2); padding: 6px 0; list-style: none; }
  details.dt > summary::-webkit-details-marker { display: none; }
  details.dt > summary::before { content: "+"; display: inline-block; width: 18px; font-weight: 700; }
  details.dt[open] > summary::before { content: "−"; }
  /* Sticky bar: store picker, jump to a section, open every table */
  .jump { position: sticky; top: 0; z-index: 20; background: var(--iron); color: #fff; border-bottom: 1px solid var(--iron-line); box-shadow: 0 2px 10px rgba(0,0,0,.18); }
  .jbrand { display: flex; flex-direction: column; line-height: 1.15; flex: none; margin-right: 4px; }
  .jbrand b { font-size: 13.5px; font-weight: 650; } .jbrand span { font-size: 12px; color: #9FB0B8; }
  .jump-in { display: flex; align-items: center; gap: 14px; min-height: 56px; }
  .vp { position: relative; flex: none; }
  .vp-btn { display: flex; align-items: center; gap: 10px; height: 40px; padding: 0 14px; border-radius: 8px; border: 1px solid rgba(255,255,255,.28); background: var(--iron-2); color: #fff; font: inherit; font-size: 14.5px; cursor: pointer; }
  .vp-btn .vp-k { color: #9FB0B8; font-size: 12.5px; }
  .vp-btn::after { content: ""; width: 7px; height: 7px; margin-left: 4px; border-right: 2px solid var(--brass-hi); border-bottom: 2px solid var(--brass-hi); transform: rotate(45deg) translateY(-2px); transition: transform .15s; }
  .vp-btn[aria-expanded="true"]::after { transform: rotate(-135deg) translate(-2px, 0); }
  .vp-panel { position: absolute; top: calc(100% + 8px); left: 0; width: min(620px, calc(100vw - 32px)); max-height: 70vh; overflow: auto; background: #fff; border-radius: 12px;
    box-shadow: 0 16px 48px rgba(16,24,28,.22); padding: 16px; z-index: 30; }
  .vp-g + .vp-g { margin-top: 14px; }
  .vp-g h4 { margin: 0 0 8px; font-size: 11.5px; font-weight: 650; text-transform: uppercase; letter-spacing: .07em; color: var(--ink-3); }
  .vp-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 8px; }
  .vp-opt { position: relative; text-align: left; border: 1px solid var(--rule); background: var(--slab); color: var(--ink); border-radius: 9px; padding: 9px 12px; cursor: pointer; font: inherit; }
  .vp-opt:hover, .vp-opt:focus-visible { border-color: var(--ink-3); }
  .vp-opt[aria-pressed="true"] { border-color: var(--iron); background: var(--iron); color: #fff; }
  .vp-opt .nm { display: block; font-weight: 640; font-size: 14.5px; padding-right: 14px; }
  .vp-opt .fg { display: block; margin-top: 2px; font-size: 12.5px; color: var(--ink-3); font-feature-settings: var(--mono-num); }
  .vp-opt[aria-pressed="true"] .fg { color: #C6D0D4; }
  .vp-opt .fg .up { color: var(--good); } .vp-opt .fg .down { color: var(--bad); }
  .vp-opt[aria-pressed="true"] .fg .up { color: var(--good-hi); } .vp-opt[aria-pressed="true"] .fg .down { color: var(--bad-hi); }
  .vp-opt .dot { position: absolute; top: 12px; right: 11px; width: 8px; height: 8px; border-radius: 50%; }
  .vp-opt .dot.slow { background: var(--bad); } .vp-opt .dot.busy { background: var(--good); }
  .links { display: flex; gap: 2px; overflow-x: auto; scrollbar-width: none; flex: 1; min-width: 0; }
  .links::-webkit-scrollbar { display: none; }
  .links.more-r { -webkit-mask-image: linear-gradient(90deg, #000 85%, transparent); mask-image: linear-gradient(90deg, #000 85%, transparent); }
  @media (max-width: 1500px) { .jbrand { max-width: 118px; } .jbrand b { font-size: 12.5px; } .jbrand span { display: none; } }
  .links a { white-space: nowrap; padding: 8px 7px; border-radius: 6px; color: #B9C6CC; text-decoration: none; font-size: 13px; font-weight: 560; }
  .links a:hover { color: #fff; background: rgba(255,255,255,.08); }
  .links a.on { color: #fff; background: rgba(255,255,255,.1); box-shadow: inset 0 -2px 0 var(--brass-hi); }
  .dtall { flex: none; height: 34px; padding: 0 12px; border: 1px solid var(--brass-hi); border-radius: 8px; background: transparent; color: var(--brass-hi); font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
  .dtall:hover { background: var(--brass-hi); color: var(--iron); }
  /* What changed */
  .eq { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr) auto minmax(0, 1fr); gap: 10px; align-items: stretch; }
  .eq .t { display: grid; gap: 2px; background: #fff; border: 1px solid #DDE3E2; border-radius: 10px; padding: 12px 14px; }
  .eq .t.main { border-color: var(--iron); box-shadow: inset 0 0 0 1px var(--iron); }
  .eq .l { font-size: 12.5px; color: var(--ink-3); } .eq .v { font-size: 26px; font-weight: 650; font-feature-settings: var(--mono-num); line-height: 1.1; }
  .eq .c { font-size: 13px; font-weight: 650; font-feature-settings: var(--mono-num); } .eq .c.up { color: var(--good); } .eq .c.down { color: var(--bad); }
  .eq .w { font-size: 12.5px; color: var(--ink-3); font-feature-settings: var(--mono-num); }
  .eq .op { align-self: center; font-size: 24px; font-weight: 300; color: var(--ink-3); }
  .bb { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 28px; margin-top: 18px; }
  .bb h3 { margin: 0 0 8px; font-size: 13.5px; font-weight: 650; color: var(--ink-2); }
  .dv { display: grid; grid-template-columns: 170px minmax(0, 1fr) 80px; gap: 10px; align-items: center; padding: 5px 0; font-size: 13.5px; }
  .dv .tk { position: relative; height: 16px; } .dv .mid { position: absolute; left: 50%; top: -3px; bottom: -3px; width: 1px; background: #B9C3C2; }
  .dv .tk i { position: absolute; top: 0; height: 16px; border-radius: 3px; } .dv .tk i.up { background: var(--good); } .dv .tk i.down { background: var(--bad); }
  .dv .vv { text-align: right; font-weight: 650; font-feature-settings: var(--mono-num); } .dv .vv.up { color: var(--good); } .dv .vv.down { color: var(--bad); }
  .bg { display: grid; grid-template-columns: minmax(0, 1fr) 90px 64px; grid-template-rows: auto auto; column-gap: 10px; align-items: center; padding: 5px 0; border-bottom: 1px solid #E1E6E5; font-size: 13.5px; }
  .bg:last-child { border-bottom: 0; }
  .bg .nm { grid-row: 1 / 3; min-width: 0; font-weight: 620; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .bg .nm .sub { display: block; font-weight: 400; }
  .bg .sh { grid-column: 2; grid-row: 1 / 3; height: 8px; background: #E1E6E5; border-radius: 4px; overflow: hidden; } .bg .sh i { display: block; height: 100%; background: var(--bar); }
  .bg b { grid-column: 3; text-align: right; font-feature-settings: var(--mono-num); } .bg .pc { grid-column: 3; text-align: right; font-size: 11.5px; color: var(--ink-3); }
  /* By store: rows open their order list */
  .row.brk { cursor: pointer; border-radius: 6px; } .row.brk:hover { background: #EBF0EF; } .row.brk.on { background: #E4EAE9; }
  .row.brk:focus-visible { outline: 2px solid var(--iron); outline-offset: 1px; }
  .blist { padding: 8px 0 14px; } .blist .seg { margin-bottom: 8px; } .bhint { margin: 0 0 6px; }
  .ag-row .t small { display: block; font-size: 11.5px; font-weight: 400; color: var(--ink-3); }
  .tcard .basis { display: block; margin-top: 4px; font-size: 12px; color: var(--ink-3); }
  @media (max-width: 860px) {
    .eq { grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); } .eq .t.main { grid-column: 1 / -1; } .eq .op:nth-of-type(2) { display: none; }
    .eq .v { font-size: 22px; } .bb { grid-template-columns: minmax(0, 1fr); gap: 18px; }
    .dv { grid-template-columns: 112px minmax(0, 1fr) 62px; font-size: 13px; }
    .bg { grid-template-columns: minmax(0, 1fr) 64px; } .bg .sh { display: none; } .bg b, .bg .pc { grid-column: 2; }
  }
  /* Folded tables and notes */
  details.dt { margin-top: 16px; }
  details.dt > summary { display: inline-flex; align-items: center; gap: 10px; cursor: pointer; list-style: none; padding: 9px 16px 9px 10px; border-radius: 9px;
    background: var(--iron); color: #fff; font-size: 14px; font-weight: 650; box-shadow: 0 1px 3px rgba(16,24,28,.25); }
  details.dt > summary::-webkit-details-marker, details.hw > summary::-webkit-details-marker { display: none; }
  details.dt > summary::before { content: "+"; display: inline-grid; place-items: center; width: 22px; height: 22px; border-radius: 50%; background: var(--brass-hi); color: var(--iron); font-size: 16px; font-weight: 800; line-height: 1; }
  details.dt > summary:hover { background: #2C3A42; }
  details.dt > summary .act::before { content: "Show"; } details.dt[open] > summary .act::before { content: "Hide"; }
  details.dt[open] > summary { background: #fff; color: var(--ink); box-shadow: inset 0 0 0 1px var(--rule); margin-bottom: 12px; }
  details.dt[open] > summary::before { content: "−"; background: var(--iron); color: #fff; }
  details.hw { margin-top: 2px; }
  details.hw > summary { display: inline-block; cursor: pointer; font-size: 12.5px; color: var(--ink-3); list-style: none; text-decoration: underline dotted; text-underline-offset: 3px; }
  details.hw > summary:hover { color: var(--ink-2); }
  details.hw[open] > summary { margin-bottom: 6px; }
  @media (max-width: 860px) {
    .jump-in { flex-wrap: wrap; gap: 4px 8px; padding: 8px 0 4px; min-height: 0; }
    .jbrand { display: none; }
    .vp { flex: 1 1 100%; } .vp-btn { width: 100%; justify-content: space-between; } .vp-btn b { margin-right: auto; }
    .vp-panel { position: fixed; left: 12px; right: 12px; top: 64px; width: auto; max-height: calc(100vh - 80px); }
    .vp-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .dtall { display: none; }
    .sec { scroll-margin-top: 104px; }
  }
  @media print {
    .jump, .dtall { display: none !important; } details.dt > *, details.hw > * { display: block !important; }
    body { background: #fff; } .hero { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .picker, .chips, .more, .tabs, .seg { display: none; } .sec { break-inside: avoid; }
  }

  /* ---- Meeting mode: one step per screen, in the order a sales meeting runs */
  .meetb { flex: none; height: 34px; padding: 0 12px; border: 0; border-radius: 8px; background: var(--brass-hi); color: var(--iron); font: inherit; font-size: 13px; font-weight: 700; cursor: pointer; }
  .meetb:hover { filter: brightness(1.08); }
  #meet-bar, #meet-card { display: none; }
  body.meet #jump-links, body.meet #dt-all { display: none; }
  body.meet main > .sec, body.meet main > .datagap { display: none !important; }
  body.meet main > .sec.meet-on { display: grid !important; border-top: 0; padding-top: 18px; }
  body.meet .hero { display: none; }
  body.meet.meet-hero .hero { display: block; min-height: calc(100vh - 140px); }
  body.meet { padding-bottom: 96px; }
  body.meet footer { display: none; }
  body.meet #meet-bar { display: flex; position: fixed; left: 0; right: 0; bottom: 0; z-index: 30; background: var(--iron); color: #fff; border-top: 1px solid var(--iron-line); box-shadow: 0 -2px 12px rgba(0,0,0,.2); }
  #meet-bar .in { display: flex; align-items: center; gap: 16px; width: 100%; max-width: 1600px; margin: 0 auto; padding: 10px 24px; }
  #meet-bar button { flex: none; height: 44px; min-width: 44px; padding: 0 16px; border-radius: 10px; border: 1px solid rgba(255,255,255,.25); background: transparent; color: #fff; font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; }
  #meet-bar button:hover:not(:disabled) { background: rgba(255,255,255,.1); }
  #meet-bar button:disabled { opacity: .35; cursor: default; }
  #meet-bar #meet-next { background: var(--brass-hi); color: var(--iron); border-color: var(--brass-hi); }
  #meet-bar .mid { flex: 1 1 auto; min-width: 0; }
  #meet-bar .st { font-size: 12.5px; letter-spacing: .06em; text-transform: uppercase; color: rgba(255,255,255,.6); }
  #meet-bar .tt { font-size: 18px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  #meet-bar .ask { font-size: 14.5px; color: var(--brass-hi); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  #meet-bar .dots { display: flex; gap: 5px; flex: none; }
  #meet-bar .dots i { width: 9px; height: 9px; border-radius: 50%; background: rgba(255,255,255,.25); cursor: pointer; }
  #meet-bar .dots i.on { background: var(--brass-hi); }
  #meet-bar .dots i.done { background: rgba(255,255,255,.6); }
  #meet-bar #meet-exit { border-color: transparent; color: rgba(255,255,255,.7); }
  body.meet #meet-card { display: block; padding: 48px 0 24px; min-height: calc(100vh - 170px); }
  #meet-card .kick { font-size: 14px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-3); }
  #meet-card h2 { font-size: clamp(30px, 4vw, 52px); line-height: 1.08; margin: 8px 0 6px; }
  #meet-card .sub2 { font-size: 19px; color: var(--ink-2); margin: 0 0 28px; }
  #meet-card ol { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 12px; }
  #meet-card ol li { display: flex; gap: 14px; align-items: baseline; padding: 16px 18px; background: #fff; border: 1px solid var(--rule); border-radius: 12px; cursor: pointer; }
  #meet-card ol li:hover { border-color: var(--brass); }
  #meet-card ol li b.n { flex: none; width: 28px; height: 28px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; background: var(--iron); color: #fff; font-size: 14px; }
  #meet-card ol li span { font-size: 17px; font-weight: 600; }
  #meet-card ol li small { display: block; font-size: 14px; font-weight: 400; color: var(--ink-3); margin-top: 3px; }
  #meet-card .take { display: grid; grid-template-columns: repeat(auto-fill, minmax(420px, 1fr)); gap: 12px; margin: 0; padding: 0; list-style: none; }
  @media (max-width: 520px) { #meet-card .take { grid-template-columns: minmax(0, 1fr); } }
  #meet-card .take li { padding: 16px 20px; background: #fff; border: 1px solid var(--rule); border-left: 4px solid var(--brass); border-radius: 10px; font-size: 17px; line-height: 1.5; }
  #meet-card .take li b { display: block; font-size: 13px; letter-spacing: .06em; text-transform: uppercase; color: var(--ink-3); margin-bottom: 2px; }
  #meet-card .go { margin-top: 26px; font-size: 15px; color: var(--ink-3); }
  #meet-card .go kbd { display: inline-block; padding: 1px 7px; border: 1px solid var(--rule); border-bottom-width: 2px; border-radius: 5px; background: #fff; font: inherit; font-size: 13px; }
  @media (max-width: 860px) {
    .meetb { display: none; }
    #meet-bar .in { gap: 8px; padding: 8px 10px; } #meet-bar .dots, #meet-bar .ask, #meet-bar #meet-exit { display: none; }
    #meet-bar button { padding: 0 12px; }
  }
  @media print { #meet-bar, .meetb { display: none !important; } }
.datagap{background:#fdecea;border:1px solid #e0a39b;color:#7a1f14;border-radius:10px;padding:12px 16px;margin:12px 0;font-size:14px;line-height:1.45}.datagap code{background:#fff;padding:1px 5px;border-radius:4px}
</style>
</head>
<body>
<nav class="jump" aria-label="Store and sections">
  <div class="wrap jump-in">
    <div class="jbrand"><b>Classic Fireplace &amp; BBQ Store</b><span>Sales Snapshot</span></div>
    <div class="vp">
      <button class="vp-btn" id="vp-btn" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="vp-panel"><span class="vp-k">Showing</span><b id="vp-name"></b></button>
      <div class="vp-panel" id="vp-panel" role="dialog" aria-label="Choose a store or team" hidden></div>
      <select id="view" aria-label="Store or team" hidden></select>
    </div>
    <div class="links" id="jump-links"></div>
    <button class="dtall" id="dt-all" type="button">Open all tables</button>
    <button class="meetb" id="meet-btn" type="button" title="Walk the team through the numbers, one step per screen">Meeting mode</button>
  </div>
</nav>
<div id="meet-bar" role="navigation" aria-label="Meeting steps"><div class="in">
  <button id="meet-prev" type="button" aria-label="Previous step">&#8249; Back</button>
  <div class="mid"><div class="st" id="meet-st"></div><div class="tt" id="meet-tt"></div><div class="ask" id="meet-ask"></div></div>
  <div class="dots" id="meet-dots"></div>
  <button id="meet-next" type="button">Next &#8250;</button>
  <button id="meet-exit" type="button">Exit</button>
</div></div>
<header class="hero">
  <div class="wrap">
    <p class="period" id="period"></p>
    <h1 id="title"></h1>
    <p class="lede" id="lede"></p>
    <div class="figs" id="figs"></div>
    <p class="fignote" id="fignote"></p>
  </div>
</header>

<main class="wrap">
  <div id="meet-card" aria-live="polite"></div>
  <section class="sec" id="s-cust" data-nosvc>
    <div class="rail"><h2>Customer lookup</h2>
      <p class="say">Type a customer’s name or an SO number to see everything about them: orders and quotes, what they bought, service, tasks and what is still open.</p></div>
    <div><div class="csrch"><input id="cust-q" type="search" placeholder="Customer name or SO number" autocomplete="off" aria-label="Find a customer"><div id="cust-list" class="clist"></div></div>
      <div id="cust-prof"></div></div>
  </section>
  <section class="sec" id="s-trend">
    <div class="rail"><h2 id="trend-title">The last 6 months</h2>
      <p class="say" id="trend-say"></p>
      <details class="hw"><summary>How this is worked out</summary><p class="how" id="trend-how"></p></details>
      <div class="key" id="trend-key"></div></div>
    <div><div class="seg" id="trend-mode" role="group" aria-label="Period"></div>
      <div class="tabs" id="trend-tabs" role="tablist" aria-label="Measure"></div><div class="plot tc" id="trend"></div><div id="trend-table"></div></div>
  </section>
  <section class="sec" id="s-quotes">
    <div class="rail"><h2>Customers quoted, and their options</h2>
      <p class="say" id="quotes-say"></p>
      <details class="hw"><summary>How this is worked out</summary><p class="how">Jobs first quoted these two weeks. A customer’s quotes written within 14 days of each other are options for one job, and a revised quote the customer later Approved counts with the job it replaced. Options written after the two weeks still count with their job. Customers = different customers with a new job quoted these two weeks; one customer can have more than one job.</p></details></div>
    <div class="plot" id="quotes"></div>
  </section>
  <section class="sec" id="s-units">
    <div class="rail"><h2>Units sold</h2>
      <p class="say" id="units-say"></p>
      <details class="hw"><summary>How this is worked out</summary><p class="how" id="units-how"></p></details>
      <div class="key" id="units-key"></div></div>
    <div><div class="ubar"><div class="seg" id="units-basis" role="group" aria-label="Count"></div><div class="seg" id="units-mode" role="group" aria-label="Measure"></div></div><p class="sub ubnote" id="units-bnote"></p>
      <div class="plot tc" id="units"></div><div id="units-more"></div></div>
  </section>
  <section class="sec" id="s-svcitems" data-nosvc>
    <div class="rail"><h2>Parts and accessories sold by Service</h2>
      <p class="say" id="svci-say"></p>
      <details class="hw"><summary>How this is worked out</summary><p class="how" id="svci-how"></p></details></div>
    <div><div id="svci-tiles"></div><div id="svci-box"></div></div>
  </section>
  <section class="sec" id="s-types">
    <div class="rail"><h2>Sales orders created, by SO Type</h2>
      <p class="say" id="types-say"></p>
      <details class="hw"><summary>How this is worked out</summary><p class="how">Every sales order created in Striven, by its SO Type: quotes, Service Work Orders and online orders alike. One column per two weeks; the table compares these two weeks with the two before.</p></details>
      <div class="key" id="types-key"></div></div>
    <div class="plot tc types" id="types"></div>
  </section>
  <section class="sec" id="s-targets">
    <div class="rail"><h2 id="targets-title">Store targets</h2>
      <p class="say" id="targets-say"></p>
      <details class="hw"><summary>How this is worked out</summary><p class="how" id="targets-how"></p></details>
      <div class="key"><span><i style="background:var(--bar)"></i>Approved SO Total, month to date</span><span><i class="tick" style="background:var(--brass)"></i>Target, spread evenly over the month</span><span><i style="background:repeating-linear-gradient(90deg,var(--ink-3) 0 3px,transparent 3px 6px)"></i>Projected at this month's pace</span></div></div>
    <div id="targets"></div>
  </section>
  <section class="sec" id="s-collect">
    <div class="rail"><h2>Collections</h2>
      <p class="say" id="collect-say"></p>
      <details class="hw"><summary>How this is worked out</summary><p class="how" id="collect-how"></p></details>
      <div class="key" id="collect-key"></div></div>
    <div><div class="seg" id="collect-mode" role="group" aria-label="Period"></div><div class="plot tc" id="collect"></div><div id="collect-more"></div></div>
  </section>
  <section class="sec" id="s-bridge">
    <div class="rail"><h2>What changed the Approved SO Total</h2>
      <p class="say" id="bridge-say"></p>
      <details class="hw"><summary>How this is worked out</summary><p class="how">Approved SO Total = Orders Approved × the Average Approved SO. The middle bars show how much each of the two changed the total.</p></details></div>
    <div id="bridge"></div>
  </section>
  <section class="sec" id="s-break">
    <div class="rail"><h2 id="break-title"></h2>
      <p class="say" id="break-say"></p>
      <div class="key"><span><i style="background:var(--bar)"></i>These two weeks</span><span><i style="background:var(--steel)"></i>The two weeks before</span>
        <span id="break-key-q"><i style="background:#C9D2D5;border-radius:5px;width:22px"></i>Normal number of new sales orders; the dot is these two weeks</span></div></div>
    <div id="break"></div>
  </section>
  <section class="sec" id="s-steps">
    <div class="rail"><h2>Days from Created to Fully Invoiced</h2>
      <p class="say" id="steps-say"></p>
      <details class="hw"><summary>How this is worked out</summary><p class="how" id="steps-how"></p></details>
      <div class="key"><span><i style="background:linear-gradient(90deg,#B5C8D9,#5F86AA,#1F3F5F)"></i>Steps, first (light) to last (dark)</span><span><i class="tick" style="background:var(--brass)"></i>Goal for the whole job</span></div></div>
    <div id="steps"></div>
  </section>
  <section class="sec" id="s-pipe">
    <div class="rail"><h2>Open sales orders, by status and age</h2>
      <p class="say" id="pipe-say"></p>
      <details class="hw"><summary>How this is worked out</summary><p class="how" id="pipe-how"></p></details></div>
    <div class="plot" id="pipe"></div>
  </section>
  <section class="sec" id="s-chase">
    <div class="rail"><h2>Sales orders to follow up</h2>
      <p class="say" id="chase-say"></p>
      <details class="hw"><summary>How this is worked out</summary><p class="how" id="chase-how">The chart shows how long each kind has been waiting. Tap a row or a button to list one kind; the table is biggest SO Total first.</p></details></div>
    <div id="chase"></div>
  </section>
  <footer data-nosvc>
    <details>
      <summary>How these numbers are worked out</summary>
      <ul>
        <li>Jobs quoted: sales orders created in Striven (status Quoted or Pending Approval when created), with a customer's options for one job counted once (see Quote options below). Approved uses Striven's "Approved On" date; Service Work Orders count from the day they went In Progress when Striven's report gives that date, otherwise from the day they were created.</li>
        <li>Customers who Approved: of the customers quoted in the last 90 days, the share who Approved at least one quote. A customer with several quotes counts once. Recent quotes have had less time to be answered, so this rises a little as they are decided.</li>
        <li>Approved SO Total = Orders Approved × the Average Approved SO. "What changed the Approved SO Total" splits the change between those two.</li>
        <li>The normal range is the average of the six two-week periods before, plus or minus the usual swing. "Slow" means jobs quoted fell below it.</li>
        <li>Task dates: install, delivery, service and go-back tasks from Striven, dated by their Start Date (the day on site) once marked Done. An install counts as Done when its Installation Status is "Completely Done". Fully Invoiced means the invoiced total reached the SO Total.</li>
        <li>Days from Created to Fully Invoiced: jobs Fully Invoiced in the last 90 days, one set per SO Type and kind of work, so the step averages add up to the whole job. Typical = the median job.</li>
        <li>The monthly trend compares each month with the same month a year earlier; this month is compared day for day (the 1st to the last sync). A month shows no comparison when the Hub holds no data for it a year earlier.</li>
        <li>Store targets for Approved SO Total: the same month last year + 10%, unless an annual target is set in the Hub tab BWR_TARGETS (then spread over the months in last year’s pattern). On target = projected month end within ±5% of the target.</li>
        <li>Quote options: quotes for one customer created within 14 days of each other count as options for one job. Once one is Approved, the others are not counted as open; until then the set counts once, at its biggest quote. A revised quote counts the same way: when the customer later Approves a sales order of the same SO Type, within 90 days and worth at least half the quote, the older quote is treated as replaced. This applies to jobs quoted, open quotes and "Quoted, not Approved". The close rate ("Customers who Approved") already counts each customer once.</li>
        <li>Sales or Service is decided by the SO type: a Service Work Order is Service, whoever wrote it; every other type is Sales. An order with no type falls back to its sales rep's store. Online orders are the ones named "Online Order #".</li>
        <li>Showrooms (Sales) are all stores; Sales-type orders written by the Service team show as "Service team sales". Orders to chase are worked out every night.</li>
      </ul>
    </details>
    <p id="stamp"></p>
  </footer>
</main>
<div id="tip" role="tooltip"></div>

<script>
var SNAP = __SNAPSHOT_JSON__;
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var REASONS = {
    installProblem: 'Install Partially Completed',
    installedNotInvoiced: 'Install Done, not Fully Invoiced',
    approvedNoInstall: 'Approved, no install task',
    serviceNotDone: 'In Progress, service not Done',
    approvedNotInvoiced: 'Approved, not Fully Invoiced',
    staleQuote: 'Quoted, not Approved'
  };
  var REASON_LONG = {
    installProblem: 'Install Partially Completed, not finished',
    installedNotInvoiced: 'Install Done over ' + SNAP.targets.installedToInvoiced + ' days ago, not Fully Invoiced',
    approvedNoInstall: 'Approved over ' + SNAP.targets.approvedToInstalled + ' days ago, no install task scheduled',
    serviceNotDone: 'In Progress over ' + SNAP.targets.serviceNotDone + ' days, service task not Done',
    approvedNotInvoiced: 'Approved over ' + SNAP.targets.approvedNotInvoiced + ' days ago, not Fully Invoiced',
    staleQuote: 'Quoted over ' + SNAP.targets.quoteStale + ' days ago, not Approved'
  };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function usd(v) {
    var a = Math.abs(v || 0), sign = v < 0 ? '−' : '';
    if (a >= 1e6) return sign + '$' + (a / 1e6).toFixed(2) + 'M';
    if (a >= 1e5) return sign + '$' + Math.round(a / 1e3) + 'K';
    if (a >= 1e3) return sign + '$' + (a / 1e3).toFixed(1) + 'K';
    return sign + '$' + Math.round(a);
  }
  function num(n) { return Math.round(n).toLocaleString('en-CA'); }
  function fmt(x, f) { return x == null ? '—' : f === 'usd' ? usd(x) : f === 'pct' ? Math.round(100 * x) + '%' : num(x); }
  function range(lo, hi, f) { return f === 'pct' ? Math.round(100 * lo) + '–' + Math.round(100 * hi) + '%' : fmt(lo, f) + '–' + fmt(hi, f); }
  function signed(x) { return (Math.round(x) > 0 ? '+' : Math.round(x) < 0 ? '−' : '') + usd(Math.abs(x)); }
  function change(cur, prev, f) {
    if (cur == null || prev == null) return null;
    if (f === 'pct') { var pts = Math.round(100 * cur) - Math.round(100 * prev); return { d: Math.sign(pts), t: pts ? Math.abs(pts) + ' pts' : 'no change' }; }
    if (!prev) return cur ? { d: 1, t: 'new' } : null;
    var p = Math.round(100 * (cur - prev) / prev);
    return { d: Math.sign(p), t: p ? Math.min(Math.abs(p), 999) + '%' : 'no change' };
  }
  function arrow(d) { return d > 0 ? '▲ ' : d < 0 ? '▼ ' : ''; }
  // Colours that mean the same thing in every view
  var SEG_COL = { sales: '#2E3E47', service: '#4F7FA6', online: '#8BAE98' };
  var TYPE_COL = { 'Fireplace': '#2E3E47', 'BBQ': '#C0703A', 'Service Work Order': '#4F7FA6', 'Supply Only': '#8BAE98',
    'Special Orders': '#9B7BB0', 'No type': '#B9C3C2' };
  var MORE_COL = ['#6E5A3A', '#5E8C8C', '#A35D6A', '#7C8F3E'];
  function typeCol(t, i) { return TYPE_COL[t] || MORE_COL[i % MORE_COL.length]; }
  // Earlier two-week periods: the same colour, mixed halfway with the plot background (solid, so nothing shows through).
  function pale(hex) {
    var a = parseInt(hex.slice(1), 16), b = 0xF5F7F6, m = function (sh) { return Math.round((((a >> sh) & 255) + ((b >> sh) & 255)) / 2); };
    return 'rgb(' + m(16) + ',' + m(8) + ',' + m(0) + ')';
  }

  // ---- Plain-English pieces used by every section
  var BEFORE = 'the two weeks before';
  function moreLess(cur, prev, f) {
    // "11 fewer than the 30 before", "$3.6K more than the $20.1K before", "up from 47%"
    if (cur == null || prev == null) return null;
    if (f === 'pct') {
      var pts = Math.round(100 * cur) - Math.round(100 * prev);
      return { d: Math.sign(pts), t: pts ? (pts > 0 ? 'Up from ' : 'Down from ') + fmt(prev, f) : 'Same as before (' + fmt(prev, f) + ')' };
    }
    var diff = cur - prev, same = f === 'usd' ? Math.abs(diff) < 50 : Math.round(diff) === 0;
    if (same) return { d: 0, t: 'Same as ' + BEFORE + ' (' + fmt(prev, f) + ')' };
    var word = f === 'usd' ? (diff > 0 ? ' more' : ' less') : (diff > 0 ? ' more' : ' fewer');
    return { d: Math.sign(diff), t: fmt(Math.abs(diff), f) + word + ' than the ' + fmt(prev, f) + ' before' };
  }
  // Links into Striven (patterns set in the script; none set = plain text)
  var LINKS = SNAP.links || {};
  function to(kind, id, html, label) {
    var p = LINKS[kind];
    if (!p || !id) return html;
    return '<a class="sv" href="' + esc(p.replace('{id}', encodeURIComponent(id))) + '" target="_blank" rel="noopener" title="' + esc(label) + '">' + html + '</a>';
  }
  function list(names) { return names.length < 2 ? names.join('') : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1]; }

  // ---- Key figures: value, what it was before, its normal range, six-month line
  function spark(fig) {
    var W = 200, H = 44, s = fig.series, ok = s.filter(function (x) { return x != null; });
    if (ok.length < 2) return '';
    var lo = Math.min.apply(null, ok.concat(fig.lo != null ? [fig.lo] : [])), hi = Math.max.apply(null, ok.concat(fig.hi != null ? [fig.hi] : []));
    if (hi === lo) { hi = lo + 1; }
    var pad = (hi - lo) * .12; lo = Math.max(0, lo - pad); hi += pad;
    var X = function (i) { return 3 + i * (W - 6) / (s.length - 1); }, Y = function (v) { return H - 3 - (v - lo) * (H - 6) / (hi - lo); };
    var out = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">';
    if (fig.lo != null) out += '<rect x="0" width="' + W + '" y="' + Y(fig.hi) + '" height="' + Math.max(1, Y(fig.lo) - Y(fig.hi)) + '" fill="rgba(255,255,255,.08)"/>';
    var d = '', pen = false;
    s.forEach(function (v, i) { if (v == null) { pen = false; return; } d += (pen ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); pen = true; });
    out += '<path d="' + d + '" fill="none" stroke="#8FA3AD" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>';
    var L = s.length - 1;
    if (s[L] != null) out += '<circle cx="' + X(L) + '" cy="' + Y(s[L]) + '" r="4" fill="var(--brass-hi)" stroke="var(--iron)" stroke-width="2" vector-effect="non-scaling-stroke"/>';
    s.forEach(function (v, i) {
      var w = (W - 6) / (s.length - 1);
      out += '<rect x="' + (X(i) - w / 2) + '" y="0" width="' + w + '" height="' + H + '" fill="transparent" data-tip="' +
        esc(SNAP.periods[i] + ': ' + fmt(v, fig.f)) + '"/>';
    });
    return out + '</svg>';
  }
  function figures(m) {
    var el = $('figs');
    el.className = 'figs' + (m.figures.length === 4 ? ' n4' : m.figures.length === 5 ? ' n5' : '');
    $('fignote').textContent = (m.figNote ? m.figNote + ' ' : '') +
      'Each line is the last 6 months, one point per two weeks; the shaded band is the normal range. Point at a line to read it.';
    el.innerHTML = m.figures.map(function (f) {
      var c = moreLess(f.value, f.prev, f.f), cls = !c ? '' : c.d > 0 ? 'up' : c.d < 0 ? 'down' : '';
      var flag = f.dir === -1 ? '<span class="flag low">Lower than normal</span>' : f.dir === 1 ? '<span class="flag high">Higher than normal</span>' : '';
      var norm = f.lo != null ? 'Normally ' + range(f.lo, f.hi, f.f) : 'Normal range after a few more periods';
      if (f.lastYear != null) norm += '. A year ago: ' + fmt(f.lastYear, f.f);
      return '<div class="fig"><div class="lab"' + (f.key === 'yes' ? ' title="Of the customers quoted in the last 90 days, the share who approved a quote"' : '') + '>' + esc(f.label) + '</div>' +
        '<div class="val">' + fmt(f.value, f.f) + '</div>' +
        (f.split ? '<div class="split">' + f.split.filter(function (p) { return p.value || p.prev; }).map(function (p) {
          return '<span title="' + esc(p.name + ': ' + fmt(p.value, f.f) + ', ' + fmt(p.prev, f.f) + ' ' + BEFORE) + '"><i style="background:' + SEG_COL[p.seg] + '"></i>' +
            esc(p.name) + ' <b>' + fmt(p.value, f.f) + '</b></span>';
        }).join('') + '</div>' : '') +
        '<div class="chg"><b class="' + cls + '">' + (c ? arrow(c.d) + esc(c.t) : 'Nothing to compare yet') + '</b></div>' +
        spark(f) + '<div class="norm">' + flag + esc(norm) + '</div></div>';
    }).join('');
  }

  // ---- The last 6 months: one measure at a time, a column per two weeks
  // ---- Tables and lists under the charts fold away; what is open is remembered on this device
  var DT = {}, DT_KEY = 'bwr-open-tables';
  try { DT = JSON.parse(localStorage.getItem(DT_KEY) || '{}') || {}; } catch (e) { /* storage blocked */ }
  function fold(key, label, html) {
    return '<details class="dt" data-k="' + key + '"' + (DT[key] ? ' open' : '') + '><summary><span><span class="act"></span> ' + esc(label) + '</span></summary><div class="dt-in">' + html + '</div></details>';
  }
  function saveDT() { try { localStorage.setItem(DT_KEY, JSON.stringify(DT)); } catch (e) { /* storage blocked */ } }
  document.addEventListener('toggle', function (e) {
    var d = e.target;
    if (d && d.classList && d.classList.contains('dt')) { DT[d.getAttribute('data-k')] = d.open; saveDT(); syncDtAll(); }
  }, true);
  var trendKey = null, trendModel = null, trendW = 0, trendMode = 'weeks';
  window.addEventListener('resize', function () { if (trendModel && Math.abs(window.innerWidth - trendW) > 40) { trend(trendModel); types(trendModel); targets(trendModel); collections(trendModel); units(trendModel); } });
  function short(p) { return String(p || '').split(' – ')[0]; }
  function ticks(max) {
    var raw = max / 4, mag = Math.pow(10, Math.floor(Math.log10(raw || 1))), r = raw / mag;
    var step = (r <= 1 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10) * mag, out = [];
    for (var v = 0; v <= max + step * .001; v += step) out.push(v);
    if (out[out.length - 1] < max) out.push(out[out.length - 1] + step);
    return out;
  }
  function trend(m) {
    var figs = m.figures.filter(function (f) { return f.series && f.series.filter(function (x) { return x != null; }).length > 1; });
    trendModel = m; trendW = window.innerWidth;
    if (!figs.length) { $('s-trend').style.display = 'none'; return; }
    $('s-trend').style.display = '';
    var f = figs.filter(function (x) { return x.key === trendKey; })[0] || figs.filter(function (x) { return x.key === 'approved' || x.key === 'sales'; })[0] || figs[0];
    trendKey = f.key;
    $('trend-tabs').innerHTML = figs.map(function (x) {
      return '<button class="tab" role="tab" data-k="' + x.key + '" aria-selected="' + (x.key === f.key) + '">' + esc(x.label) + '</button>';
    }).join('');
    Array.prototype.forEach.call($('trend-tabs').querySelectorAll('.tab'), function (b) {
      b.addEventListener('click', function () { trendKey = b.getAttribute('data-k'); trend(m); });
    });
    var hasMonths = !!(m.monthly && SNAP.months && SNAP.months.length);
    $('trend-mode').innerHTML = hasMonths ? '<button data-m="weeks" aria-pressed="' + (trendMode === 'weeks') + '">Last 6 months, every two weeks</button>' +
      '<button data-m="months" aria-pressed="' + (trendMode === 'months') + '">Last 13 months, against last year</button>' : '';
    Array.prototype.forEach.call($('trend-mode').querySelectorAll('button'), function (b) {
      b.addEventListener('click', function () { trendMode = b.getAttribute('data-m'); trend(m); });
    });
    if (trendMode === 'months' && hasMonths) { trendMonths(m, f); return; }
    $('trend-title').textContent = 'The last 6 months';
    $('trend-how').textContent = 'One column per two weeks. Pick a measure above the chart, or switch to the last 13 months to compare with last year.';
    $('trend-table').innerHTML = '';

    var s = f.series, n = s.length, L = n - 1, ok = s.filter(function (x) { return x != null; });
    var top = Math.max.apply(null, ok.concat(f.hi != null ? [f.hi] : []).concat([f.f === 'pct' ? .1 : 1]));
    var tk = ticks(f.f === 'pct' ? Math.min(1, top) : top), ymax = tk[tk.length - 1];
    var W = Math.max(300, Math.min(1700, $('trend').clientWidth - (window.innerWidth < 860 ? 28 : 56))) || 760, narrow = W < 520, H = narrow ? 210 : 250, ml = narrow ? 44 : 52, mr = 8, mt = 26, mb = 40, pw = W - ml - mr, ph = H - mt - mb;
    var Y = function (v) { return mt + ph - ph * v / ymax; };
    var slot = pw / n, bw = Math.min(40, slot * .62);
    var X = function (i) { return ml + slot * i + slot / 2; };
    var out = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(f.label + ', last 6 months') + '">';
    tk.forEach(function (v) {
      out += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="' + (v ? '#E0E5E4' : '#B9C3C2') + '"/>';
      out += '<text x="' + (ml - 10) + '" y="' + (Y(v) + 4) + '" text-anchor="end" font-size="12" fill="var(--ink-3)">' + fmt(v, f.f) + '</text>';
    });
    var normLabel = '';
    if (f.lo != null) {
      out += '<rect x="' + ml + '" width="' + pw + '" y="' + Y(Math.min(f.hi, ymax)) + '" height="' + Math.max(1, Y(f.lo) - Y(Math.min(f.hi, ymax))) +
        '" fill="#B98A2E" fill-opacity=".16" data-tip="' + esc('Normal range for now: ' + range(f.lo, f.hi, f.f)) + '"/>';
      // Drawn after the bars, at the left end, with a halo: tall recent bars never cover it.
      normLabel = '<text x="' + (ml + 6) + '" y="' + (Y(Math.min(f.hi, ymax)) - 6) + '" font-size="12" font-weight="600" fill="#7A5A16"' +
        ' stroke="var(--slab)" stroke-width="4" stroke-linejoin="round" paint-order="stroke" pointer-events="none">Normal ' + esc(range(f.lo, f.hi, f.f)) + '</text>';
    }
    // Whole company, for measures that add up: each column stacks Sales / Service / Online.
    var parts = f.stack ? f.split.filter(function (p) { return p.series.some(function (x) { return x; }); }) : null;
    $('trend-key').innerHTML = parts
      ? parts.map(function (p) { return '<span><i style="background:' + SEG_COL[p.seg] + '"></i>' + esc(p.name) + '</span>'; }).join('') +
        '<span><i style="background:#DCD3BE"></i>Normal range for now (all together)</span><span class="sub">Earlier two-week periods are paler.</span>'
      : '<span><i style="background:var(--bar)"></i>These two weeks</span><span><i style="background:var(--steel)"></i>Earlier two-week periods</span>' +
        (f.lo != null ? '<span><i style="background:#DCD3BE"></i>Normal range for now</span>' : '');
    s.forEach(function (v, i) {
      var last = i === L;
      if (v != null) {
        var y = Y(v), h = Math.max(1.5, Y(0) - y);
        if (parts) {
          var base = 0;
          parts.forEach(function (p) {
            var pv = p.series[i] || 0;
            if (pv <= 0) return;
            var y0 = Y(base + pv), y1 = Y(base);
            out += '<rect x="' + (X(i) - bw / 2) + '" y="' + y0 + '" width="' + bw + '" height="' + Math.max(1, y1 - y0) + '" fill="' + (last ? SEG_COL[p.seg] : pale(SEG_COL[p.seg])) + '"/>';
            base += pv;
          });
        } else {
          out += '<rect x="' + (X(i) - bw / 2) + '" y="' + y + '" width="' + bw + '" height="' + h + '" rx="3" fill="' + (last ? 'var(--bar)' : 'var(--steel)') + '"/>';
        }
        if (last || !narrow || (L - i) % 2 === 0) out += '<text x="' + X(i) + '" y="' + (y - (last ? 8 : 6)) + '" text-anchor="middle" font-size="' + (last ? 14 : narrow ? 10 : 11.5) + '" font-weight="' + (last ? 680 : 560) + '" fill="' + (last ? 'var(--ink)' : 'var(--ink-2)') + '" stroke="var(--slab)" stroke-width="3" paint-order="stroke">' + fmt(v, f.f) + '</text>';
      }
      if ((L - i) % (narrow ? 4 : 2) === 0) out += '<text x="' + X(i) + '" y="' + (H - mb + 20) + '" text-anchor="middle" font-size="12" fill="' + (last ? 'var(--ink)' : 'var(--ink-3)') + '"' + (last ? ' font-weight="650"' : '') + '>' + esc(short(SNAP.periods[i])) + '</text>';
      out += '<rect x="' + (X(i) - slot / 2) + '" y="' + mt + '" width="' + slot + '" height="' + ph + '" fill="transparent" data-tip="' +
        esc((SNAP.periods[i] || '') + ': ' + fmt(v, f.f) + (last ? ' (these two weeks)' : '') +
          (parts ? ' (' + parts.map(function (p) { return p.name + ' ' + fmt(p.series[i], f.f); }).join(', ') + ')' : '')) + '"/>';
    });
    out += normLabel;
    out += '<text x="' + ml + '" y="' + (H - 4) + '" font-size="11.5" fill="var(--ink-3)">Dates are the first day of each two weeks</text>';
    $('trend').innerHTML = out + '</svg>';

    var cur = s[L], best = -Infinity, bi = -1, worst = Infinity, wi = -1;
    s.forEach(function (v, i) { if (v == null) return; if (v > best) { best = v; bi = i; } if (v < worst) { worst = v; wi = i; } });
    var say = f.label + ', these two weeks: ' + fmt(cur, f.f) + '. ';
    if (f.lo != null) say += (f.dir < 0 ? 'That is below the normal ' : f.dir > 0 ? 'That is above the normal ' : 'That is within the normal ') + range(f.lo, f.hi, f.f) + '. ';
    if (bi === L && ok.length > 3) say += 'The best two weeks in 6 months.';
    else if (wi === L && ok.length > 3) say += 'The lowest two weeks in 6 months.';
    else if (bi >= 0) say += 'Best in 6 months: ' + fmt(best, f.f) + ' (' + short(SNAP.periods[bi]) + ').';
    if (f.split) {
      var sp = f.split.filter(function (p) { return p.value; });
      if (sp.length > 1) say += ' Of the ' + fmt(cur, f.f) + ': ' + sp.map(function (p) { return p.name + ' ' + fmt(p.value, f.f); }).join(', ') + '.';
    }
    $('trend-say').textContent = say;
  }

  // ---- The last 13 months: a column per month, the same month last year as a mark, the target as a dashed line
  function trendMonths(m, f) {
    var row = m.monthly.filter(function (r) { return r.key === f.key; })[0];
    var M = SNAP.months, n = M.length, L = n - 1, s = row.series, ly = row.ly, tg = row.target || null;
    var parts = row.stack ? row.split.filter(function (p) { return p.series.some(function (x) { return x; }); }) : null;
    $('trend-title').textContent = 'The last 13 months';
    $('trend-how').textContent = 'One column per month; this month runs to the last sync and is compared with the same days last year. ' +
      (M.some(function (mo) { return !mo.ly; }) ? 'Months without a last-year figure are ones the Hub holds no data for a year earlier: run bwrBackfillHistory() once to load them.' : '');
    $('trend-key').innerHTML = (parts ? parts.map(function (p) { return '<span><i style="background:' + SEG_COL[p.seg] + '"></i>' + esc(p.name) + '</span>'; }).join('')
        : '<span><i style="background:var(--bar)"></i>This month to date</span><span><i style="background:var(--steel)"></i>Earlier months</span>') +
      '<span><i style="background:#C0703A;height:3px"></i>Same month last year</span>' +
      (tg ? '<span><i style="background:repeating-linear-gradient(90deg,var(--brass) 0 4px,transparent 4px 7px);height:3px"></i>Target</span>' : '');
    var vals = s.concat(ly).concat(tg || []).filter(function (x) { return x != null; });
    var top = Math.max.apply(null, vals.concat([f.f === 'pct' ? .1 : 1]));
    var tk = ticks(f.f === 'pct' ? Math.min(1, top) : top), ymax = tk[tk.length - 1];
    var W = Math.max(300, Math.min(1700, $('trend').clientWidth - (window.innerWidth < 860 ? 28 : 56))) || 760, narrow = W < 560,
      H = narrow ? 220 : 260, ml = narrow ? 46 : 54, mr = 8, mt = 30, mb = 40, pw = W - ml - mr, ph = H - mt - mb;
    var Y = function (v) { return mt + ph - ph * v / ymax; }, slot = pw / n, bw = Math.min(44, slot * .62);
    var X = function (i) { return ml + slot * i + slot / 2; };
    var out = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(f.label + ', last 13 months') + '">';
    tk.forEach(function (v) {
      out += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="' + (v ? '#E0E5E4' : '#B9C3C2') + '"/>';
      out += '<text x="' + (ml - 10) + '" y="' + (Y(v) + 4) + '" text-anchor="end" font-size="12" fill="var(--ink-3)">' + fmt(v, f.f) + '</text>';
    });
    s.forEach(function (v, i) {
      var last = i === L;
      if (v != null) {
        if (parts) {
          var base = 0;
          parts.forEach(function (p) {
            var pv = p.series[i] || 0;
            if (pv <= 0) return;
            out += '<rect x="' + (X(i) - bw / 2) + '" y="' + Y(base + pv) + '" width="' + bw + '" height="' + Math.max(1, Y(base) - Y(base + pv)) + '" fill="' + (last ? SEG_COL[p.seg] : pale(SEG_COL[p.seg])) + '"/>';
            base += pv;
          });
        } else {
          out += '<rect x="' + (X(i) - bw / 2) + '" y="' + Y(v) + '" width="' + bw + '" height="' + Math.max(1.5, Y(0) - Y(v)) + '" rx="3" fill="' + (last ? 'var(--bar)' : 'var(--steel)') + '"/>';
        }
        if (!narrow || last || (L - i) % 2 === 0) out += '<text x="' + X(i) + '" y="' + (Y(Math.max(v, ly[i] || 0, tg && tg[i] || 0)) - 7) + '" text-anchor="middle" font-size="' + (last ? 13 : 11) + '"' +
          (last ? ' font-weight="680" fill="var(--ink)"' : ' fill="var(--ink-3)"') + '>' + fmt(v, f.f) + '</text>';
      }
      if (ly[i] != null) out += '<line x1="' + (X(i) - bw / 2 - 4) + '" x2="' + (X(i) + bw / 2 + 4) + '" y1="' + Y(ly[i]) + '" y2="' + Y(ly[i]) + '" stroke="#C0703A" stroke-width="3" stroke-linecap="round"/>';
      if (tg && tg[i] != null) out += '<line x1="' + (X(i) - slot / 2 + 2) + '" x2="' + (X(i) + slot / 2 - 2) + '" y1="' + Y(tg[i]) + '" y2="' + Y(tg[i]) + '" stroke="var(--brass)" stroke-width="2" stroke-dasharray="4 3"/>';
      if (!narrow || (L - i) % 2 === 0) out += '<text x="' + X(i) + '" y="' + (H - mb + 20) + '" text-anchor="middle" font-size="12" fill="' + (last ? 'var(--ink)' : 'var(--ink-3)') + '"' + (last ? ' font-weight="650"' : '') + '>' + esc(M[i].short) + '</text>';
      var tip = M[i].label + ': ' + fmt(v, f.f) + (parts ? ' (' + parts.map(function (p) { return p.name + ' ' + fmt(p.series[i], f.f); }).join(', ') + ')' : '') +
        (ly[i] != null ? '. Same days last year (' + M[i].lyLabel + '): ' + fmt(ly[i], f.f) : '') +
        (tg && tg[i] != null ? '. Target for the whole month: ' + fmt(tg[i], f.f) : '');
      out += '<rect x="' + (X(i) - slot / 2) + '" y="' + mt + '" width="' + slot + '" height="' + ph + '" fill="transparent" data-tip="' + esc(tip) + '"/>';
    });
    $('trend').innerHTML = out + '</svg>';

    var cur = s[L], say = f.label + ', ' + M[L].label + ': ' + fmt(cur, f.f) + '. ';
    if (ly[L] != null) { var c = change(cur, ly[L], f.f); say += 'Same days last year: ' + fmt(ly[L], f.f) + (c ? ' (' + arrow(c.d) + c.t + ')' : '') + '. '; }
    else say += 'No figure for the same month last year yet. ';
    if (tg && tg[L] != null) say += 'Target for the month: ' + fmt(tg[L], f.f) + '. ';
    var bi = -1; s.forEach(function (v, i) { if (v != null && i < L && (bi < 0 || v > s[bi])) bi = i; });
    if (bi >= 0 && f.f !== 'pct') say += 'Best full month: ' + M[bi].label + ' (' + fmt(s[bi], f.f) + ').';
    $('trend-say').textContent = say;

    var rows = M.map(function (mo, i) {
      var c = ly[i] != null ? change(s[i], ly[i], f.f) : null;
      return '<tr><td>' + esc(mo.label) + '</td><td class="r"><b>' + fmt(s[i], f.f) + '</b></td><td class="r">' + (ly[i] != null ? fmt(ly[i], f.f) : '<span class="sub">—</span>') + '</td>' +
        '<td class="r ' + (c ? (c.d > 0 ? 'up' : c.d < 0 ? 'down' : '') : '') + '">' + (c ? arrow(c.d) + esc(c.t) : '') + '</td>' +
        (tg ? '<td class="r">' + (tg[i] != null ? fmt(tg[i], f.f) + '<span class="sub">' + Math.round(100 * (s[i] || 0) / tg[i]) + '% of target</span>' : '') + '</td>' : '') + '</tr>';
    }).reverse().join('');
    $('trend-table').innerHTML = fold('trend', 'the month-by-month table, against last year', '<div class="tw mtable"><table><thead><tr><th>Month</th><th class="r">This year</th><th class="r">Same month last year</th><th class="r">Change</th>' +
      (tg ? '<th class="r">Target</th>' : '') + '</tr></thead><tbody>' + rows + '</tbody></table></div>');
  }

  // ---- Orders created by type: stacked columns over 6 months, then a table for these two weeks
  function types(m) {
    var t = m.byType || [];
    if (!t.length) { $('s-types').style.display = 'none'; return; }
    $('s-types').style.display = '';
    var n = SNAP.periods.length, L = n - 1, tot = [], i;
    for (i = 0; i < n; i++) tot.push(t.reduce(function (s, x) { return s + (x.series[i] || 0); }, 0));
    var cur = tot[L], prev = tot[L - 1];
    var up = t.filter(function (x) { return x.dir === 1; }).map(function (x) { return x.type; });
    var down = t.filter(function (x) { return x.dir === -1; }).map(function (x) { return x.type; });
    var lead = t.slice().sort(function (a, b) { return b.n - a.n; })[0];
    var say = num(cur) + (cur === 1 ? ' sales order was' : ' sales orders were') + ' created these two weeks, against ' + num(prev) + ' ' + BEFORE + '. ';
    if (lead && lead.n) say += lead.type + ' had the most: ' + num(lead.n) + '. ';
    if (up.length) say += 'More than normal: ' + list(up) + '. ';
    if (down.length) say += 'Fewer than normal: ' + list(down) + '.';
    $('types-say').textContent = say.trim();
    $('types-key').innerHTML = t.map(function (x, k) { return '<span><i style="background:' + typeCol(x.type, k) + '"></i>' + esc(x.type) + '</span>'; }).join('') +
      '<span class="sub">Earlier two-week periods are paler.</span>';

    var tk = ticks(Math.max.apply(null, tot.concat([1]))), ymax = tk[tk.length - 1];
    var W = Math.max(300, Math.min(1700, $('types').clientWidth - (window.innerWidth < 860 ? 28 : 56))) || 760, narrow = W < 520,
      H = narrow ? 190 : 220, ml = narrow ? 40 : 48, mr = 8, mt = 24, mb = 34, pw = W - ml - mr, ph = H - mt - mb;
    var Y = function (v) { return mt + ph - ph * v / ymax; }, slot = pw / n, bw = Math.min(40, slot * .62);
    var X = function (k) { return ml + slot * k + slot / 2; };
    var out = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc('Orders created by type, last 6 months. ' + say) + '">';
    tk.forEach(function (v) {
      out += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="' + (v ? '#E0E5E4' : '#B9C3C2') + '"/>';
      out += '<text x="' + (ml - 10) + '" y="' + (Y(v) + 4) + '" text-anchor="end" font-size="12" fill="var(--ink-3)">' + num(v) + '</text>';
    });
    for (i = 0; i < n; i++) {
      var base = 0, last = i === L;
      t.forEach(function (x, k) {
        var v = x.series[i] || 0;
        if (!v) return;
        out += '<rect x="' + (X(i) - bw / 2) + '" y="' + Y(base + v) + '" width="' + bw + '" height="' + Math.max(1, Y(base) - Y(base + v)) + '" fill="' + (last ? typeCol(x.type, k) : pale(typeCol(x.type, k))) + '"/>';
        base += v;
      });
      if (tot[i] && (last || !narrow || (L - i) % 2 === 0)) out += '<text x="' + X(i) + '" y="' + (Y(tot[i]) - (last ? 8 : 6)) + '" text-anchor="middle" font-size="' + (last ? 14 : narrow ? 10 : 11.5) + '" font-weight="' + (last ? 680 : 560) + '" fill="' + (last ? 'var(--ink)' : 'var(--ink-2)') + '">' + num(tot[i]) + '</text>';
      if ((L - i) % (narrow ? 4 : 2) === 0) out += '<text x="' + X(i) + '" y="' + (H - mb + 20) + '" text-anchor="middle" font-size="12" fill="' + (last ? 'var(--ink)' : 'var(--ink-3)') + '"' + (last ? ' font-weight="650"' : '') + '>' + esc(short(SNAP.periods[i])) + '</text>';
      out += '<rect x="' + (X(i) - slot / 2) + '" y="' + mt + '" width="' + slot + '" height="' + ph + '" fill="transparent" data-tip="' +
        esc((SNAP.periods[i] || '') + ': ' + num(tot[i]) + ' orders (' + t.filter(function (x) { return x.series[i]; }).map(function (x) { return x.type + ' ' + num(x.series[i]); }).join(', ') + ')') + '"/>';
    }
    out += '</svg>';

    var rows = t.map(function (x, k) {
      if (!x.n && !x.prev) return '';
      var c = moreLess(x.n, x.prev, 'n'), cls = !c ? '' : c.d > 0 ? 'up' : c.d < 0 ? 'down' : '';
      var normal = x.lo == null ? '' : (x.dir < 0 ? 'Fewer than normal (' : x.dir > 0 ? 'More than normal (' : 'Normal (') + range(x.lo, x.hi, 'n') + ')';
      return '<tr><td><span class="sw" style="background:' + typeCol(x.type, k) + '"></span>' + esc(x.type) + '</td>' +
        '<td class="r"><b>' + num(x.n) + '</b></td><td class="r hide-s">' + num(x.prev) + '</td>' +
        '<td class="chg ' + cls + '">' + (c ? arrow(c.d) + (c.d ? num(Math.abs(x.n - x.prev)) : 'same') : '—') +
        '<span class="sub ' + (x.dir < 0 ? 'low' : x.dir > 0 ? 'high' : '') + '">' + esc(normal) + '</span></td>' +
        '<td class="r hide-s">' + usd(x.usd) + '</td></tr>';
    }).join('');
    var dt = cur - prev;
    rows += '<tr class="tot"><td>All types</td><td class="r">' + num(cur) + '</td><td class="r hide-s">' + num(prev) + '</td><td class="chg ' + (dt > 0 ? 'up' : dt < 0 ? 'down' : '') + '">' +
      (dt ? arrow(Math.sign(dt)) + num(Math.abs(dt)) : 'same') + '</td><td class="r hide-s">' + usd(t.reduce(function (s, x) { return s + x.usd; }, 0)) + '</td></tr>';
    $('types').innerHTML = out + fold('types', 'the SO Type table: these two weeks against the two before', '<div class="tw"><table><thead><tr><th>SO Type</th><th class="r">These two weeks</th><th class="r hide-s">Two weeks before</th><th class="chg">Change</th>' +
      '<th class="r hide-s">SO Total</th></tr></thead><tbody>' + rows + '</tbody></table></div>');
  }

  // ---- Open sales orders: by status, then by age (every open order, from SNAP.open), split by status, store, Sales Rep or SO Type
  var PIPE = ['#8FA9C1', '#6488AA', '#3F678C', '#1F3F5F'], STAGES = ['quote', 'todo', 'done', 'notask'];
  // SNAP.open rows: [SOId, SO number, customer, customer id, store, segment, SO Type, Sales Rep, SO Total, stage, days]
  var O = { id: 0, so: 1, cust: 2, cid: 3, store: 4, seg: 5, type: 6, rep: 7, usd: 8, stage: 9, days: 10 };
  function stageLabel(k, m) {
    var svc = m.kind === 'service';
    return { quote: 'Quoted / Pending Approval', todo: svc ? 'In Progress, service not Done' : 'Approved, task not Done',
      done: svc ? 'Service Done, not Fully Invoiced' : 'Task Done, not Fully Invoiced', notask: 'Approved, no task, not Fully Invoiced' }[k];
  }
  function bandLabels() {
    var b = SNAP.ageBands || [30, 60, 90, 180];
    return ['Under ' + b[0] + ' days', b[0] + '–' + (b[1] - 1) + ' days', b[1] + '–' + (b[2] - 1) + ' days', b[2] + '–' + (b[3] - 1) + ' days', b[3] + ' days or more'];
  }
  function band(d) { var b = SNAP.ageBands || [30, 60, 90, 180]; for (var i = 0; i < b.length; i++) if (d < b[i]) return i; return b.length; }
  function openFor(m) {
    var f = m.openFilter || {};
    return (SNAP.open || []).filter(function (o) { return (!f.seg || o[O.seg] === f.seg) && (!f.store || o[O.store] === f.store); });
  }
  function unitOf(o) { return o[O.seg] === 'service' ? 'Service' : o[O.store]; }
  var pipeState = { by: 'stage', cell: null, all: false };
  function pipe(m) {
    var p = m.pipeline;
    if (!p) { $('s-pipe').style.display = 'none'; return; }
    $('s-pipe').style.display = '';
    var list = openFor(m), BL = bandLabels();
    var by = {}; STAGES.forEach(function (k) { by[k] = { n: 0, usd: 0 }; });
    var old = 0, tot = 0;
    list.forEach(function (o) { by[o[O.stage]].n++; by[o[O.stage]].usd += o[O.usd]; tot += o[O.usd]; if (band(o[O.days]) === 4) old += o[O.usd]; });
    var sold = STAGES.slice(1).reduce(function (a, k) { return a + by[k].usd; }, 0), soldN = STAGES.slice(1).reduce(function (a, k) { return a + by[k].n; }, 0);
    $('pipe-say').textContent = tot ? usd(tot) + ' is open across ' + num(list.length) + ' sales orders: ' + usd(by.quote.usd) + ' Quoted or Pending Approval, and ' +
      usd(sold) + ' Approved but not yet Fully Invoiced (' + num(soldN) + (soldN === 1 ? ' order' : ' orders') + '). ' +
      (old ? usd(old) + ' (' + Math.round(100 * old / tot) + '%) has been open ' + (SNAP.ageBands || [0, 0, 0, 180])[3] + ' days or more.' : '') : 'No open sales orders.';
    var why = [];
    if (p.chosen) why.push(num(p.chosen) + (p.chosen === 1 ? ' option was' : ' options were') + ' left out because the customer Approved another' + (p.replaced ? ' (' + num(p.replaced) + ' of them later, as a revised quote)' : ''));
    if (p.extra) why.push(num(p.extra) + ' smaller ' + (p.extra === 1 ? 'option is' : 'options are') + ' counted with their biggest one');
    $('pipe-how').textContent = 'Every open sales order as of today, of any age. Age counts from Created for quotes, from Approved On for Approved orders, and from the task’s Done date for "Done, not Fully Invoiced". ' +
      'Quotes for one customer created within 14 days of each other are options for one job.' + (why.length ? ' ' + why.join('; ') + '.' : '') + ' Tap a cell to list its sales orders.';
    if (!tot) { $('pipe').innerHTML = '<div class="empty">Nothing open.</div>'; return; }
    var bar = '<div class="pipe-sum"><span>Quoted / Pending Approval <b>' + usd(by.quote.usd) + '</b></span><span>Approved, not Fully Invoiced <b>' + usd(sold) + '</b></span></div><div class="pipe">' +
      STAGES.map(function (k, i) {
        var x = by[k];
        return x.usd > 0 ? '<i style="flex:' + x.usd + ' 1 0;background:' + PIPE[i] + '" data-tip="' + esc(stageLabel(k, m) + ': ' + usd(x.usd) + ', ' + num(x.n) + (x.n === 1 ? ' order' : ' orders')) + '"></i>' : '';
      }).join('') + '</div>';
    var cards = '<div class="pipe-k">' + STAGES.map(function (k, i) {
      var x = by[k];
      return '<div style="border-color:' + PIPE[i] + '"><div class="l">' + esc(stageLabel(k, m)) + '</div><div class="v">' + usd(x.usd) + '</div><div class="s">' +
        num(x.n) + (k === 'quote' ? (x.n === 1 ? ' customer job' : ' customer jobs') : (x.n === 1 ? ' order' : ' orders')) + (x.usd && tot ? ' · ' + Math.round(100 * x.usd / tot) + '%' : '') + '</div></div>';
    }).join('') + '</div>';

    // Age matrix
    var oneStore = !!(m.openFilter && m.openFilter.store);
    var SPL = [['stage', 'Status']].concat(oneStore ? [] : [['store', 'Store']], [['rep', 'Sales Rep'], ['type', 'SO Type']]);
    if (pipeState.by === 'store' && oneStore) pipeState.by = 'rep';
    var keyOf = { stage: function (o) { return o[O.stage]; }, store: unitOf, rep: function (o) { return o[O.rep] || '(no Sales Rep)'; }, type: function (o) { return o[O.type] || '(no SO Type)'; } }[pipeState.by];
    var nameOf = function (k) { return pipeState.by === 'stage' ? stageLabel(k, m) : k; };
    var cells = {}, rowsT = {};
    list.forEach(function (o) {
      var k = keyOf(o), b = band(o[O.days]), c = cells[k] = cells[k] || [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]];
      c[b][0] += o[O.usd]; c[b][1]++; rowsT[k] = (rowsT[k] || 0) + o[O.usd];
    });
    var keys = pipeState.by === 'stage' ? STAGES.filter(function (k) { return cells[k]; }) : Object.keys(cells).sort(function (a, b) { return rowsT[b] - rowsT[a]; });
    var mxc = 1; keys.forEach(function (k) { cells[k].forEach(function (c) { if (c[0] > mxc) mxc = c[0]; }); });
    function cell(k, b, c) {
      var id = k + '|' + b, on = pipeState.cell === id;
      if (!c[1]) return '<td class="cell zero">—</td>';
      var a = b < 0 ? 0 : .08 + .5 * c[0] / mxc;
      return '<td class="cell' + (on ? ' on' : '') + '" tabindex="0" role="button" data-c="' + esc(id) + '" style="background:rgba(185,138,46,' + a.toFixed(3) + ')"><b>' + usd(c[0]) + '</b><small>' + num(c[1]) + '</small></td>';
    }
    var colT = [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]];
    keys.forEach(function (k) { cells[k].forEach(function (c, b) { colT[b][0] += c[0]; colT[b][1] += c[1]; }); });
    var mx = '<div class="split-by">Split by <div class="seg" role="group" aria-label="Split by">' + SPL.map(function (x) {
      return '<button data-b="' + x[0] + '" aria-pressed="' + (pipeState.by === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="tw"><table class="mx"><thead><tr><th>' + esc(SPL.filter(function (x) { return x[0] === pipeState.by; })[0][1]) + '</th>' +
      BL.map(function (l) { return '<th class="r">' + esc(l) + '</th>'; }).join('') + '<th class="r">All ages</th></tr></thead><tbody>' +
      keys.map(function (k) {
        var c = cells[k], all = c.reduce(function (a, x) { return [a[0] + x[0], a[1] + x[1]]; }, [0, 0]);
        return '<tr><td>' + esc(nameOf(k)) + '</td>' + c.map(function (x, b) { return cell(k, b, x); }).join('') + cell(k, -1, all) + '</tr>';
      }).join('') +
      '<tr class="tot"><td>All</td>' + colT.map(function (x) { return '<td class="r">' + usd(x[0]) + '<span class="sub">' + num(x[1]) + '</span></td>'; }).join('') +
      '<td class="r">' + usd(tot) + '<span class="sub">' + num(list.length) + '</span></td></tr></tbody></table></div>';

    // The sales orders in the chosen cell
    var olist = '';
    if (pipeState.cell) {
      var cp = pipeState.cell.split('|'), ck = cp[0], cb = +cp[1];
      var pick = list.filter(function (o) { return String(keyOf(o)) === ck && (cb < 0 || band(o[O.days]) === cb); }).sort(function (a, b) { return b[O.usd] - a[O.usd]; });
      var shown = pipeState.all ? pick : pick.slice(0, 15);
      olist = '<div class="olist"><h3>' + esc(nameOf(ck)) + ', ' + esc(cb < 0 ? 'all ages' : BL[cb].toLowerCase()) + ': ' + num(pick.length) + (pick.length === 1 ? ' sales order, ' : ' sales orders, ') + usd(pick.reduce(function (a, o) { return a + o[O.usd]; }, 0)) + '</h3>' +
        '<table class="cards"><thead><tr><th>Customer</th><th class="hide-s">Store</th><th class="hide-s">Sales Rep</th><th class="hide-s">SO Type</th><th>Status</th><th>Days</th><th class="r">SO Total</th></tr></thead><tbody>' +
        shown.map(function (o) {
          return '<tr><td class="c"><b>' + to('customer', o[O.cid], esc(o[O.cust]), 'Open ' + o[O.cust] + ' in Striven') + '</b><span class="sub">' +
            to('order', o[O.id], 'SO ' + esc(o[O.so]) + '<span class="ext" aria-hidden="true"> ↗</span>', 'Open sales order ' + o[O.so] + ' in Striven') + '</span></td>' +
            '<td class="hide-s">' + esc(unitOf(o)) + '</td><td class="hide-s">' + esc(o[O.rep]) + '</td><td class="hide-s">' + esc(o[O.type]) + '</td>' +
            '<td class="why">' + esc(stageLabel(o[O.stage], m)) + '</td><td class="days' + (o[O.days] > 60 ? ' old' : '') + '">' + num(o[O.days]) + ' days</td>' +
            '<td class="r">' + usd(o[O.usd]) + '</td></tr>';
        }).join('') + '</tbody></table>' + (pick.length > shown.length ? '<button class="more" id="pipe-more">Show all ' + num(pick.length) + '</button>' : '') + '</div>';
    }
    $('pipe').innerHTML = bar + cards + fold('pipe', 'open orders by age (under 30 to 180+ days)', mx + olist);
    Array.prototype.forEach.call(document.querySelectorAll('#pipe .split-by button'), function (b) {
      b.addEventListener('click', function () { pipeState = { by: b.getAttribute('data-b'), cell: null, all: false }; pipe(m); });
    });
    Array.prototype.forEach.call(document.querySelectorAll('#pipe td.cell[data-c]'), function (td) {
      var go = function () { var c = td.getAttribute('data-c'); pipeState.cell = pipeState.cell === c ? null : c; pipeState.all = false; pipe(m); };
      td.addEventListener('click', go);
      td.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
    if ($('pipe-more')) $('pipe-more').addEventListener('click', function () { pipeState.all = true; pipe(m); });
  }

  // ---- Store targets: month to date against target, one small chart per store
  var STATUS_L = { ahead: 'Ahead', on: 'On target', behind: 'Behind' }, STATUS_C = { ahead: 'var(--good)', on: 'var(--bar)', behind: 'var(--bad)' };
  function ordinal(n) { var t = n % 100, o = n % 10; return n + (t > 10 && t < 14 ? 'th' : o === 1 ? 'st' : o === 2 ? 'nd' : o === 3 ? 'rd' : 'th'); }
  // Drawn at the real width of its box, so text stays the same size on any screen
  function tchart(u, big, boxW) {
    var W = Math.max(240, Math.round(boxW || (big ? 760 : 320))), H = big ? 190 : 130, ml = 4, mr = big ? 118 : 58, mt = 16, mb = 22, pw = W - ml - mr, ph = H - mt - mb;
    var top = Math.max(u.target, u.projected, u.mtd, 1) * 1.08;
    var X = function (d) { return ml + pw * d / u.days; }, Y = function (v) { return mt + ph - ph * v / top; };
    var col = STATUS_C[u.status];
    var out = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(u.name + ': ' + usd(u.mtd) + ' of ' + usd(u.target) + ', projected ' + usd(u.projected)) + '">';
    out += '<line x1="' + ml + '" x2="' + (ml + pw) + '" y1="' + Y(0) + '" y2="' + Y(0) + '" stroke="#C2CBCA"/>';
    out += '<line x1="' + X(0) + '" y1="' + Y(0) + '" x2="' + X(u.days) + '" y2="' + Y(u.target) + '" stroke="var(--brass)" stroke-width="2" stroke-dasharray="5 4"/>';
    var d = 'M' + X(0) + ' ' + Y(0);
    u.daily.forEach(function (v, i) { d += 'L' + X(i + 1).toFixed(1) + ' ' + Y(v).toFixed(1); });
    out += '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="2.5" stroke-linejoin="round"/>';
    // End labels: target and pace, pushed apart when they would overlap
    var yT = Y(u.target), yP = Y(u.projected), proj = u.elapsed < u.days, gap = 14;
    if (proj && Math.abs(yT - yP) < gap) {
      var mid = (yT + yP) / 2, tUp = u.target >= u.projected;
      yT = mid + (tUp ? -gap / 2 : gap / 2); yP = mid + (tUp ? gap / 2 : -gap / 2);
    }
    out += '<text x="' + (X(u.days) + 6) + '" y="' + (yT + 4) + '" font-size="11.5" font-weight="600" fill="#7A5A16">' + (big ? 'Target ' : '') + usd(u.target) + '</text>';
    if (proj) {
      out += '<line x1="' + X(u.elapsed) + '" y1="' + Y(u.mtd) + '" x2="' + X(u.days) + '" y2="' + Y(u.projected) + '" stroke="var(--ink-3)" stroke-width="1.6" stroke-dasharray="2 3"/>';
      out += '<text x="' + (X(u.days) + 6) + '" y="' + (yP + 4) + '" font-size="11.5" fill="var(--ink-3)">' + (big ? 'On pace ' : '') + usd(u.projected) + '</text>';
    }
    out += '<circle cx="' + X(u.elapsed) + '" cy="' + Y(u.mtd) + '" r="4" fill="' + col + '" stroke="var(--slab)" stroke-width="2"/>';
    if (big && proj) {
      var lx = X(u.elapsed), right = lx < ml + pw * .8;
      out += '<text x="' + (lx + (right ? 0 : -8)) + '" y="' + Math.max(12, Y(u.mtd) - 10) + '" text-anchor="' + (right ? 'middle' : 'end') + '" font-size="11.5" font-weight="600" fill="' + col + '">Today ' + usd(u.mtd) + '</text>';
    }
    out += '<text x="' + ml + '" y="' + (H - 4) + '" font-size="11" fill="var(--ink-3)">1st</text>';
    if (proj && u.elapsed > u.days * .12 && u.elapsed < u.days * .88) out += '<text x="' + X(u.elapsed) + '" y="' + (H - 4) + '" text-anchor="middle" font-size="11" fill="var(--ink-3)">' + ordinal(u.elapsed) + '</text>';
    out += '<text x="' + X(u.days) + '" y="' + (H - 4) + '" text-anchor="end" font-size="11" fill="var(--ink-3)">' + ordinal(u.days) + '</text>';
    u.daily.forEach(function (v, i) {
      out += '<rect x="' + (X(i + .5)) + '" y="' + mt + '" width="' + (pw / u.days) + '" height="' + ph + '" fill="transparent" data-tip="' +
        esc(u.name + ', to day ' + (i + 1) + ': ' + usd(v) + ' (target pace ' + usd(u.target * (i + 1) / u.days) + ')') + '"/>';
    });
    return out + '</svg>';
  }
  function basis(u) {
    if (u.name === 'All together') return 'Target: the stores’ targets added up';
    if (u.annual) return 'Target: ' + usd(u.annual) + ' for the year, spread ' + (u.spread === 'pattern' ? 'like last year’s months' : 'evenly over 12 months');
    if (u.ly == null) return '';
    var lyMonth = (m0month || '').replace(/(\\d{4})$/, function (y) { return y - 1; });
    return 'Target: ' + lyMonth + ' ' + usd(u.ly) + ' (' + num(u.lyN) + (u.lyN === 1 ? ' order' : ' orders') + ') + ' + Math.round(100 * u.growth) + '%' + (u.lyN < 8 ? ' · few orders, so this target is rough' : '');
  }
  var m0month = '';
  function targets(m) {
    m0month = (m.targets || {}).month || '';
    var t = m.targets || { units: [], missing: [] }, sec = $('s-targets');
    if (!t.units.length && (m.kind === 'online' || !t.missing.length)) { sec.style.display = 'none'; return; }
    sec.style.display = '';
    $('targets-title').textContent = (m.openFilter && m.openFilter.store ? 'Target' : 'Store targets') + ', ' + t.month;
    if (!t.units.length) {
      $('targets-say').textContent = 'No target for ' + t.month + ' yet.';
      $('targets-how').textContent = 'Each month’s target is the same month last year + ' + Math.round(100 * t.growth) + '%, and the Hub has no data for ' +
        t.month.replace(/\\d{4}$/, function (y) { return y - 1; }) + '. An annual target per store can be set in the Hub tab BWR_TARGETS (run bwrSetupTargets()).';
      $('targets').innerHTML = '<div class="plot empty">Targets show here once the Hub holds the same month last year.</div>';
      return;
    }
    var u0 = t.units[0], ok2 = t.units.filter(function (u) { return u.status !== 'behind'; }), behind = t.units.filter(function (u) { return u.status === 'behind'; });
    var say = t.units.length === 1 ? u0.name + ' is ' + STATUS_L[u0.status].toLowerCase() + ': ' + usd(u0.mtd) + ' Approved so far against a ' + usd(u0.target) + ' target, on pace for ' + usd(u0.projected) + '.'
      : num(ok2.length) + ' of ' + num(t.units.length) + ' are on target or ahead after ' + u0.elapsed + ' of ' + u0.days + ' days.' + (behind.length ? ' Behind: ' + list(behind.map(function (u) { return u.name; })) + '.' : '');
    if (t.total) say += ' All together: ' + usd(t.total.mtd) + ' of ' + usd(t.total.target) + ', on pace for ' + usd(t.total.projected) + '.';
    $('targets-say').textContent = say;
    var allAuto = t.units.every(function (u) { return u.auto; });
    $('targets-how').textContent = 'Approved SO Total from the 1st of the month to the last sync. ' + (allAuto ? 'Target = the same month last year + ' + Math.round(100 * t.growth) + '%. '
      : 'Target = the annual target in the Hub tab BWR_TARGETS spread in last year’s monthly pattern, or else the same month last year + ' + Math.round(100 * t.growth) + '%. ') +
      'On target = on pace to finish within ±' + Math.round(100 * (SNAP.targetBand || .05)) + '% of the target.' + (t.missing.length ? ' No target set for ' + list(t.missing) + '.' : '');
    var cards = (t.total ? [t.total] : []).concat(t.units);
    $('targets').innerHTML = '<div class="tgrid">' + cards.map(function (u) {
      var big = u === t.total || t.units.length === 1;
      return '<div class="tcard' + (big ? ' total' : '') + '"><div class="hd"><b>' + esc(u.name) + '</b><span class="pill ' + u.status + '">' + STATUS_L[u.status] + '</span></div>' +
        '<div class="tinfo"><div class="fig2"><b>' + usd(u.mtd) + '</b> of ' + usd(u.target) + '<span class="sub">On pace for ' + usd(u.projected) + ' (' + (u.gap >= 0 ? usd(u.gap) + ' over' : usd(-u.gap) + ' short') + ')' +
        (u.ytd ? '<br>' + t.year + ' so far: ' + usd(u.ytd.actual) + ' against ' + usd(u.ytd.target) + ' (' + Math.round(100 * u.ytd.actual / (u.ytd.target || 1)) + '%), year target ' + usd(u.ytd.full) : '') + '</span></div>' +
        '<span class="basis">' + esc(basis(u)) + '</span></div><div class="tch" data-i="' + cards.indexOf(u) + '"></div></div>';
    }).join('') + '</div>';
    // Draw each chart at the width its box got
    [].forEach.call($('targets').querySelectorAll('.tch'), function (box) {
      var u = cards[+box.getAttribute('data-i')];
      box.innerHTML = tchart(u, u === t.total || t.units.length === 1, box.clientWidth);
    });
  }

  // ---- How long orders to chase have waited: $ per reason, split by age
  var AGE = ['#CDA453', '#B0832F', '#8A631A', '#5A400C'], AGE_L = ['Under 30 days', '30–59 days', '60–89 days', '90 days or more'];
  function aging(m) {
    var a = (m.aging || []).filter(function (r) { return r.n.some(function (x) { return x; }); });
    if (!a.length) return '';
    a = a.map(function (r) { return { key: r.key, usd: r.usd, n: r.n, t: r.usd.reduce(function (s, x) { return s + x; }, 0) }; })
      .sort(function (x, y) { return y.t - x.t; });
    var mx = a[0].t || 1, old = 0, all = 0;
    a.forEach(function (r) { old += r.usd[2] + r.usd[3]; all += r.t; });
    return '<div class="ag"><p class="ag-h">' + (all ? Math.round(100 * old / all) + '% of the money has waited 60 days or more. Each bar is one kind, split by how long its orders have waited; the amount is on the right.' : '') + '</p>' +
      '<div class="ag-key">' + AGE_L.map(function (l, i) { return '<span><i style="background:' + AGE[i] + '"></i>' + l + '</span>'; }).join('') + '</div>' +
      a.map(function (r) {
        var segs = r.usd.map(function (v, i) {
          return v > 0 ? '<i style="width:' + (100 * v / (r.t || 1)) + '%;background:' + AGE[i] + '" data-tip="' +
            esc(REASONS[r.key] + ', ' + AGE_L[i].toLowerCase() + ': ' + usd(v) + ', ' + num(r.n[i]) + (r.n[i] === 1 ? ' order' : ' orders')) + '">' + (v / (r.t || 1) >= .12 ? '<span>' + Math.round(100 * v / r.t) + '%</span>' : '') + '</i>' : '';
        }).join('');
        var dim = chaseState.reason && chaseState.reason !== r.key;
        return '<button class="ag-row' + (dim ? ' dim' : '') + '" data-r="' + r.key + '" aria-pressed="' + (chaseState.reason === r.key) + '">' +
          '<span class="nm">' + esc(REASONS[r.key]) + '</span><span class="st">' + segs + '</span><span class="t">' + usd(r.t) + '<small>' + num(r.n.reduce(function (x, y) { return x + y; }, 0)) + ' orders</small></span></button>';
      }).join('') + '</div>';
  }

  // ---- Orders approved in these two weeks (1) or the two before (0): SNAP.appr, filtered to the view
  var A = { id: 0, so: 1, cust: 2, cid: 3, store: 4, seg: 5, type: 6, rep: 7, usd: 8, date: 9, cur: 10, unit: 11 };
  function apprFor(m) {
    var f = m.openFilter || {};
    return (SNAP.appr || []).filter(function (o) { return (!f.seg || o[A.seg] === f.seg) && (!f.store || o[A.store] === f.store); });
  }
  function orderRows(list, showRep) {
    return '<table class="cards"><thead><tr><th>Customer</th><th class="hide-s">SO Type</th>' + (showRep ? '<th class="hide-s">Sales Rep</th>' : '') + '<th>Approved On</th><th class="r">SO Total</th></tr></thead><tbody>' +
      list.map(function (o) {
        return '<tr><td class="c"><b>' + to('customer', o[A.cid], esc(o[A.cust]), 'Open ' + o[A.cust] + ' in Striven') + '</b><span class="sub">' +
          to('order', o[A.id], 'SO ' + esc(o[A.so]) + '<span class="ext" aria-hidden="true"> ↗</span>', 'Open sales order ' + o[A.so] + ' in Striven') + '</span></td>' +
          '<td class="hide-s">' + esc(o[A.type]) + '</td>' + (showRep ? '<td class="hide-s">' + esc(o[A.rep]) + '</td>' : '') +
          '<td class="why">' + esc(o[A.date]) + '</td><td class="r">' + usd(o[A.usd]) + '</td></tr>';
      }).join('') + '</tbody></table>';
  }

  // ---- Collections: money in (payments and sales receipts) less refunds, company-wide
  var colMode = 'months';
  function pctTxt(a, b) { if (!b) return ''; var p = Math.round(100 * (a - b) / Math.abs(b)); return (p > 0 ? '+' : p < 0 ? '−' : '') + Math.abs(p) + '%'; }
  function collections(m) {
    var C = SNAP.collections, sec = $('s-collect');
    if (!C || m.kind !== 'whole') { sec.style.display = 'none'; return; }
    sec.style.display = '';
    var cur = C.cur, prev = C.prev, M = SNAP.months, last = C.months[C.months.length - 1], mo = M[M.length - 1];
    var say = usd(cur.net) + ' collected these two weeks' + (prev ? ', ' + (cur.net >= prev.net ? 'up ' : 'down ') + pctTxt(cur.net, prev.net).replace(/^[+−]/, '') + ' on the two weeks before' : '') +
      (C.ly ? ' and ' + (cur.net >= C.ly.net ? 'up ' : 'down ') + pctTxt(cur.net, C.ly.net).replace(/^[+−]/, '') + ' on the same two weeks last year' : '') + '. ';
    if (last.cur && last.ly) say += mo.label.replace(/ \\(.*$/, '') + ' to date: ' + usd(last.cur.net) + ' against ' + usd(last.ly.net) + ' for the same days last year (' + pctTxt(last.cur.net, last.ly.net) + '). ';
    if (C.big && last.cur && C.big.usd >= .2 * last.cur.net) say += 'That includes one payment of ' + usd(C.big.usd) + ' on ' + esc(C.big.d.slice(5).replace('-', '/')) + ' (entered by ' + C.big.by + '), ' + Math.round(100 * C.big.usd / last.cur.net) + '% of the month so far. ';
    if (C.lyYtd) say += C.year + ' so far: ' + usd(C.ytd.net) + ', ' + pctTxt(C.ytd.net, C.lyYtd.net) + ' on last year.';
    $('collect-say').textContent = say;
    $('collect-how').textContent = 'From Striven’s transactions report (copied to the Hub tab BWR_TRANSACTIONS each night). Collected = Payments + Sales Receipts − refunds (Check: Refund), by Transaction Date. ' +
      'The report has no customer or store, so this is company-wide only. Last year = the same days a year earlier. Fully Invoiced SO Total is shown beside it for scale: deposits are collected before an order is Fully Invoiced, so the two do not line up month by month. Data from ' + esc(C.from) + '.';
    $('collect-mode').innerHTML = [['months', 'Month by month'], ['weeks', 'Two weeks']].map(function (x) {
      return '<button data-m="' + x[0] + '" aria-pressed="' + (colMode === x[0]) + '">' + x[1] + '</button>'; }).join('');
    $('collect-key').innerHTML = '<span><i style="background:var(--bar)"></i>Collected (latest)</span><span><i style="background:var(--steel)"></i>Earlier</span>' +
      (colMode === 'months' ? '<span><i class="tick" style="background:var(--brass)"></i>Same month last year</span>' : (C.lo != null ? '<span><i style="background:#DCD3BE"></i>Normal range for now</span>' : ''));

    // Columns: a value label on each, last year as a brass tick (months)
    var box = $('collect'), W = Math.max(300, Math.min(1700, box.clientWidth - (window.innerWidth < 860 ? 28 : 56))) || 760, narrow = W < 560;
    var months = colMode === 'months', vals, labels, lyv = null, tips;
    if (months) {
      vals = C.months.map(function (x) { return x.cur ? x.cur.net : null; }); lyv = C.months.map(function (x) { return x.ly ? x.ly.net : null; });
      labels = M.map(function (x) { return x.short; });
      tips = C.months.map(function (x, i) { return M[i].label + ': ' + (x.cur ? usd(x.cur.net) : 'no data') + (x.ly ? ', last year ' + usd(x.ly.net) + ' (' + pctTxt(x.cur ? x.cur.net : 0, x.ly.net) + ')' : '') + (x.cur && x.cur.ref ? '; refunds ' + usd(x.cur.ref) : ''); });
    } else {
      vals = C.periods; labels = SNAP.periods.map(short);
      tips = C.periods.map(function (v, i) { return (SNAP.periods[i] || '') + ': ' + (v == null ? 'no data' : usd(v)); });
    }
    var n = vals.length, L = n - 1, H = narrow ? 220 : 260, ml = 8, mr = 8, mt = 26, mb = 34, pw = W - ml - mr, ph = H - mt - mb;
    var top = Math.max.apply(null, vals.concat(lyv || [], [months ? 0 : (C.hi || 0), 1]).filter(function (x) { return x != null; })) * 1.12;
    var slot = pw / n, bw = Math.min(56, slot * .62), X = function (i) { return ml + slot * (i + .5); }, Y = function (v) { return mt + ph - ph * Math.max(0, v) / top; };
    var out = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="Collected, ' + (months ? 'month by month' : 'per two weeks') + '">';
    if (!months && C.lo != null) out += '<rect x="' + ml + '" y="' + Y(C.hi) + '" width="' + pw + '" height="' + Math.max(1, Y(C.lo) - Y(C.hi)) + '" fill="#DCD3BE" opacity=".55"/>';
    out += '<line x1="' + ml + '" x2="' + (ml + pw) + '" y1="' + Y(0) + '" y2="' + Y(0) + '" stroke="#C2CBCA"/>';
    vals.forEach(function (v, i) {
      var lastC = i === L;
      if (v != null) {
        out += '<rect x="' + (X(i) - bw / 2) + '" y="' + Y(v) + '" width="' + bw + '" height="' + Math.max(1.5, Y(0) - Y(v)) + '" rx="3" fill="' + (lastC ? 'var(--bar)' : 'var(--steel)') + '"/>';
        var lyHi = lyv && lyv[i] != null ? Y(lyv[i]) : Infinity, ty = Math.min(Y(v), lyHi) - 6;
        if (lastC || !narrow || (L - i) % 2 === 0) out += '<text x="' + X(i) + '" y="' + ty + '" text-anchor="middle" font-size="' + (lastC ? 13 : narrow ? 10 : 11) + '" font-weight="' + (lastC ? 680 : 560) + '" fill="var(--ink' + (lastC ? '' : '-2') + ')">' + usd(v) + '</text>';
      }
      if (lyv && lyv[i] != null) out += '<line x1="' + (X(i) - bw / 2 - 3) + '" x2="' + (X(i) + bw / 2 + 3) + '" y1="' + Y(lyv[i]) + '" y2="' + Y(lyv[i]) + '" stroke="var(--brass)" stroke-width="2.5"/>';
      if (!narrow || (L - i) % 2 === 0) out += '<text x="' + X(i) + '" y="' + (H - mb + 18) + '" text-anchor="middle" font-size="11.5" fill="' + (lastC ? 'var(--ink)' : 'var(--ink-3)') + '"' + (lastC ? ' font-weight="650"' : '') + '>' + esc(labels[i] || '') + '</text>';
      out += '<rect x="' + (X(i) - slot / 2) + '" y="' + mt + '" width="' + slot + '" height="' + ph + '" fill="transparent" data-tip="' + esc(tips[i]) + '"/>';
    });
    if (months && mo.partial) out += '<text x="' + (ml + pw) + '" y="' + (H - 3) + '" text-anchor="end" font-size="11" fill="var(--ink-3)">' + esc(mo.short) + ' is to date; its tick is the same days last year</text>';
    box.innerHTML = out + '</svg>';

    // Tiles and the tables behind the chart
    var vs = function (a, b, lbl) { if (!b) return ''; var d = a - b; return '<span class="c ' + (d > 0 ? 'up' : d < 0 ? 'down' : '') + '">' + arrow(d) + pctTxt(a, b).replace(/^[+−]/, '') + '</span><span class="w">' + lbl + ' ' + usd(b) + '</span>'; };
    var tiles = '<div class="qtiles">' +
      '<div class="qt"><span class="l">These two weeks</span><b>' + usd(cur.net) + '</b>' + vs(cur.net, prev && prev.net, 'was') + '</div>' +
      '<div class="qt"><span class="l">Same two weeks last year</span><b>' + (C.ly ? usd(C.ly.net) : '–') + '</b>' + (C.ly ? '<span class="w">now ' + pctTxt(cur.net, C.ly.net) + '</span>' : '') + '</div>' +
      '<div class="qt"><span class="l">' + esc(C.year) + ' to date</span><b>' + usd(C.ytd.net) + '</b>' + (C.lyYtd ? vs(C.ytd.net, C.lyYtd.net, 'last year') : '') + '</div>' +
      '<div class="qt"><span class="l">Refunds, these two weeks</span><b>' + usd(cur.ref) + '</b><span class="w">' + num(cur.n) + ' payments and receipts in</span></div></div>';
    var mt2 = '<div class="tw mtable"><table><thead><tr><th>Month</th><th class="r">Collected</th><th class="r">Last year</th><th class="r">Change</th><th class="r hide-s">Refunds</th><th class="r hide-s">Payments</th><th class="r">Fully Invoiced SO Total</th></tr></thead><tbody>' +
      C.months.slice().reverse().map(function (x, k) {
        var i = C.months.length - 1 - k, c = x.cur, l = x.ly;
        return '<tr><td>' + esc(window.innerWidth < 560 ? M[i].short : M[i].label) + '</td><td class="r">' + (c ? usd(c.net) : '–') + '</td><td class="r">' + (l ? usd(l.net) : '–') + '</td><td class="r">' + (c && l ? pctTxt(c.net, l.net) : '–') +
          '</td><td class="r hide-s">' + (c ? usd(c.ref) : '–') + '</td><td class="r hide-s">' + (c ? num(c.n) : '–') + '</td><td class="r">' + (x.inv != null ? usd(x.inv) : '–') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    var st = {};
    C.people.forEach(function (p) { var s2 = st[p.store] = st[p.store] || { cur: 0, prev: 0, people: [] }; s2.cur += p.cur; s2.prev += p.prev; s2.people.push(p); });
    var pt = '<div class="tw mtable"><table><thead><tr><th>Store (of who entered it)</th><th class="r">These two weeks</th><th class="r">' + esc(BEFORE.replace(/^t/, 'T')) + '</th><th class="hide-s pl">Entered by</th></tr></thead><tbody>' +
      Object.keys(st).sort(function (a, b) { return st[b].cur - st[a].cur; }).map(function (k) {
        return '<tr><td>' + esc(k) + '</td><td class="r">' + usd(st[k].cur) + '</td><td class="r">' + usd(st[k].prev) + '</td><td class="why hide-s pl">' +
          st[k].people.filter(function (p) { return p.cur || p.prev; }).map(function (p) { return esc(p.name) + ' ' + usd(p.cur); }).join(', ') + '</td></tr>';
      }).join('') + '</tbody></table></div><p class="sub">Grouped by the store of the person who entered the payment, which is often but not always where the customer bought.</p>';
    $('collect-more').innerHTML = tiles + fold('collect-months', 'Month by month, with last year', mt2) + fold('collect-people', 'By who entered it', pt);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#collect-mode button');
    if (!b) return;
    colMode = b.getAttribute('data-m'); collections(trendModel);
  });

  // ---- Units sold: appliances in units, so growth is not just prices going up
  var UG = [['gas', 'Gas fireplaces, inserts & stoves', '#C4693E'], ['electric', 'Electric', '#5F86AA'], ['wood', 'Wood', '#7A5230'], ['bbq', 'BBQs & outdoor', '#2E3E47']];
  var unitMode = 'units', unitBasis = 'sold', skuState = { q: '', g: 'units', sort: 'units', all: false };
  function dol(v) { return v == null ? '–' : (v < 0 ? '−$' : '$') + num(Math.abs(v)); }
  function chgP(a, b) { if (a == null || !b) return '–'; return pctTxt(a, b); }
  function units(m) {
    var UU = m.units, sec = $('s-units');
    if (!UU || !UU.sold) { sec.style.display = 'none'; return; }
    sec.style.display = '';
    if (unitBasis === 'inv' && !UU.inv) unitBasis = 'sold';
    var U = UU[unitBasis];
    $('units-basis').innerHTML = '<button data-b="sold" aria-pressed="' + (unitBasis === 'sold') + '" title="Orders Approved, In Progress or Completed, dated by Approved On (or the order date when Striven has none)">Sold</button>' +
      '<button data-b="inv" aria-pressed="' + (unitBasis === 'inv') + '"' + (UU.inv ? '' : ' disabled title="Needs the order’s invoice date in the sales order lines report"') + '>Invoiced</button>';
    $('units-bnote').textContent = UU.inv ? '' : 'Invoiced is off: the sales order lines report has the Invoiced Total but not the invoice date. Add “Sales Order: Last Invoiced Date” to it to count units by the month they were invoiced.';
    var Y = U.ytd, L = U.lyYtd, M = SNAP.months, last = U.months[U.months.length - 1], mo = M[M.length - 1];
    var say = (unitBasis === 'inv' ? 'Invoiced, ' : 'Sold, ') + U.year + ' so far: ' + num(Y.units) + ' units' + (L ? ', against ' + num(L.units) + ' for the same days last year (' + chgP(Y.units, L.units) + ')' : '') + '. ';
    if (L && U.split) {
      var d = Y.uRev - L.uRev;
      say += 'Appliance sales ' + (d >= 0 ? 'rose ' : 'fell ') + chgP(Y.uRev, L.uRev).replace(/^[+−]/, '') + ' (' + (d >= 0 ? '+' : '−') + usd(Math.abs(d)) + '): ' +
        (U.split.volume >= 0 ? '+' : '−') + usd(Math.abs(U.split.volume)) + ' from ' + (U.split.volume >= 0 ? 'more' : 'fewer') + ' units and ' +
        (U.split.price >= 0 ? '+' : '−') + usd(Math.abs(U.split.price)) + ' from price and mix. ';
      say += 'Average price per unit ' + dol(Y.asp) + ' (' + chgP(Y.asp, L.asp) + '), cost per unit ' + dol(Y.ucost) + ' (' + chgP(Y.ucost, L.ucost) + '). ';
      if (Y.gm != null && L.gm != null) say += 'Product margin ' + Y.gm.toFixed(1) + '%, against ' + L.gm.toFixed(1) + '%.';
    }
    $('units-say').textContent = say;
    $('units-how').textContent = 'From Striven’s sales order lines report (copied to the Hub tab BWR_ITEM_SALES each night). Sold = sales orders that are Approved, In Progress or Completed, dated by Approved On, or by the order date when Striven has no Approved On (an order approved today counts today, before it is delivered or invoiced). Service Work Orders are not in this report, so units are showroom sales only. ' +
      'Invoiced = only orders that are Fully Invoiced, dated by their last invoice' + (UU.inv ? '' : ' (not available yet: the report needs the order’s Last Invoiced Date and Invoiced Total)') + '. ' +
      'Units = gas, wood and electric fireplaces, inserts and stoves, and BBQs (outdoor fire pits, patio tables and BBQ cabinets are in their categories). Accessories, venting, parts, install, delivery and discounts count in dollars only. ' +
      'Prices are before tax and before order discounts. Product margin = (appliance and accessory sales − discounts − their cost) ÷ (those sales − discounts); install and labour lines are left out because Striven records no cost for them. Costs are today’s item costs: Striven keeps one cost per item and shows it on past orders too, so last year’s cost and margin are worked out at today’s cost (the cost change only shows the mix of models sold). Price and mix = the change in average price per unit, which includes selling more expensive models. ' +
      'Stores go by the Sales Rep’s store. Service Work Orders and online orders are not in this report. Data from ' + esc(U.from) + '.';
    var MODES = [['units', 'Units'], ['asp', 'Price per unit'], ['gm', 'Product margin']];
    $('units-mode').innerHTML = MODES.map(function (x) { return '<button data-m="' + x[0] + '" aria-pressed="' + (unitMode === x[0]) + '">' + x[1] + '</button>'; }).join('');
    var used = UG.filter(function (g) { return U.months.some(function (x) { return x.cur && x.cur.g[g[0]]; }); });
    $('units-key').innerHTML = (unitMode === 'units' ? used.map(function (g) { return '<span><i style="background:' + g[2] + '"></i>' + g[1] + '</span>'; }).join('')
      : unitMode === 'asp' ? '<span><i style="background:var(--steel)"></i>Average price per unit</span><span><i style="background:#C9D3D2"></i>Average cost per unit</span>'
      : '<span><i style="background:var(--steel)"></i>Product margin, after discounts</span>') + '<span><i style="background:var(--brass);opacity:.5"></i>Same month last year</span>';

    var box = $('units'), W = Math.max(300, Math.min(1700, box.clientWidth - (window.innerWidth < 860 ? 28 : 56))) || 760, narrow = W < 560;
    var val = function (x) { return !x ? null : unitMode === 'units' ? x.units : unitMode === 'asp' ? x.asp : x.gm; };
    var fv = function (v) { return v == null ? '–' : unitMode === 'units' ? num(v) : unitMode === 'asp' ? (narrow ? usd(v) : dol(v)) : v.toFixed(1) + '%'; };
    var vals = U.months.map(function (x) { return val(x.cur); }), lyv = U.months.map(function (x) { return val(x.ly); });
    var n = vals.length, Lx = n - 1, H = narrow ? 244 : 286, ml = 8, mr = 8, mt = 26, mb = 48, pw = W - ml - mr, ph = H - mt - mb;
    var top = Math.max.apply(null, vals.concat(lyv).filter(function (x) { return x != null; }).concat([1])) * 1.14;
    // Each month: a slim last-year bar, then this year's bar; every number sits on its own bar
    var slot = pw / n, bw = Math.min(44, slot * .46), lw = Math.max(5, Math.round(bw * .5)), gp = 3;
    var X = function (i) { return ml + slot * (i + .5) + (lw + gp) / 2; }, XL = function (i) { return X(i) - bw / 2 - gp - lw; };
    var Yp = function (v) { return mt + ph - ph * Math.max(0, v) / top; };
    var out = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="Units sold, month by month">';
    out += '<line x1="' + ml + '" x2="' + (ml + pw) + '" y1="' + Yp(0) + '" y2="' + Yp(0) + '" stroke="#C2CBCA"/>';
    U.months.forEach(function (x, i) {
      var c = x.cur, v = vals[i], lastC = i === Lx;
      if (v != null) {
        if (unitMode === 'units') {
          var base = 0;
          used.forEach(function (g) {
            var q = c.g[g[0]] || 0; if (q <= 0) return;
            out += '<rect x="' + (X(i) - bw / 2) + '" y="' + Yp(base + q) + '" width="' + bw + '" height="' + Math.max(1, Yp(base) - Yp(base + q)) + '" fill="' + g[2] + '"' + (lastC ? '' : ' opacity=".78"') + '/>';
            base += q;
          });
        } else {
          out += '<rect x="' + (X(i) - bw / 2) + '" y="' + Yp(v) + '" width="' + bw + '" height="' + Math.max(1.5, Yp(0) - Yp(v)) + '" rx="3" fill="' + (lastC ? 'var(--bar)' : 'var(--steel)') + '"/>';
          if (unitMode === 'asp' && c.ucost) out += '<rect x="' + (X(i) - bw / 2 + bw * .18) + '" y="' + Yp(c.ucost) + '" width="' + bw * .64 + '" height="' + Math.max(1, Yp(0) - Yp(c.ucost)) + '" fill="#C9D3D2" opacity=".9"/>';
        }
        var ty = Yp(v) - 6;
        if (lastC || !narrow || (Lx - i) % 2 === 0) out += '<text x="' + X(i) + '" y="' + ty + '" text-anchor="middle" font-size="' + (lastC ? 13 : narrow ? 10 : 11) + '" font-weight="' + (lastC ? 680 : 560) + '" fill="var(--ink' + (lastC ? '' : '-2') + ')">' + fv(v) + '</text>';
      }
      if (lyv[i] != null) out += '<rect x="' + XL(i) + '" y="' + Yp(lyv[i]) + '" width="' + lw + '" height="' + Math.max(1.5, Yp(0) - Yp(lyv[i])) + '" rx="2" fill="var(--brass)" opacity=".5"/>';
      var cx = ml + slot * (i + .5);
      if (!narrow || (Lx - i) % 2 === 0) {
        out += '<text x="' + cx + '" y="' + (H - mb + 17) + '" text-anchor="middle" font-size="11.5" fill="' + (lastC ? 'var(--ink)' : 'var(--ink-3)') + '"' + (lastC ? ' font-weight="650"' : '') + '>' + esc(M[i].short) + '</text>';
        if (v != null && lyv[i] != null) {
          var d = unitMode === 'gm' ? v - lyv[i] : lyv[i] ? 100 * (v - lyv[i]) / Math.abs(lyv[i]) : null;
          if (d != null) out += '<text x="' + cx + '" y="' + (H - mb + 32) + '" text-anchor="middle" font-size="11" font-weight="600" fill="' + (d > 0.05 ? 'var(--good)' : d < -0.05 ? 'var(--bad)' : 'var(--ink-3)') + '">' +
            (d > 0.05 ? '+' : d < -0.05 ? '−' : '') + (unitMode === 'gm' ? Math.abs(d).toFixed(1) + ' pts' : Math.round(Math.abs(d)) + '%') + '</text>';
        }
      }
      var tip = M[i].label + ': ' + fv(v) + (lyv[i] != null ? ', last year ' + fv(lyv[i]) + (unitMode === 'gm' ? '' : ' (' + chgP(v, lyv[i]) + ')') : '');
      if (c && unitMode === 'units') tip += ' — ' + used.map(function (g) { return g[1] + ' ' + num(c.g[g[0]] || 0); }).join(', ');
      if (c && unitMode === 'asp') tip += '; cost per unit ' + dol(c.ucost);
      out += '<rect x="' + (X(i) - slot / 2) + '" y="' + mt + '" width="' + slot + '" height="' + ph + '" fill="transparent" data-tip="' + esc(tip) + '"/>';
    });
    box.innerHTML = out + '</svg>' + '<p class="sub uchg">Under each month: the change on the same month last year' + (mo.partial ? ' (' + esc(mo.short) + ' is to date, against the same days last year)' : '') + '.</p>';

    var tile = function (l, a, b, f, note) {
      var dd = b == null || a == null ? null : a - b;
      return '<div class="qt"><span class="l">' + l + '</span><b>' + f(a) + '</b>' + (dd == null ? '' : '<span class="c ' + (dd > 0 ? 'up' : dd < 0 ? 'down' : '') + '">' + arrow(dd) +
        (f === pctF ? Math.abs(dd).toFixed(1) + ' pts' : chgP(a, b).replace(/^[+−]/, '')) + '</span><span class="w">last year ' + f(b) + '</span>') + (note ? '<span class="w">' + note + '</span>' : '') + '</div>';
    };
    var pctF = function (v) { return v == null ? '–' : v.toFixed(1) + '%'; }, numF = function (v) { return v == null ? '–' : num(v); }, usdF = dol;
    var tiles = '<div class="qtiles">' + tile('Units, ' + esc(U.year) + ' so far', Y.units, L && L.units, numF) + tile('Average price per unit', Y.asp, L && L.asp, usdF) +
      tile('Cost per unit, at today’s cost', Y.ucost, L && L.ucost, usdF) + tile('Product margin, at today’s cost', Y.gm, L && L.gm, pctF) + '</div>';
    var invRow = (m.monthly || []).filter(function (r) { return r.key === 'invoiced'; })[0];
    // Month by month: column groups (this year, last year, change), last year shown only where the history has it
    var lyN = invRow ? invRow.ly.filter(function (v) { return v != null; }).length : 0, invLy = invRow && lyN * 2 >= invRow.ly.length;
    var G = [
      { h: 'Units', f: function (x) { return x && x.units; }, fmt: num, ly: true },
      { h: 'Sales, before tax', t: 'Lines of the orders sold that month, before tax', f: function (x) { return x && x.rev; }, fmt: usd, ly: true },
      invRow && { h: 'Fully Invoiced SO Total', t: 'Striven Fully Invoiced SO Total of that month, with tax, all orders of this view', inv: true, fmt: usd, ly: invLy },
      { h: 'Price per unit', f: function (x) { return x && x.asp; }, fmt: usdF, ly: true, s: true },
      { h: 'Product margin', f: function (x) { return x && x.gm; }, fmt: pctF, ly: true, pts: true },
      { h: 'Discounts', f: function (x) { return x && -x.disc; }, fmt: usd, ly: false, s: true, cls: ' hide-m' }
    ].filter(Boolean);
    G.forEach(function (g, gi) { g.tint = gi % 2 ? ' gt' : ''; });
    var hs = function (g) { return (g.s ? ' hide-s' : '') + (g.cls || '') + g.tint; };
    var head1 = '<tr class="gh"><th rowspan="2" class="mo">Month</th>' + G.map(function (g) {
      return '<th class="gs' + hs(g) + '" colspan="' + (g.ly ? 2 : 1) + '"' + (g.t ? ' title="' + esc(g.t) + '"' : '') + '><span>' + g.h + '</span></th>';
    }).join('') + '</tr>';
    var head2 = '<tr class="gh2">' + G.map(function (g) {
      return '<th class="r gs' + hs(g) + '">' + (g.ly ? 'This year<small>last year</small>' : g.inv ? 'This year' : '') + '</th>' + (g.ly ? '<th class="r ge' + hs(g) + '">Change</th>' : '');
    }).join('') + '</tr>';
    var cell = function (g, i, c, l) {
      var a = g.inv ? invRow.series[i] : g.f(c), b = g.inv ? invRow.ly[i] : g.f(l);
      var ch = a == null || b == null ? '–' : g.pts ? '<span class="' + (a - b > 0.05 ? 'cu' : a - b < -0.05 ? 'cd' : '') + '">' + (a - b > 0.05 ? '+' : a - b < -0.05 ? '−' : '') + Math.abs(a - b).toFixed(1) + ' pts</span>' : chgC(a, b);
      return '<td class="r gs v' + hs(g) + '"><b>' + (a == null ? '–' : g.fmt(a)) + '</b>' + (g.ly ? '<small>' + (b == null ? '–' : g.fmt(b)) + '</small>' : '') + '</td>' +
        (g.ly ? '<td class="r ge' + hs(g) + '">' + ch + '</td>' : '');
    };
    var cols = '<colgroup><col class="cm">' + G.map(function (g) {
      return '<col class="c' + hs(g) + '">' + (g.ly ? '<col class="c' + hs(g) + '">' : '');
    }).join('') + '</colgroup>';
    var moT = '<div class="tw mtable mgrid"><table>' + cols + '<thead>' + head1 + head2 + '</thead><tbody>' +
      U.months.slice().reverse().map(function (x, k) {
        var i = U.months.length - 1 - k;
        return '<tr' + (k === 0 ? ' class="now"' : '') + '><td class="mo">' + esc(window.innerWidth < 560 ? M[i].short : M[i].label) + '</td>' + G.map(function (g) { return cell(g, i, x.cur, x.ly); }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>' +
      (invRow && !invLy ? '<p class="sub">Last year’s Fully Invoiced SO Total is not shown: the Hub has invoice dates for ' + (lyN ? 'only ' + lyN + ' of the months a year back' : 'none of the months a year back') + '. It fills in as the history loads.</p>' : '');
    if (DT['units-sku'] === undefined) DT['units-sku'] = true; // the SKU table is the main view: open unless closed by hand
    $('units-more').innerHTML = tiles + fold('units-sku', 'By SKU (Item Number), ' + U.year + ' so far against last year', '<div id="sku-box"></div>') + fold('units-months', 'Month by month, with last year', moT);
    skuTable(U);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#units-mode button, #units-basis button');
    if (b && !b.disabled) {
      if (b.hasAttribute('data-m')) unitMode = b.getAttribute('data-m'); else unitBasis = b.getAttribute('data-b');
      units(trendModel); return;
    }
    if (e.target.id === 'sku-more') { skuState.all = true; skuTable(trendModel.units[unitBasis]); }
    if (e.target.id === 'svci-more') { svcState.all = true; svcTable(trendModel.svcItems); }
  });
  // Service: what it sells on its Service Work Orders, top 25 by units (or all), this year so far against last year
  var svcState = { q: '', kind: 'parts', cat: '', sort: 'units', all: false };
  function svcItems(m) {
    var S = m.svcItems, sec = $('s-svcitems');
    if (!S) { sec.style.display = 'none'; return; }
    sec.style.display = '';
    $('svci-how').textContent = 'From Striven’s sales order lines report (Hub tab BWR_ITEM_SALES), for Service Work Orders that are In Progress or Completed. ' +
      'Each line is dated by the work order’s date in that report. Parts and accessories = items in a Hearth or BBQ category (venting, accessories, BBQ parts...); labour and charges = the rest (install, removal, delivery, gas line, non-inventory items). ' +
      'Units are the quantities on the lines; sales are before tax; orders = how many work order lines carried the item. ' +
      'Margin uses today’s item cost (Striven keeps one cost per item). This year so far is compared with the same days last year.';
    if (S.missing) {
      $('svci-say').textContent = 'Service Work Orders are not in the sales order lines report yet, so there is nothing to list.';
      $('svci-tiles').innerHTML = '<p class="sub">To fill this in: in Striven, open the sales order lines report, add the SO Type “Service Work Order” to its filter (with the statuses In Progress and Completed), save, then run bwrSyncItems() once.</p>';
      $('svci-box').innerHTML = ''; return;
    }
    var Y = S.ytd, L = S.ly, pctF = function (v) { return v == null ? '–' : v.toFixed(1) + '%'; };
    var gm = function (o) { return o && o.sales > 0 ? 100 * (o.sales - o.cost) / o.sales : null; };
    var top = S.skus[0], info = top && (SNAP.items || {})[top[0]];
    var I0 = SNAP.items || {}, topP = S.skus.filter(function (x) { return (I0[x[0]] || [])[2] !== 'services'; })[0], infoP = topP && I0[topP[0]];
    $('svci-say').textContent = 'Service sold ' + num(Y.units) + ' parts and accessories (' + num(S.items) + ' different items) in ' + S.year + ' so far, for ' + usd(Y.sales) +
      (L ? ', against ' + num(L.units) + ' and ' + usd(L.sales) + ' on the same days last year' : '') + '. Labour and charges added ' + usd(S.labour.sales) +
      (S.lyLabour ? ' (' + usd(S.lyLabour.sales) + ')' : '') + '.' + (topP ? ' Most sold: ' + (infoP ? infoP[0] : topP[0]) + ', ' + num(topP[1]) + ' units.' : '');
    var tile = function (l, a, b, f, pts) {
      var dd = b == null || a == null ? null : a - b;
      return '<div class="qt"><span class="l">' + l + '</span><b>' + f(a) + '</b>' + (dd == null ? '' : '<span class="c ' + (dd > 0 ? 'up' : dd < 0 ? 'down' : '') + '">' + arrow(dd) +
        (pts ? Math.abs(dd).toFixed(1) + ' pts' : chgP(a, b).replace(/^[+−]/, '')) + '</span><span class="w">last year ' + f(b) + '</span>') + '</div>';
    };
    $('svci-tiles').innerHTML = '<div class="qtiles">' + tile('Parts sold, ' + esc(S.year) + ' so far (units)', Y.units, L && L.units, num) + tile('Parts sales, before tax', Y.sales, L && L.sales, usd) +
      tile('Parts margin, at today’s cost', gm(Y), gm(L), pctF, true) + tile('Labour and charges', S.labour.sales, S.lyLabour && S.lyLabour.sales, usd) + '</div>';
    svcTable(S);
  }
  function svcTable(S) {
    var box = $('svci-box');
    if (!box || !S || !S.skus) return;
    var I = SNAP.items || {}, q = svcState.q.toLowerCase(), cats = {};
    var rows = S.skus.map(function (x) {
      var info = I[x[0]] || ['', '', ''];
      return { sku: x[0], name: info[0], cat: info[1] || 'No category', part: info[2] !== 'services', u: x[1], lu: x[2], s: x[3], ls: x[4], c: x[5], o: x[7], lo: x[8] };
    });
    rows = rows.filter(function (r) { return (svcState.kind === 'all' || r.part === (svcState.kind === 'parts')) && (!svcState.cat || r.cat === svcState.cat) && (!q || (r.sku + ' ' + r.name + ' ' + r.cat).toLowerCase().indexOf(q) >= 0); });
    var by = { units: function (a, b) { return b.u - a.u || b.s - a.s; }, sales: function (a, b) { return b.s - a.s; },
      up: function (a, b) { return (b.u - b.lu) - (a.u - a.lu); }, down: function (a, b) { return (a.u - a.lu) - (b.u - b.lu); } }[svcState.sort];
    rows.sort(by);
    var shown = svcState.all ? rows : rows.slice(0, 25);
    S.skus.forEach(function (x) { var info = I[x[0]] || ['', '', '']; if (svcState.kind === 'all' || (info[2] !== 'services') === (svcState.kind === 'parts')) cats[info[1] || 'No category'] = 1; });
    var opt = function (v, t, cur) { return '<option value="' + esc(v) + '"' + (v === cur ? ' selected' : '') + '>' + esc(t) + '</option>'; };
    box.innerHTML = '<div class="skuc"><input id="svci-q" type="search" placeholder="Search item number or name" value="' + esc(svcState.q) + '">' +
      '<select id="svci-k">' + [['parts', 'Parts and accessories'], ['labour', 'Labour and charges'], ['all', 'Everything']].map(function (o) { return opt(o[0], o[1], svcState.kind); }).join('') + '</select>' +
      '<select id="svci-c">' + opt('', 'All categories', svcState.cat) + Object.keys(cats).sort().map(function (c) { return opt(c, c, svcState.cat); }).join('') + '</select>' +
      '<select id="svci-s">' + [['units', 'Most units'], ['sales', 'Most sales'], ['up', 'Biggest rise in units'], ['down', 'Biggest fall in units']].map(function (o) { return opt(o[0], o[1], svcState.sort); }).join('') + '</select></div>' +
      '<p class="sub skut">' + (svcState.all || rows.length <= 25 ? 'All ' + num(rows.length) + ' items' : 'Top 25 of ' + num(rows.length) + ' items') + ' sold in ' + esc(S.year) + ' so far or on the same days last year</p>' +
      '<div class="tw mtable"><table><thead><tr><th class="r hide-s">#</th><th class="hide-s">Item number</th><th>Item</th><th class="r">Units</th><th class="r">Last year</th><th class="r">Change</th>' +
      '<th class="r">Sales</th><th class="r hide-s">Last year</th><th class="r hide-s">Change</th><th class="r hide-s">Price per unit</th><th class="r hide-s">Orders</th></tr></thead><tbody>' +
      shown.map(function (r, i) {
        return '<tr><td class="r sub hide-s">' + (i + 1) + '</td><td class="sku hide-s">' + esc(r.sku) + '</td><td class="inm" title="' + esc(r.name) + '"><span class="nm2">' + esc(r.name) + '</span><span class="sub">' + esc(r.cat) + '</span><span class="sub only-s">' + esc(r.sku) + '</span></td>' +
          '<td class="r"><b>' + num(r.u) + '</b></td><td class="r">' + num(r.lu) + '</td><td class="r">' + chgC(r.u, r.lu) + '</td>' +
          '<td class="r">' + dol(r.s) + '</td><td class="r hide-s">' + dol(r.ls) + '</td><td class="r hide-s">' + chgC(r.s, r.ls) + '</td>' +
          '<td class="r hide-s">' + (r.u ? dol(Math.round(r.s / r.u)) : '–') + '</td><td class="r hide-s">' + num(r.o) + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      (rows.length > shown.length ? '<button class="more" id="svci-more">Show all ' + num(rows.length) + '</button>' : '');
    var re = function () { svcState.all = false; svcTable(S); };
    $('svci-q').addEventListener('input', function () { svcState.q = this.value; var pos = this.selectionStart; re(); var el = $('svci-q'); el.focus(); el.setSelectionRange(pos, pos); });
    $('svci-c').addEventListener('change', function () { svcState.cat = this.value; re(); });
    $('svci-k').addEventListener('change', function () { svcState.kind = this.value; svcState.cat = ''; re(); });
    $('svci-s').addEventListener('change', function () { svcState.sort = this.value; re(); });
  }
  // ---- Customer lookup: the server finds customers and sends one profile at a time (built nightly, kept in the cache)
  function srv(fn, arg, ok) {
    if (window.google && google.script && google.script.run) {
      google.script.run.withSuccessHandler(function (r) { ok(r || {}); }).withFailureHandler(function (e) { ok({ error: String(e && e.message || e) }); })[fn](arg);
    } else if (window.BWR_MOCK) setTimeout(function () { ok(BWR_MOCK[fn](arg) || {}); }, 30);
    else ok({ error: 'Customer lookup works on the published page.' });
  }
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function dS(d) { return d ? MON[Number(d.slice(5, 7)) - 1] + ' ' + Number(d.slice(8, 10)) + ', ' + d.slice(0, 4) : '–'; }
  var custT = null, custSeq = 0;
  $('cust-q').addEventListener('input', function () { var q = this.value; clearTimeout(custT); custT = setTimeout(function () { findCust(q); }, 250); });
  $('cust-q').addEventListener('keydown', function (e) { if (e.key === 'Enter') { var b = document.querySelector('#cust-list .cpick'); if (b) b.click(); } });
  function findCust(q) {
    var box = $('cust-list'), seq = ++custSeq;
    if (q.trim().length < 2) { box.innerHTML = ''; return; }
    box.innerHTML = '<p class="sub">Searching…</p>';
    srv('bwrFindCustomers', q, function (r) {
      if (seq !== custSeq) return;
      if (r.error) { box.innerHTML = '<p class="sub">' + esc(r.error) + '</p>'; return; }
      box.innerHTML = r.list.length ? r.list.map(function (c) {
        return '<button class="cpick" data-k="' + esc(c[0]) + '"><b>' + esc(c[1]) + '</b><span>' + num(c[2]) + ' order' + (c[2] === 1 ? '' : 's') + ' · last ' + dS(c[3]) + ' · ' + usd(c[4]) + '</span></button>';
      }).join('') : '<p class="sub">No customer matches “' + esc(q) + '”.</p>';
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.cpick');
    if (!b) return;
    $('cust-list').innerHTML = '';
    $('cust-prof').innerHTML = '<p class="sub">Loading…</p>';
    srv('bwrCustomerProfile', b.getAttribute('data-k'), function (r) {
      if (r.error) { $('cust-prof').innerHTML = '<p class="sub">' + esc(r.error) + '</p>'; return; }
      custProfile(r.p, r.links || SNAP.links || {});
    });
  });
  function custProfile(p, links) {
    var link = function (pat, id, t) { return pat && id ? '<a href="' + esc(pat.replace('{id}', encodeURIComponent(id))) + '" target="_blank" rel="noopener">' + t + '</a>' : t; };
    var U = p.usd, N = p.n, T = p.timing;
    var tile = function (l, v, w) { return '<div class="qt"><span class="l">' + l + '</span><b>' + v + '</b>' + (w ? '<span class="w">' + w + '</span>' : '') + '</div>'; };
    var dd = function (v) { return v == null ? '–' : v + ' day' + (v === 1 ? '' : 's'); };
    var h = '<div class="cprof"><div class="chead"><h3>' + link(links.customer, p.id, esc(p.name)) + '</h3><p class="sub">Customer since ' + dS(p.since) + ' · last activity ' + dS(p.last) +
      (p.stores.length ? ' · ' + p.stores.slice(0, 3).map(function (x) { return esc(x[0]); }).join(', ') : '') +
      (p.reps.length ? ' · Sales Rep ' + p.reps.slice(0, 2).map(function (x) { return esc(x[0]); }).join(', ') : '') + '</p>' +
      (p.flags.length ? '<div class="cflags">' + p.flags.map(function (f) { return '<span class="cf ' + f[0] + '">' + esc(f[1]) + '</span>'; }).join('') + '</div>' : '') + '</div>' +
      '<div class="qtiles">' + tile('Sales, approved', usd(U.sales), num(N.won) + ' approved order' + (N.won === 1 ? '' : 's') + (N.jobs ? ' · ' + num(p.jobsWon) + ' of ' + num(N.jobs) + ' jobs won (' + p.closeRate + '%)' : '')) +
      tile('Service', usd(U.svc), num(N.svc) + ' service order' + (N.svc === 1 ? '' : 's') + (p.lastClean ? ' · last clean ' + dS(p.lastClean) : '')) +
      tile('Fully Invoiced', usd(U.invoiced), U.notInv ? usd(U.notInv) + ' approved, not yet invoiced' : 'nothing waiting') +
      tile('Open quotes', usd(U.openQ), num(N.openQ) + ' open' + (U.balance > 1 ? ' · ' + usd(U.balance) + ' owing' : '')) + '</div>' +
      '<p class="sub ctime">On average: quote to Approved ' + dd(T.toApproved) + ' · Approved to install/delivery/service ' + dd(T.toWork) + ' · to Fully Invoiced ' + dd(T.toInvoiced) + '</p>';
    var orders = '<div class="tw mtable"><table><thead><tr><th>SO</th><th class="hide-s">SO Type</th><th>Status</th><th class="r">Created</th><th class="r hide-s">Approved</th><th class="r hide-s">Work done</th><th class="r hide-s">Fully Invoiced</th><th class="r">SO Total</th><th class="hide-s">Store · Sales Rep</th></tr></thead><tbody>' +
      p.orders.map(function (o) {
        return '<tr><td>' + link(links.order, o[1], esc(o[0])) + '</td><td class="hide-s">' + esc(o[2]) + '</td><td>' + esc(o[3]) + (o[12] ? ' <span class="cf quote">open</span>' : '') + '</td><td class="r">' + dS(o[4]) +
          '</td><td class="r hide-s">' + dS(o[5]) + '</td><td class="r hide-s">' + dS(o[6]) + '</td><td class="r hide-s">' + dS(o[7]) + '</td><td class="r">' + dol(o[8]) + '</td><td class="hide-s">' + esc(o[9]) + (o[10] ? ' · ' + esc(o[10]) : '') + '</td></tr>';
      }).join('') + '</tbody></table></div>' + (N.orders > p.orders.length ? '<p class="sub">The ' + p.orders.length + ' newest of ' + num(N.orders) + ' orders.</p>' : '');
    var GL = { gas: 'Gas', electric: 'Electric', wood: 'Wood', bbq: 'BBQ', accessories: 'Parts & accessories', services: 'Service & labour' };
    var items = function (list) {
      return '<div class="tw mtable"><table><thead><tr><th>Item number</th><th>Item</th><th class="hide-s">Kind</th><th class="r">Qty</th><th class="r">Sales</th></tr></thead><tbody>' + list.map(function (x) {
        return '<tr><td class="sku">' + esc(x[0]) + '</td><td class="inm">' + esc(x[1]) + '</td><td class="hide-s sub">' + esc(GL[x[4]] || '') + '</td><td class="r">' + num(x[2]) + '</td><td class="r">' + dol(x[3]) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    };
    var tasks = '<div class="tw mtable"><table><thead><tr><th>Task</th><th>Status</th><th class="r">Start</th><th class="r hide-s">Done</th><th class="hide-s">SO</th><th class="hide-s">Assigned to</th></tr></thead><tbody>' +
      p.tasks.map(function (t) { return '<tr><td>' + esc(t[0]) + '</td><td>' + esc(t[1]) + '</td><td class="r">' + dS(t[2]) + '</td><td class="r hide-s">' + dS(t[3]) + '</td><td class="hide-s">' + esc(t[4]) + '</td><td class="hide-s">' + esc(t[5]) + '</td></tr>'; }).join('') + '</tbody></table></div>';
    h += fold('cust-orders', 'Orders and quotes (' + num(N.orders) + ')', orders) +
      (p.bought.length ? fold('cust-bought', 'What they bought (' + p.bought.length + ' items)', items(p.bought)) : '') +
      (p.quoted.length ? fold('cust-quoted', 'Quoted, not bought yet (' + p.quoted.length + ' items)', items(p.quoted)) : '') +
      (p.tasks.length ? fold('cust-tasks', 'Tasks (' + p.tasks.length + ')', tasks) : '') + '</div>';
    $('cust-prof').innerHTML = h;
  }
  // A % change, coloured: green up, red down
  function chgC(a, b) {
    if (a == null || b == null) return '–';
    if (!b) return a ? '<span class="cu">new</span>' : '–';
    var p = Math.round(100 * (a - b) / Math.abs(b));
    return '<span class="' + (p > 0 ? 'cu' : p < 0 ? 'cd' : '') + '">' + (p > 0 ? '+' : p < 0 ? '−' : '') + Math.abs(p) + '%</span>';
  }
  // Every SKU: units, price per unit and cost per unit this year against last year, with search, filter and sort
  var SKU_G = [['units', 'All appliances'], ['gas', 'Gas'], ['electric', 'Electric'], ['wood', 'Wood'], ['bbq', 'BBQs & outdoor'], ['accessories', 'Accessories, venting & parts'], ['all', 'Everything']];
  var SKU_S = [['units', 'Most units'], ['up', 'Biggest rise in units'], ['down', 'Biggest fall in units'], ['price', 'Biggest price rise'], ['margin', 'Lowest margin']];
  function skuTable(U) {
    var box = $('sku-box');
    if (!box || !U) return;
    var I = SNAP.items || {}, q = skuState.q.toLowerCase(), g = skuState.g;
    var rows = U.skus.map(function (x) {
      var info = I[x[0]] || ['', '', ''];
      return { sku: x[0], name: info[0], cat: info[1], grp: info[2], u: x[1], lu: x[2], asp: x[1] ? x[3] / x[1] : null, lasp: x[2] ? x[4] / x[2] : null,
        uc: x[1] ? x[5] / x[1] : null, luc: x[2] ? x[6] / x[2] : null, gm: x[3] > 0 ? 100 * (x[3] - x[5]) / x[3] : null, lgm: x[4] > 0 ? 100 * (x[4] - x[6]) / x[4] : null };
    }).filter(function (r) {
      if (g === 'units' ? r.grp === 'accessories' : g !== 'all' && r.grp !== g) return false;
      return !q || (r.sku + ' ' + r.name + ' ' + r.cat).toLowerCase().indexOf(q) >= 0;
    });
    var pc = function (a, b) { return a == null || !b ? null : (a - b) / Math.abs(b); };
    var by = { units: function (a, b) { return b.u - a.u || b.lu - a.lu; }, up: function (a, b) { return (b.u - b.lu) - (a.u - a.lu); }, down: function (a, b) { return (a.u - a.lu) - (b.u - b.lu); },
      price: function (a, b) { return (pc(b.asp, b.lasp) || -9) - (pc(a.asp, a.lasp) || -9); }, margin: function (a, b) { return (a.gm == null ? 999 : a.gm) - (b.gm == null ? 999 : b.gm); } }[skuState.sort];
    rows.sort(by);
    var tu = 0, tl = 0; rows.forEach(function (r) { tu += r.u; tl += r.lu; });
    var shown = skuState.all ? rows : rows.slice(0, 30);
    var sel = function (id, opts, v) { return '<select id="' + id + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === v ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; };
    var pctF = function (v) { return v == null ? '–' : v.toFixed(1) + '%'; };
    box.innerHTML = '<div class="skuc"><input id="sku-q" type="search" placeholder="Search SKU or name" value="' + esc(skuState.q) + '">' + sel('sku-g', SKU_G, g) + sel('sku-s', SKU_S, skuState.sort) + '</div>' +
      '<p class="sub skut">' + num(rows.length) + ' SKUs · ' + num(tu) + ' units against ' + num(tl) + ' last year (' + chgC(tu, tl) + ')</p>' +
      '<div class="tw mtable"><table><thead><tr><th>SKU</th><th>Item</th><th class="r">Units</th><th class="r">Last year</th><th class="r">Change</th><th class="r">Price per unit</th><th class="r hide-s">Last year</th><th class="r">Change</th>' +
      '<th class="r hide-s" title="Striven keeps one cost per item: today’s cost">Cost per unit</th><th class="r hide-s">Margin</th></tr></thead><tbody>' +
      shown.map(function (r) {
        return '<tr><td class="sku">' + esc(r.sku) + '</td><td class="inm" title="' + esc(r.name) + '"><span class="nm2">' + esc(r.name) + '</span><span class="sub">' + esc(r.cat) + '</span></td>' +
          '<td class="r"><b>' + num(r.u) + '</b></td><td class="r">' + num(r.lu) + '</td><td class="r">' + chgC(r.u, r.lu) + '</td>' +
          '<td class="r">' + dol(r.asp == null ? null : Math.round(r.asp)) + '</td><td class="r hide-s">' + dol(r.lasp == null ? null : Math.round(r.lasp)) + '</td><td class="r">' + chgC(r.asp, r.lasp) + '</td>' +
          '<td class="r hide-s">' + dol(r.uc == null ? (r.luc == null ? null : Math.round(r.luc)) : Math.round(r.uc)) + '</td><td class="r hide-s">' + pctF(r.gm) + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      (rows.length > shown.length ? '<button class="more" id="sku-more">Show all ' + num(rows.length) + '</button>' : '') +
      '<p class="sub">Units and prices are for ' + esc(U.year) + ' so far against the same days last year. Price per unit is before tax and order discounts. Cost is today’s item cost: Striven keeps one cost per item and shows it on every past order too, so a cost change against last year cannot be measured here; margin is this year’s price against today’s cost.</p>';
    var re = function () { skuState.all = false; skuTable(U); };
    $('sku-q').addEventListener('input', function () { skuState.q = this.value; var pos = this.selectionStart; re(); var el = $('sku-q'); el.focus(); el.setSelectionRange(pos, pos); });
    $('sku-g').addEventListener('change', function () { skuState.g = this.value; re(); });
    $('sku-s').addEventListener('change', function () { skuState.sort = this.value; re(); });
  }

  // ---- Customers quoted and their options
  var OPT_C = ['#B9C3C2', '#CDA453', '#A97E28', '#6E4F12'], OPT_L = ['1 option', '2 options', '3 options', '4 or more'];
  var QM_ST = { approved: 'Approved', open: 'Still open', closed: 'Closed' };
  function quoteMix(m) {
    var q = m.quoteMix, sec = $('s-quotes');
    if (!q || !q.now.quotes) { sec.style.display = 'none'; return; }
    sec.style.display = '';
    var N = q.now, B = q.before, jobs = q.dist.reduce(function (x, y) { return x + y; }, 0) || 1;
    var multiPct = Math.round(100 * (jobs - q.dist[0]) / jobs);
    $('quotes-say').textContent = num(N.customers) + ' customers were quoted these two weeks, for ' + num(N.jobs) + ' jobs and ' + num(N.quotes) + ' quotes' + (N.older ? ' (' + num(N.older) + ' of them added to jobs first quoted earlier)' : '') + '. ' +
      (q.multiN ? num(q.multiN) + (q.multiN === 1 ? ' job (' : ' jobs (') + multiPct + '%) got more than one option.' : 'Every job got a single quote.');
    var chg = function (a, b) { var d = a - b; return d ? '<span class="c ' + (d > 0 ? 'up' : 'down') + '">' + (d > 0 ? '▲ ' : '▼ ') + num(Math.abs(d)) + '</span>' : '<span class="c">same</span>'; };
    var tile = function (l, a, b) { return '<div class="qt"><span class="l">' + l + '</span><b>' + num(a) + '</b>' + chg(a, b) + '<span class="w">was ' + num(b) + '</span></div>'; };
    var tiles = '<div class="qtiles">' + tile('Customers', N.customers, B.customers) + tile('Jobs quoted', N.jobs, B.jobs) + tile('Quotes', N.quotes, B.quotes) +
      '<div class="qt"><span class="l">Quotes per job</span><b>' + (N.jobs ? (N.quotes / N.jobs).toFixed(2) : '–') + '</b><span class="w">was ' + (B.jobs ? (B.quotes / B.jobs).toFixed(2) : '–') + '</span></div></div>';
    var bar = '<div class="qbar" role="img" aria-label="' + esc(q.dist.map(function (n, i) { return OPT_L[i] + ': ' + n + ' jobs'; }).join(', ')) + '">' + q.dist.map(function (n, i) {
      var w = 100 * n / jobs;
      return n ? '<i style="width:' + w + '%;background:' + OPT_C[i] + '" data-tip="' + esc(OPT_L[i] + ': ' + num(n) + (n === 1 ? ' job' : ' jobs')) + '">' + (w >= 7 ? '<span' + (i ? '' : ' class="dk"') + '>' + num(n) + '</span>' : '') + '</i>' : '';
    }).join('') + '</div><div class="ag-key">' + OPT_L.map(function (l, i) { return '<span><i style="background:' + OPT_C[i] + '"></i>' + l + ' <b>' + num(q.dist[i]) + '</b></span>'; }).join('') + '</div>';
    var list = q.multi.length ? fold('quote-opts', 'Customers with more than one option (' + num(q.multiN) + ')',
      '<table class="cards qm"><thead><tr><th>Customer</th><th>Options (biggest first)</th><th class="r">Biggest</th><th class="days">Now</th></tr></thead><tbody>' +
      q.multi.map(function (j) {
        return '<tr><td class="c"><b>' + to('customer', j.cid, esc(j.cust), 'Open ' + j.cust + ' in Striven') + '</b></td><td class="why"><b class="qn">' + num(j.n) + ' options:</b> ' +
          j.so.map(function (o) { return to('order', o[0], (o[3] ? '<b>' : '') + 'SO ' + esc(o[1]) + (o[3] ? ' ✓</b>' : ''), 'Open sales order ' + o[1] + ' in Striven (' + usd(o[2]) + ')'); }).join(', ') +
          (j.n > j.so.length ? ' +' + (j.n - j.so.length) : '') + '</td><td class="r">' + usd(j.big) + '</td><td class="days"><span class="qs ' + j.status + '">' + QM_ST[j.status] + '</span></td></tr>';
      }).join('') + '</tbody></table>' + (q.multiN > q.multi.length ? '<p class="sub">Showing the ' + num(q.multi.length) + ' with the most options.</p>' : '') +
      '<p class="sub">✓ = the option the customer Approved.</p>') : '';
    $('quotes').innerHTML = tiles + '<h3 class="qh">Options per job</h3>' + bar + list;
  }

  // ---- What changed the Approved SO Total: Orders Approved × Average Approved SO = Approved SO Total, what drove it, the biggest orders
  function bridge(m) {
    var sec = $('s-bridge'), el = $('bridge');
    sec.style.display = m.kind === 'online' ? 'none' : '';
    if (!m.bridge) { $('bridge-say').textContent = m.bridgeNote; el.innerHTML = ''; return; }
    var b = m.bridge, J = b.jobs, Z = b.size, d = b.end - b.start;
    var pct = function (now, was) { return was ? Math.round(100 * (now - was) / was) : null; };
    var chg = function (now, was, f) {
      var x = now - was, p = pct(now, was);
      if (Math.abs(x) < (f === 'n' ? 1 : 50)) return '<span class="c">same</span>';
      return '<span class="c ' + (x > 0 ? 'up' : 'down') + '">' + (x > 0 ? '▲ ' : '▼ ') + (f === 'n' ? num(Math.abs(x)) : usd(Math.abs(x))) + (p != null ? ' (' + (x > 0 ? '+' : '−') + Math.abs(p) + '%)' : '') + '</span>';
    };
    var tile = function (label, now, was, f, main) {
      return '<div class="t' + (main ? ' main' : '') + '"><span class="l">' + label + '</span><b class="v">' + (f === 'n' ? num(now) : usd(now)) + '</b>' + chg(now, was, f) +
        '<span class="w">was ' + (f === 'n' ? num(was) : usd(was)) + '</span></div>';
    };
    var eq = '<div class="eq">' + tile('Orders Approved', J.now, J.before, 'n') + '<span class="op" aria-hidden="true">×</span>' +
      tile('Average Approved SO', Z.now, Z.before, 'usd') + '<span class="op" aria-hidden="true">=</span>' + tile('Approved SO Total', b.end, b.start, 'usd', true) + '</div>';

    // What drove the change: the two parts add up exactly to the change in the total
    var sc = Math.max(Math.abs(J.effect), Math.abs(Z.effect), 1);
    var drv = function (label, v) {
      var w = 50 * Math.abs(v) / sc;
      return '<div class="dv"><span class="nm">' + label + '</span><span class="tk"><span class="mid"></span><i class="' + (v >= 0 ? 'up' : 'down') + '" style="' + (v >= 0 ? 'left:50%' : 'right:50%') + ';width:' + w + '%"></i></span>' +
        '<span class="vv ' + (v >= 0 ? 'up' : 'down') + '">' + (v >= 0 ? '+' : '−') + usd(Math.abs(v)) + '</span></div>';
    };
    var dj = J.now - J.before;
    var jl = dj > 0 ? num(dj) + ' more orders' : dj < 0 ? num(-dj) + ' fewer orders' : 'Same number of orders';
    var zl = Math.abs(Z.now - Z.before) < 50 ? 'Same size of order' : Z.now > Z.before ? 'Bigger orders on average' : 'Smaller orders on average';
    var drive = '<div class="drv"><h3>What drove the ' + (d >= 0 ? '+' : '−') + usd(Math.abs(d)) + '</h3>' + drv(jl, J.effect) + drv(zl, Z.effect) + '</div>';

    // The biggest orders behind it
    var cur = apprFor(m).filter(function (o) { return o[A.cur] === 1; }).sort(function (x, y) { return y[A.usd] - x[A.usd]; });
    var big = cur.slice(0, 3), top = big[0];
    var bigH = big.length ? '<div class="bigs"><h3>Biggest orders approved these two weeks</h3>' + big.map(function (o) {
      return '<div class="bg"><span class="nm">' + to('customer', o[A.cid], esc(o[A.cust]), 'Open ' + o[A.cust] + ' in Striven') + '<span class="sub">' +
        to('order', o[A.id], 'SO ' + esc(o[A.so]), 'Open sales order ' + o[A.so] + ' in Striven') + ' · ' + esc(o[A.unit]) + '</span></span>' +
        '<span class="sh"><i style="width:' + Math.round(100 * o[A.usd] / (b.end || 1)) + '%"></i></span><b>' + usd(o[A.usd]) + '</b><span class="pc">' + Math.round(100 * o[A.usd] / (b.end || 1)) + '% of total</span></div>';
    }).join('') + '</div>' : '';

    var say = 'The Approved SO Total ' + (d >= 0 ? 'rose ' : 'fell ') + usd(Math.abs(d)) + (b.start ? ' (' + Math.abs(pct(b.end, b.start)) + '%)' : '') + ' to ' + usd(b.end) + '. ' +
      num(J.now) + ' orders were approved against ' + num(J.before) + ', at ' + usd(Z.now) + ' each on average against ' + usd(Z.before) + '.';
    if (top && b.end && top[A.usd] / b.end >= .25) {
      var rest = b.end - top[A.usd];
      say += ' One order is ' + Math.round(100 * top[A.usd] / b.end) + '% of it: ' + top[A.cust] + ', ' + usd(top[A.usd]) + '. Without it the total would be ' + usd(rest) +
        (rest < b.start ? ', below the ' + usd(b.start) + ' before.' : '.');
    }
    $('bridge-say').textContent = say;
    el.innerHTML = '<div class="plot">' + eq + '<div class="bb">' + drive + bigH + '</div></div>';
  }

  // ---- Approved sales by store / rep: two bars each, plus quotes against normal
  var brk = { name: null, p: 1, all: false };
  function breakdown(m) {
    var sec = $('s-break');
    if (!m.breakdown || !m.breakdown.rows.length) { sec.style.display = 'none'; return; }
    sec.style.display = '';
    var rows = m.breakdown.rows, isStore = m.breakdown.by === 'by store';
    $('break-key-q').style.display = rows.some(function (r) { return r.lo != null; }) ? '' : 'none';
    $('break-title').textContent = 'Approved SO Total ' + m.breakdown.by;
    var top = rows[0], say = '';
    if (rows.length > 1 && top.cur > 0) say = top.name + ' approved the most: ' + usd(top.cur) + '. ';
    else if (rows.length === 1) say = top.name + ' approved ' + usd(top.cur) + ', against ' + usd(top.prev) + ' ' + BEFORE + '. ';
    var drops = rows.filter(function (r) { return r.prev - r.cur > 0; }).sort(function (a, b) { return (b.prev - b.cur) - (a.prev - a.cur); });
    if (rows.length > 1 && drops.length) say += 'Biggest drop: ' + drops[0].name + ', down ' + usd(drops[0].prev - drops[0].cur) + '. ';
    var low = rows.filter(function (r) { return r.dir === -1; }).map(function (r) { return r.name; });
    var qn = rows.some(function (r) { return r.what === 'order'; }) ? 'jobs quoted or orders' : 'jobs quoted';
    if (low.length) say += 'Fewer ' + qn + ' than normal: ' + list(low) + '.';
    else if (rows.some(function (r) { return r.dir != null; })) say += (isStore ? 'Every store' : 'Everyone') + ' had a normal number of ' + qn + ' or more.';
    if (m.others && m.others.dir != null) {
      say += ' The other showrooms were ' + ['below', 'within', 'above'][m.others.dir + 1] + ' their normal (' + num(m.others.n) + ' jobs quoted, normally ' +
        range(m.others.lo, m.others.hi, 'n') + ')' + (m.others.dir >= 0 && m.headline.slow === -1 ? ', so it was not the whole market.' : '.');
    }
    $('break-say').textContent = say;
    var mx = Math.max.apply(null, rows.map(function (r) { return Math.max(r.cur, r.prev); }).concat([1]));
    var qx = Math.max.apply(null, rows.map(function (r) { return Math.max(r.quotes, r.hi || 0); }).concat([1])) * 1.08;
    function dot(r) {
      var P = function (v) { return Math.max(0, Math.min(100, 100 * v / qx)); };
      var tip = r.name + ': ' + num(r.quotes) + ' ' + qWord(r, r.quotes) + (r.rawQuotes > r.quotes ? ' (' + num(r.rawQuotes) + ' quotes)' : '') + (r.lo == null ? '' : ', normally ' + range(r.lo, r.hi, 'n'));
      return '<div class="rd" data-tip="' + esc(tip) + '"><span class="ax"></span>' +
        (r.lo == null ? '' : '<span class="band" style="left:' + P(r.lo) + '%;width:' + Math.max(1, P(r.hi) - P(r.lo)) + '%"></span>') +
        '<span class="dot ' + (r.dir < 0 ? 'low' : r.dir > 0 ? 'high' : '') + '" style="left:' + P(r.quotes) + '%"></span></div>';
    }
    function qWord(r, n) { return r.what === 'job quoted' ? (n === 1 ? 'job quoted' : 'jobs quoted') : (r.what || 'quote') + (n === 1 ? '' : 's'); }
    var KEY = { Unit: A.unit, Store: A.store, Rep: A.rep }[m.breakdown.key] || A.unit, mine = apprFor(m);
    if (brk.name && !rows.some(function (r) { return r.name === brk.name; })) brk = { name: null, p: 1, all: false };
    function olist(r) {
      var all = mine.filter(function (o) { return String(o[KEY]) === String(r.name); }).sort(function (x, y) { return y[A.usd] - x[A.usd]; });
      var c = all.filter(function (o) { return o[A.cur] === 1; }), p0 = all.filter(function (o) { return o[A.cur] === 0; }), pick = brk.p ? c : p0;
      var sum = function (l) { return l.reduce(function (t, o) { return t + o[A.usd]; }, 0); };
      var shown = brk.all ? pick : pick.slice(0, 10);
      if (!SNAP.appr) return '<div class="blist"><p class="sub">This snapshot was saved before order lists existed. Run bwrRefreshSnapshot() in the script editor (or wait for tonight’s sync) and reload.</p></div>';
      return '<div class="blist"><div class="seg" role="group" aria-label="Period"><button data-p="1" aria-pressed="' + (brk.p === 1) + '">These two weeks: ' + num(c.length) + ', ' + usd(sum(c)) + '</button>' +
        '<button data-p="0" aria-pressed="' + (brk.p === 0) + '">' + BEFORE.replace(/^t/, 'T') + ': ' + num(p0.length) + ', ' + usd(sum(p0)) + '</button></div>' +
        (pick.length ? orderRows(shown, m.breakdown.key !== 'Rep') + (pick.length > shown.length ? '<button class="more" id="brk-more">Show all ' + num(pick.length) + '</button>' : '')
          : '<p class="sub">No orders approved.</p>') + '</div>';
    }
    $('break').innerHTML = '<div class="plot"><p class="sub bhint">Tap a ' + (m.breakdown.key === 'Rep' ? 'Sales Rep' : 'store') + ' to list its approved sales orders.</p><div class="rows">' + rows.map(function (r) {
      var usual = r.lo == null ? '' : 'normally ' + range(r.lo, r.hi, 'n');
      var on = brk.name === r.name;
      return '<div class="row brk' + (on ? ' on' : '') + '" role="button" tabindex="0" aria-expanded="' + on + '" data-n="' + esc(r.name) + '"><div class="nm" title="' + esc(r.name) + '">' + esc(r.name) + '</div>' +
        '<div class="pair">' +
        '<div class="ln" data-tip="' + esc(r.name + ', these two weeks: ' + usd(r.cur)) + '"><i class="now" style="width:' + (100 * r.cur / mx) + '%"></i><span>' + usd(r.cur) + '</span></div>' +
        '<div class="ln" data-tip="' + esc(r.name + ', ' + BEFORE + ': ' + usd(r.prev)) + '"><i class="was" style="width:' + (100 * r.prev / mx) + '%"></i><span class="dim">' + usd(r.prev) + '</span></div></div>' +
        '<div class="q"><span class="qn"' + (r.rawQuotes > r.quotes ? ' data-tip="' + esc(num(r.rawQuotes) + ' quotes; a customer’s options for one job count once') + '"' : '') + '><b>' + num(r.quotes) + '</b> ' + qWord(r, r.quotes) + '</span>' + dot(r) + '<span class="sub ' + (r.dir < 0 ? 'low' : r.dir > 0 ? 'high' : '') + '">' +
        (r.dir < 0 ? 'Fewer than normal (' + range(r.lo, r.hi, 'n') + ')' : r.dir > 0 ? 'More than normal (' + range(r.lo, r.hi, 'n') + ')' : esc(usual)) + '</span></div></div>' +
        (on ? olist(r) : '');
    }).join('') + '</div></div>';
    Array.prototype.forEach.call(document.querySelectorAll('#break .row.brk'), function (el) {
      var go = function () { var n = el.getAttribute('data-n'); brk = brk.name === n ? { name: null, p: 1, all: false } : { name: n, p: 1, all: false }; breakdown(m); };
      el.addEventListener('click', go);
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
    Array.prototype.forEach.call(document.querySelectorAll('#break .blist .seg button'), function (bt) {
      bt.addEventListener('click', function () { brk.p = +bt.getAttribute('data-p'); brk.all = false; breakdown(m); });
    });
    if ($('brk-more')) $('brk-more').addEventListener('click', function () { brk.all = true; breakdown(m); });
  }

  // ---- Days from Created to Fully Invoiced: one bar per group, its steps add up to the whole job
  var STEP_COL = ['#A9BFD3', '#7E9DBA', '#55799E', '#3A5F84', '#1F3F5F'];
  function stepCol(i, n) { return STEP_COL[n < 2 ? 4 : Math.round(i * 4 / (n - 1))]; }
  function d1(x) { return (Math.round(x * 10) / 10).toFixed(1); }
  // Rounds the steps to tenths so that they add up to the rounded whole (largest remainder).
  function tenths(parts, whole) {
    var t = Math.round(whole * 10), fl = parts.map(function (x) { return Math.floor(x * 10 + 1e-9); });
    var left = t - fl.reduce(function (a, b) { return a + b; }, 0);
    parts.map(function (x, i) { return [x * 10 - Math.floor(x * 10 + 1e-9), i]; }).sort(function (a, b) { return b[0] - a[0]; })
      .forEach(function (r) { if (left > 0) { fl[r[1]]++; left--; } });
    return fl.map(function (x) { return (x / 10).toFixed(1); });
  }
  var stepsState = { pick: null };
  function steps(m) {
    var T = m.timing || { groups: [], leftOut: {} }, g = T.groups;
    var lo = Object.keys(T.leftOut || {}).map(function (k) { return num(T.leftOut[k]) + ' ' + k; });
    $('steps-how').textContent = 'Jobs Fully Invoiced in the last ' + (T.days || 90) + ' days, in one set per SO Type and kind of work. Every step is measured on the same jobs, so the average days of the steps add up to the whole job. ' +
      'Booked = the day the install, delivery or service task was created in Striven. Paid in full = Fully Invoiced with an open balance of 0. ' +
      'A date earlier than the step before it counts as 0 days. Typical = the median job. % within = jobs that took no longer than the goal.' + (lo.length ? ' Left out: ' + lo.join(', ') + '.' : '');
    if (!g.length) { $('steps-say').textContent = 'No jobs were Fully Invoiced in the last ' + (T.days || 90) + ' days with every date needed.'; $('steps').innerHTML = ''; return; }
    var lead = g.filter(function (x) { return x.kind === 'install'; })[0] || g[0], lr = tenths(lead.steps.map(function (s) { return s.avg; }), lead.whole.avg);
    var slowest = g.slice().sort(function (a2, b2) { return b2.whole.avg - a2.whole.avg; })[0];
    var nAll = g.reduce(function (t, x) { return t + x.n; }, 0), avgAll = g.reduce(function (t, x) { return t + x.whole.avg * x.n; }, 0) / (nAll || 1);
    var say = 'A job took ' + d1(avgAll) + ' days on average from Created to Fully Invoiced (' + num(nAll) + ' jobs). Slowest: “' + slowest.label + '”, ' + d1(slowest.whole.avg) + ' days.';
    var slow = [];
    g.forEach(function (x) { x.steps.forEach(function (s) { if (s.goal && s.avg > s.goal) slow.push(x.label + ': ' + s.label + ' (' + d1(s.avg) + ' days, goal ' + s.goal + ')'); }); });
    if (slow.length) say += ' ' + num(slow.length) + (slow.length === 1 ? ' step is' : ' steps are') + ' over the goal on average.';
    $('steps-say').textContent = say;
    var pick = stepsState.pick && g.some(function (x) { return x.key === stepsState.pick; }) ? stepsState.pick : null;
    var N = g.reduce(function (t, x) { return t + x.n; }, 0);
    var all = g.reduce(function (t, x) { return t + x.whole.avg * x.n; }, 0) / (N || 1);
    var inGoal = g.filter(function (x) { return x.whole.goal; }), nG = inGoal.reduce(function (t, x) { return t + x.n; }, 0);
    var onT = nG ? inGoal.reduce(function (t, x) { return t + x.whole.onTime * x.n; }, 0) / nG : null;
    var mx = Math.max.apply(null, g.map(function (x) { return Math.max(x.whole.avg, x.whole.goal || 0); }).concat([1])) * 1.05;
    var late = function (x) { return x.whole.goal && x.whole.avg > x.whole.goal; };
    var btns = '<div class="tsel" role="group" aria-label="Job type"><button data-k="" aria-pressed="' + !pick + '"><span>All job types</span><b>' + d1(all) + ' d</b></button>' +
      g.map(function (x) { return '<button data-k="' + esc(x.key) + '" aria-pressed="' + (pick === x.key) + '"><span>' + esc(x.label) + '</span><b' + (late(x) ? ' class="late"' : '') + '>' + d1(x.whole.avg) + ' d</b></button>'; }).join('') + '</div>';
    var body;
    if (!pick) {
      body = '<div class="tall"><b class="big">' + d1(all) + ' days</b><span class="sub" style="display:inline">on average from Created to Fully Invoiced, ' + num(N) + ' jobs' + (onT != null ? ' · ' + Math.round(100 * onT) + '% within their goal' : '') + '</span></div>' +
        '<div class="tov">' + g.map(function (x) {
          var W = x.whole;
          return '<button class="tov-r" data-k="' + esc(x.key) + '" data-tip="' + esc(x.label + ': ' + d1(W.avg) + ' days on average, ' + num(x.n) + ' jobs, typical ' + W.median + (W.goal ? ', goal ' + W.goal : '') + '. Tap for the steps.') + '">' +
            '<span class="nm">' + esc(x.label) + '<span class="sub">' + num(x.n) + ' jobs</span></span>' +
            '<span class="tr"><i class="' + (late(x) ? 'late' : '') + '" style="width:' + (100 * W.avg / mx) + '%"></i>' + (W.goal ? '<em style="left:' + (100 * W.goal / mx) + '%"></em>' : '') + '</span>' +
            '<span class="d' + (late(x) ? ' late' : '') + '">' + d1(W.avg) + ' days</span></button>';
        }).join('') + '</div><p class="sub tnote">Red = took longer than the goal for the whole job (the gold mark). Pick a job type above, or tap a bar, to see its steps.</p>';
    } else {
      var x = g.filter(function (y) { return y.key === pick; })[0], r = tenths(x.steps.map(function (st) { return st.avg; }), x.whole.avg), W = x.whole;
      var bar = x.steps.map(function (st, i) {
        return '<i style="width:' + (100 * st.avg / mx) + '%;background:' + stepCol(i, x.steps.length) + '" data-tip="' +
          esc(x.label + ', ' + st.label + ': ' + r[i] + ' days on average, typical ' + st.median + (st.goal ? ', goal ' + st.goal + ', ' + Math.round(100 * st.onTime) + '% within' : '')) + '"></i>';
      }).join('') + (W.goal ? '<span class="goal" style="left:' + (100 * W.goal / mx) + '%" data-tip="' + esc('Goal for the whole job: ' + W.goal + ' days') + '"></span>' : '');
      body = '<div class="tg"><div class="tg-top"><div><b class="nm">' + esc(x.label) + '</b><span class="sub">' + num(x.n) + (x.n === 1 ? ' job' : ' jobs') + '</span></div>' +
        '<div class="tot"><b>' + d1(W.avg) + ' days</b><span class="sub">typical ' + W.median + (W.goal ? ' · goal ' + W.goal + ', ' + Math.round(100 * W.onTime) + '% within' : '') + '</span></div></div>' +
        '<div class="tg-bar">' + bar + '</div><ul class="tg-steps">' + x.steps.map(function (st, i) {
          var lt = st.goal && st.avg > st.goal;
          return '<li><i style="background:' + stepCol(i, x.steps.length) + '"></i>' + esc(st.label) + ' <b' + (lt ? ' class="late"' : '') + '>' + r[i] + ' days</b>' +
            '<span class="sub">typical ' + st.median + (st.goal ? ' · goal ' + st.goal + ', ' + Math.round(100 * st.onTime) + '% within' : ' · no goal') + '</span></li>';
        }).join('') + '</ul>' +
        (x.goBacks ? '<span class="sub">' + num(x.goBacks.n) + (x.goBacks.n === 1 ? ' job needed a go-back' : ' jobs needed a go-back') + (x.goBacks.avgDays ? ', adding ' + d1(x.goBacks.avgDays) + ' days on average after the work was first Done' : '') + '.</span>' : '') +
        (x.note ? '<span class="sub">' + esc(x.note) + '</span>' : '') + '</div>';
    }
    $('steps').innerHTML = '<div class="plot">' + btns + body + '</div>';
    Array.prototype.forEach.call(document.querySelectorAll('#steps .tsel button, #steps .tov-r'), function (bt) {
      bt.addEventListener('click', function () { stepsState.pick = bt.getAttribute('data-k') || null; steps(m); });
    });
  }

  // ---- Orders to chase
  var chaseState = { reason: null, all: false };
  function chase(m) {
    var c = m.chase;
    $('chase-say').textContent = c.n ? num(c.n) + (c.n === 1 ? ' sales order' : ' sales orders') + ' with an SO Total of ' + usd(c.usd) + ' as of ' + SNAP.asOf + '.' + (c.groups.length ? ' The biggest group: ' + REASONS[c.groups.slice().sort(function (a, b) { return b.usd - a.usd; })[0].key].toLowerCase() + '.' : '')
      : 'Nothing overdue as of ' + SNAP.asOf + '.';
    if (!c.n) { $('chase').innerHTML = '<div class="empty">Nothing is waiting on anyone. Pick another store or team to check theirs.</div>'; return; }
    var rows = c.rows.filter(function (r) { return !chaseState.reason || r.reason === chaseState.reason; });
    var shown = chaseState.all ? rows : rows.slice(0, 15);
    var mx = Math.max.apply(null, c.rows.map(function (r) { return r.usd; }).concat([1]));
    var wide = m.kind === 'whole' || m.name === 'All showrooms';
    var chips = '<div class="chips" role="group" aria-label="Filter by reason"><button class="chip" data-r="" aria-pressed="' + !chaseState.reason + '">All<b>' + num(c.n) + '</b></button>' +
      c.groups.map(function (g) {
        return '<button class="chip" data-r="' + g.key + '" aria-pressed="' + (chaseState.reason === g.key) + '" title="' + esc(REASON_LONG[g.key] + ', ' + usd(g.usd)) + '">' +
          esc(REASONS[g.key]) + '<b>' + num(g.n) + '</b></button>';
      }).join('') + '</div>';
    var table = '<table class="cards"><thead><tr><th>Customer</th>' + (wide ? '<th class="hide-s">Store</th>' : '') + '<th class="hide-s">Sales Rep</th><th>Reason</th><th>Days waiting</th><th class="r">SO Total</th></tr></thead><tbody>' +
      shown.map(function (r) {
        return '<tr><td class="c"><b>' + to('customer', r.cid, esc(r.customer), 'Open ' + r.customer + ' in Striven') + '</b><span class="sub">' +
          to('order', r.id, 'SO ' + esc(r.so) + '<span class="ext" aria-hidden="true"> ↗</span>', 'Open sales order ' + r.so + ' in Striven') + '</span></td>' +
          (wide ? '<td class="hide-s">' + esc(r.store) + '</td>' : '') + '<td class="hide-s">' + esc(r.rep) + '</td>' +
          '<td class="why" title="' + esc(REASON_LONG[r.reason]) + '">' + esc(REASONS[r.reason]) + '</td>' +
          '<td class="days' + (r.days > 60 ? ' old' : '') + '">' + (r.days == null ? '—' : num(r.days) + ' days') + '</td>' +
          '<td class="r v"><div class="vbar"><i style="width:' + Math.max(2, 110 * r.usd / mx) + 'px"></i><span>' + usd(r.usd) + '</span></div></td></tr>';
      }).join('') + '</tbody></table>';
    var hidden = rows.length - shown.length, beyond = (chaseState.reason ? (c.groups.filter(function (g) { return g.key === chaseState.reason; })[0] || {}).n : c.n) - rows.length;
    var more = hidden > 0 ? '<button class="more" id="more">Show all ' + num(rows.length) + '</button>' : '';
    if (beyond > 0 && (chaseState.all || hidden <= 0)) more += '<p class="sub">The ' + num(beyond) + ' smallest are not listed.</p>';
    $('chase').innerHTML = aging(m) + fold('chase', 'the ' + num(c.n) + ' sales orders to follow up', chips + table + more);
    Array.prototype.forEach.call(document.querySelectorAll('#chase .chip, #chase .ag-row'), function (b) {
      b.addEventListener('click', function () {
        var r = b.getAttribute('data-r') || null;
        chaseState.reason = b.classList.contains('ag-row') && chaseState.reason === r ? null : r; chaseState.all = false;
        if (b.classList.contains('ag-row')) DT.chase = true; // picking a row in the chart opens its list
        chase(m);
      });
    });
    if ($('more')) $('more').addEventListener('click', function () { chaseState.all = true; chase(m); });
  }

  // ---- Page
  function render(name) {
    var m = SNAP.models[name];
    if (!m) return;
    chaseState = { reason: null, all: false };
    $('period').textContent = SNAP.cur + ', against ' + SNAP.prev;
    var tone = m.headline.slow === -1 ? 'slow' : m.headline.slow === 1 ? 'busy' : '';
    $('title').innerHTML = esc(m.headline.title.replace(/\\.$/, '')) + '<span class="tone ' + tone + '" aria-hidden="true"></span>';
    $('lede').textContent = m.headline.text;
    document.title = name + ' | Sales Snapshot';
    pipeState = { by: 'stage', cell: null, all: false };
    figures(m); trend(m); quoteMix(m); units(m); svcItems(m); types(m); targets(m); collections(m); bridge(m); breakdown(m); steps(m); pipe(m); chase(m);
    buildJump();
    svcKind = m.kind === 'service';
    if (svcKind) svcWords(document.body);
    meetRefresh();
  }
  // Service Work Orders never go to Approved: they go straight to In Progress (the counts already use that date).
  // In the Service view, every "Approved" wording on the page is said the Service way, including text drawn later.
  var svcKind = false, SVC_WORDS = [
    [/Approved SO Total/g, 'In Progress SO Total'], [/Average Approved SO/g, 'Average In Progress SO'], [/Orders Approved/g, 'Orders In Progress'],
    [/approved the most/g, 'put the most In Progress'], [/ were approved/g, ' went In Progress'], [/ was approved/g, ' went In Progress'],
    [/orders approved/g, 'orders put In Progress'], [/approved sales orders/g, 'In Progress sales orders'], [/approved orders/g, 'In Progress orders'],
    [/\\bApproved\\b/g, 'In Progress'], [/\\bapproved\\b/g, 'In Progress']];
  function svcWords(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      var t = n.nodeValue;
      if (t.indexOf('pprov') < 0 || (n.parentNode.closest && n.parentNode.closest('[data-nosvc]'))) continue;
      SVC_WORDS.forEach(function (r) { t = t.replace(r[0], r[1]); });
      if (t !== n.nodeValue) n.nodeValue = t;
    }
  }
  new MutationObserver(function (list) {
    if (!svcKind) return;
    list.forEach(function (x) { x.addedNodes.forEach(function (n) { if (n.nodeType === 1) svcWords(n); else if (n.nodeType === 3 && n.parentNode) svcWords(n.parentNode); }); });
  }).observe(document.body, { childList: true, subtree: true });
  var sel = $('view');
  sel.innerHTML = SNAP.views.map(function (v) { return '<option>' + esc(v) + '</option>'; }).join('');
  sel.value = SNAP.start || SNAP.views[0];
  sel.addEventListener('change', function () {
    render(sel.value);
    try { google.script.history.replace(null, { view: sel.value }); } catch (e) { /* not inside Apps Script */ }
  });
  if (LINKS.order || LINKS.customer) $('chase-how').textContent += ' Tap a customer or SO number to open it in Striven.';
  $('stamp').textContent = 'Updated ' + SNAP.updated + '. Version ' + SNAP.version + '.';
  // The Hub has fallen behind (a sync stopped half-way, a report filter changed): say so instead of showing $0.
  (function () {
    var asOf = new Date(SNAP.asOf), nw = SNAP.newest ? new Date(SNAP.newest + 'T12:00:00') : null;
    if (isNaN(asOf) || (nw && (asOf - nw) / 864e5 < 10)) return;
    var b = document.createElement('div');
    b.className = 'datagap'; b.setAttribute('data-nosvc', '');
    b.innerHTML = '<b>The numbers below are incomplete.</b> The newest sales order in the Hub is from ' +
      esc(nw ? nw.toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' }) : 'no date at all') +
      ', but this report runs to ' + esc(SNAP.asOf) + '. Run <code>bwrSyncFromReports()</code> in the script editor, then reload.';
    var first = document.querySelector('section');
    if (first && first.parentNode) first.parentNode.insertBefore(b, first);
  })();

  // ---- Store picker: grouped, each with its Approved SO Total and change, and a dot for a slow or busy two weeks
  var vpBtn = $('vp-btn'), vpPanel = $('vp-panel');
  function groupOf(name) {
    var m = SNAP.models[name] || {};
    if (m.kind === 'whole' || (m.kind === 'sales' && m.openFilter && !m.openFilter.store)) return 'Company';
    return m.kind === 'sales' ? 'Showrooms' : 'Service and online';
  }
  function vpOption(name) {
    var m = SNAP.models[name], f = ((m && m.figures) || []).filter(function (x) { return x.key === (m.kind === 'online' ? 'online' : 'approved'); })[0];
    var fg = '';
    if (f && f.value != null) {
      var d = f.prev ? Math.round(100 * (f.value - f.prev) / f.prev) : null;
      fg = usd(f.value) + ' approved' + (d ? ' <span class="' + (d > 0 ? 'up' : 'down') + '">' + (d > 0 ? '▲' : '▼') + Math.abs(d) + '%</span>' : '');
    }
    var tone = m && m.headline ? (m.headline.slow === -1 ? 'slow' : m.headline.slow === 1 ? 'busy' : '') : '';
    return '<button class="vp-opt" type="button" data-v="' + esc(name) + '" aria-pressed="' + (sel.value === name) + '">' +
      (tone ? '<i class="dot ' + tone + '" title="' + (tone === 'slow' ? 'Slow two weeks' : 'Busy two weeks') + '"></i>' : '') +
      '<span class="nm">' + esc(name) + '</span><span class="fg">' + fg + '</span></button>';
  }
  function vpFill() {
    var groups = {}, order = [];
    SNAP.views.forEach(function (v) { var g = groupOf(v); if (!groups[g]) { groups[g] = []; order.push(g); } groups[g].push(v); });
    vpPanel.innerHTML = order.map(function (g) {
      return '<div class="vp-g"><h4>' + esc(g) + '</h4><div class="vp-grid">' + groups[g].map(vpOption).join('') + '</div></div>';
    }).join('') + '<p class="sub" style="margin:12px 0 0">Approved SO Total these two weeks, against the two before. A red dot = fewer jobs quoted than normal, green = more.</p>';
    Array.prototype.forEach.call(vpPanel.querySelectorAll('.vp-opt'), function (b) {
      b.addEventListener('click', function () { vpClose(); if (sel.value !== b.getAttribute('data-v')) { sel.value = b.getAttribute('data-v'); sel.dispatchEvent(new Event('change')); } });
    });
  }
  function vpOpen() { vpFill(); vpPanel.hidden = false; vpBtn.setAttribute('aria-expanded', 'true'); var c = vpPanel.querySelector('[aria-pressed="true"]') || vpPanel.querySelector('.vp-opt'); if (c) c.focus(); }
  function vpClose(focus) { if (vpPanel.hidden) return; vpPanel.hidden = true; vpBtn.setAttribute('aria-expanded', 'false'); if (focus) vpBtn.focus(); }
  vpBtn.addEventListener('click', function () { if (vpPanel.hidden) vpOpen(); else vpClose(); });
  document.addEventListener('click', function (e) { if (!vpPanel.hidden && !vpPanel.contains(e.target) && !vpBtn.contains(e.target)) vpClose(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') vpClose(true); });

  // ---- Jump to a section; the one on screen is marked
  var JUMP = { 's-cust': 'Customers', 's-trend': 'Trend', 's-quotes': 'Quotes', 's-units': 'Units', 's-svcitems': 'Parts sold', 's-types': 'By SO Type', 's-targets': 'Targets', 's-collect': 'Collections', 's-bridge': 'What changed', 's-break': 'By store',
    's-steps': 'Job timing', 's-pipe': 'Open orders', 's-chase': 'Follow up' };
  function buildJump() {
    $('vp-name').textContent = sel.value;
    var bt = $('break-title') && $('break-title').textContent;
    $('jump-links').innerHTML = Object.keys(JUMP).filter(function (id) { return $(id) && $(id).style.display !== 'none'; }).map(function (id) {
      var label = id === 's-break' && bt ? (/sales rep/i.test(bt) ? 'By Sales Rep' : 'By store') : JUMP[id];
      return '<a href="#' + id + '" data-s="' + id + '">' + label + '</a>';
    }).join('');
    syncDtAll(); markJump(); fadeLinks();
  }
  function fadeLinks() { var L = $('jump-links'); L.classList.toggle('more-r', L.scrollWidth - L.clientWidth - L.scrollLeft > 4); }
  $('jump-links').addEventListener('scroll', fadeLinks, { passive: true });
  window.addEventListener('resize', fadeLinks);
  function markJump() {
    var best = null;
    var vis = Object.keys(JUMP).filter(function (id) { var el = $(id); return el && el.style.display !== 'none'; });
    vis.forEach(function (id) { if ($(id).getBoundingClientRect().top < 140) best = id; });
    // At the foot of the page the last sections cannot reach the top: keep the one picked, else the last one in view.
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      if (jumpPick && vis.indexOf(jumpPick) >= 0) best = jumpPick;
      else vis.forEach(function (id) { if ($(id).getBoundingClientRect().top < window.innerHeight * 0.6) best = id; });
    }
    Array.prototype.forEach.call(document.querySelectorAll('#jump-links a'), function (a) {
      var on = a.getAttribute('data-s') === best;
      if (on !== a.classList.contains('on')) { a.classList.toggle('on', on); if (on && a.scrollIntoView) a.parentNode.scrollLeft = a.offsetLeft - 40; }
    });
  }
  var jumpTick = false, jumpPick = null;
  $('jump-links').addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[data-s]'); if (a) { jumpPick = a.getAttribute('data-s'); setTimeout(markJump, 50); } });
  ['wheel', 'touchmove', 'keydown'].forEach(function (ev) { window.addEventListener(ev, function () { jumpPick = null; }, { passive: true }); });
  window.addEventListener('scroll', function () { if (!jumpTick) { jumpTick = true; requestAnimationFrame(function () { jumpTick = false; markJump(); }); } }, { passive: true });

  // ---- Open or fold every table at once
  function syncDtAll() {
    var ds = document.querySelectorAll('details.dt'), all = ds.length && Array.prototype.every.call(ds, function (d) { return d.open; });
    $('dt-all').textContent = all ? 'Fold all tables' : 'Open all tables';
  }
  $('dt-all').addEventListener('click', function () {
    var ds = document.querySelectorAll('details.dt'), open = !Array.prototype.every.call(ds, function (d) { return d.open; });
    ['trend', 'types', 'pipe', 'chase'].forEach(function (k) { DT[k] = open; });
    Array.prototype.forEach.call(ds, function (d) { d.open = open; });
    saveDT(); syncDtAll();
  });
  window.addEventListener('beforeprint', function () { Array.prototype.forEach.call(document.querySelectorAll('details.dt, details.hw'), function (d) { d.open = true; }); });


  // ---- Meeting mode: the page as a talk, one step per screen, in the order a sales meeting runs.
  // Agenda, then: the two weeks, targets, what moved the number, stores or reps, the longer view, quotes, what sold,
  // what is open, and the follow-ups, then the takeaways. A step whose section has nothing for this view is skipped.
  // Keys: Right arrow / Enter next, Left arrow back, Page Down / Space scroll the step and then move on (presentation
  // clickers send these), Home = agenda, Esc = leave. Open with ?meet=1 in the link to start in it.
  var MEET_STEPS = [
    { id: 'hero', t: 'How the two weeks went', ask: 'What made these two weeks busy or slow?' },
    { id: 's-targets', t: 'Where we stand against target', ask: 'Which store needs help to close the month, and how?' },
    { id: 's-bridge', t: 'What moved the number', ask: 'More orders, or bigger orders: which do we push next?' },
    { id: 's-break', t: 'Store by store', ask: 'Who had a strong two weeks, and what did they do differently?' },
    { id: 's-trend', t: 'The longer view', ask: 'Are we ahead of last year, and is the gap growing or closing?' },
    { id: 's-quotes', t: 'Quotes and options', ask: 'Are we giving every customer options on every job?' },
    { id: 's-units', t: 'What we sold', ask: 'Which products are moving, and which have stalled?' },
    { id: 's-svcitems', t: 'Parts and accessories', ask: 'Which parts should we keep on the trucks?' },
    { id: 's-pipe', t: 'What is still open', ask: 'Which old quotes do we close out, and which do we chase?' },
    { id: 's-chase', t: 'This week’s follow-ups', ask: 'Who owns each of these, and by when?' }
  ];
  var meetOn = false, meetAt = 0, meetList = [];
  function meetSteps() {
    var bt = $('break-title') && $('break-title').textContent;
    var list = MEET_STEPS.filter(function (x) { return x.id === 'hero' || ($(x.id) && $(x.id).style.display !== 'none'); }).map(function (x) {
      return x.id === 's-break' && /sales rep/i.test(bt || '') ? { id: x.id, t: 'Rep by rep', ask: x.ask } : x;
    });
    return [{ id: 'agenda', t: 'Agenda' }].concat(list, [{ id: 'wrap', t: 'What we take away' }]);
  }
  function firstLine(id) {
    var el = $(id), t = el ? el.textContent.replace(/\\s+/g, ' ').trim() : '';
    var m = t.match(/^.*?[.!?](\\s|$)/);
    return m && m[0].length > 30 ? m[0].trim() : t.slice(0, 220);
  }
  function meetCard(step) {
    var c = $('meet-card');
    if (step.id === 'agenda') {
      c.innerHTML = '<div class="kick">Sales meeting · ' + esc(sel.value) + '</div><h2>' + esc(SNAP.cur) + '</h2>' +
        '<p class="sub2">Against ' + esc(SNAP.prev) + '. ' + esc($('title').textContent) + '.</p><ol>' +
        meetList.slice(1, -1).map(function (x, i) {
          return '<li data-go="' + (i + 1) + '"><b class="n">' + (i + 1) + '</b><span>' + esc(x.t) + '<small>' + esc(x.ask || '') + '</small></span></li>';
        }).join('') + '</ol><p class="go">Press <kbd>&#8594;</kbd> or a presentation clicker to start. <kbd>Esc</kbd> leaves meeting mode. The store picker above changes the whole meeting.</p>';
    } else {
      var says = { hero: 'lede', 's-targets': 'targets-say', 's-bridge': 'bridge-say', 's-break': 'break-say', 's-trend': 'trend-say',
        's-quotes': 'quotes-say', 's-units': 'units-say', 's-svcitems': 'svci-say', 's-pipe': 'pipe-say', 's-chase': 'chase-say' };
      c.innerHTML = '<div class="kick">Wrap-up · ' + esc(sel.value) + ' · ' + esc(SNAP.cur) + '</div><h2>What we take away</h2>' +
        '<p class="sub2">One line from each step. The follow-ups are the work for this week.</p><ul class="take">' +
        meetList.slice(1, -1).map(function (x) { var t = firstLine(says[x.id]); return t ? '<li><b>' + esc(x.t) + '</b>' + esc(t) + '</li>' : ''; }).join('') + '</ul>';
    }
    Array.prototype.forEach.call(c.querySelectorAll('[data-go]'), function (li) { li.addEventListener('click', function () { meetGo(+li.getAttribute('data-go')); }); });
    if (svcKind) svcWords(c);
  }
  function meetGo(i) {
    meetList = meetSteps();
    meetAt = Math.max(0, Math.min(i, meetList.length - 1));
    var step = meetList[meetAt];
    Array.prototype.forEach.call(document.querySelectorAll('main > .sec'), function (s) { s.classList.toggle('meet-on', s.id === step.id); });
    document.body.classList.toggle('meet-hero', step.id === 'hero');
    var card = step.id === 'agenda' || step.id === 'wrap';
    $('meet-card').style.display = card ? '' : 'none';
    if (card) meetCard(step); else $('meet-card').innerHTML = '';
    $('meet-st').textContent = (meetAt === 0 ? 'Start' : meetAt === meetList.length - 1 ? 'End' : 'Step ' + meetAt + ' of ' + (meetList.length - 2));
    $('meet-tt').textContent = step.t;
    $('meet-ask').textContent = step.ask ? 'Ask the team: ' + step.ask : '';
    $('meet-dots').innerHTML = meetList.map(function (x, j) { return '<i class="' + (j === meetAt ? 'on' : j < meetAt ? 'done' : '') + '" title="' + esc(x.t) + '" data-j="' + j + '"></i>'; }).join('');
    $('meet-prev').disabled = meetAt === 0;
    $('meet-next').innerHTML = meetAt === meetList.length - 1 ? 'Finish' : meetAt === 0 ? 'Start &#8250;' : 'Next &#8250;';
    window.scrollTo(0, 0);
    try { history.replaceState(null, '', '#meet-' + meetAt); } catch (e) { /* not allowed inside Apps Script */ }
  }
  function meetStart(at) {
    meetOn = true;
    document.body.classList.add('meet');
    $('meet-btn').textContent = 'Exit meeting';
    meetGo(at || 0);
    var d = document.documentElement;
    try { if (d.requestFullscreen && !document.fullscreenElement) d.requestFullscreen().catch(function () {}); } catch (e) { /* fine without */ }
  }
  function meetStop() {
    meetOn = false;
    document.body.classList.remove('meet', 'meet-hero');
    Array.prototype.forEach.call(document.querySelectorAll('main > .sec.meet-on'), function (s) { s.classList.remove('meet-on'); });
    $('meet-card').innerHTML = '';
    $('meet-btn').textContent = 'Meeting mode';
    try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { /* fine */ }
    buildJump();
  }
  function meetRefresh() { if (meetOn) meetGo(meetAt); }
  $('meet-btn').addEventListener('click', function () { if (meetOn) meetStop(); else meetStart(0); });
  $('meet-prev').addEventListener('click', function () { meetGo(meetAt - 1); });
  $('meet-next').addEventListener('click', function () { if (meetAt === meetList.length - 1) meetStop(); else meetGo(meetAt + 1); });
  $('meet-exit').addEventListener('click', meetStop);
  $('meet-dots').addEventListener('click', function (e) { var j = e.target.getAttribute && e.target.getAttribute('data-j'); if (j !== null && j !== undefined) meetGo(+j); });
  document.addEventListener('keydown', function (e) {
    if (!meetOn || e.altKey || e.ctrlKey || e.metaKey) return;
    var tg = e.target && e.target.tagName;
    if (tg === 'INPUT' || tg === 'SELECT' || tg === 'TEXTAREA') return;
    var atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8, atTop = window.scrollY < 8;
    var k = e.key;
    if (k === 'ArrowRight' || (k === 'Enter' && tg !== 'BUTTON' && tg !== 'A' && tg !== 'TD')) { e.preventDefault(); if (meetAt < meetList.length - 1) meetGo(meetAt + 1); }
    else if (k === 'ArrowLeft') { e.preventDefault(); meetGo(meetAt - 1); }
    else if (k === 'PageDown' || (k === ' ' && tg !== 'BUTTON')) {
      e.preventDefault();
      if (!atEnd) window.scrollBy({ top: window.innerHeight * 0.8, behavior: 'smooth' }); else if (meetAt < meetList.length - 1) meetGo(meetAt + 1);
    } else if (k === 'PageUp') {
      e.preventDefault();
      if (!atTop) window.scrollBy({ top: -window.innerHeight * 0.8, behavior: 'smooth' }); else meetGo(meetAt - 1);
    } else if (k === 'Home') { e.preventDefault(); meetGo(0); }
    else if (k === 'End') { e.preventDefault(); meetGo(meetList.length - 1); }
    else if (k === 'Escape') { meetStop(); }
  });

  render(sel.value);
  if (SNAP.meet || /^#meet/.test(location.hash || '')) meetStart(+((location.hash || '').replace('#meet-', '')) || 0);

  // ---- One tooltip for every chart: follows the pointer, and opens on tap on phones and tablets
  var tip = $('tip');
  function showTip(t, cx, cy) {
    tip.textContent = t.getAttribute('data-tip');
    tip.className = 'on';
    var x = Math.max(8, Math.min(cx + 14, window.innerWidth - tip.offsetWidth - 8)), y = cy + 16;
    if (y + tip.offsetHeight > window.innerHeight - 8) y = cy - tip.offsetHeight - 12;
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  }
  var touched = 0;
  document.addEventListener('touchstart', function () { touched = Date.now(); }, { passive: true });
  document.addEventListener('mousemove', function (e) {
    if (Date.now() - touched < 800) return; // a tap also sends a mouse move: let the tap handler decide
    var t = e.target.closest ? e.target.closest('[data-tip]') : null;
    if (!t) { tip.className = ''; return; }
    showTip(t, e.clientX, e.clientY);
  });
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-tip]') : null;
    if (t) showTip(t, e.clientX, e.clientY); else tip.className = '';
  });
  window.addEventListener('scroll', function () { if (Date.now() - touched < 5000) tip.className = ''; }, { passive: true });
})();
</script>
</body>
</html>
`;
