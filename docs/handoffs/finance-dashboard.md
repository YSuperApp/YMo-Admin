# Finance dashboard

Latest integration: /api/admin/finance now supplies one authenticated snapshot with whole-period metrics, all four chart series, service revenue shares, system trip cashflow, current wallet/holds, period-filtered recent lists and lifetime withdrawal status counts. useFinance no longer combines overview/wallet/withdrawal calls. Exact money strings remain intact. Customer payments include direct driver cash; the driver KPI is explicitly net trip income after fees. Cashflow excludes direct cash, and operating costs remain null because no expense source exists. Both charts and cards use the API. Requires the updated backend containing AdminFinanceController; no new migration.

Verified integration: 11 backend PostgreSQL/HTTP tests, all 85 frontend Node tests, typecheck/lint/static export and both pages at 390/768/1440 passed. The current EXPO_PUBLIC_API_URL points to a remote Render backend; this task changes code only and does not deploy that backend. Deploy the updated BE before using /api/admin/finance with the configured live API. Deposit/withdrawal remains outside scope per explicit user selection.

Latest UI change: removed the reconciliation panel (including driver reconciliation/COD), its detail link and the reconciliation transaction tab at the user's request. Cashflow and withdrawal panels share the available row width. No backend changes.

SVG web compatibility: revenue-chart Circle elements are visual only. Accessible Pressable hit regions overlay the plot to select points, avoiding react-native-svg onPress conversion into invalid DOM responder handlers. Render regression checks forbid native touch handlers on SVG shapes; browser coverage verifies selecting a point updates the displayed revenue and no responder warnings occur.

## Scope and structure
/finance now renders features/finance/finance-workspace.tsx, with charts, panels, transaction table, styles, request hook and model helpers in the same feature directory. Reproduces the supplied reference's five KPI cards, blue revenue emphasis, area chart/donut layout, cashflow/reconciliation/withdrawal panels and tabbed ledger. Existing sidebar/header retained. Desktop, tablet and phone layouts; ledger scrolls horizontally within its card. Super Admin only. No backend or database changes.

## Data and limitations
Existing APIs only: overview?range=today|week|month for settled platform revenue, chart and period comparison; system-wallet for current trip-held balance, lifetime fee total and recent 50 ledger rows; withdrawals for recent 50 requests and exact lifetime status counts. Status-count requests use pageSize=1. Abort/stale-response protection and per-source error handling. Refund tab requests CustomerRefund ledger rows explicitly.

No API exists for aggregate customer payments, aggregate driver payouts, operating costs, revenue per service or reconciliations. Those fields show unavailable values/neutral charts, never fixture values or fake success. Service trip percentages are not used as revenue shares. KPI scope is explicit: revenue by selected period, fees lifetime, held balance current, withdrawals lifetime. Recent lists are limited to 50 and filtered to the Vietnam calendar period; never used as whole-period aggregate totals. Unknown money and unsafe numeric totals show an em dash; string money uses BigInt.

## Interactions and validation
Date selection reloads revenue; chart/table tabs work; links open wallet/withdrawals; CSV exports displayed data and explicitly states scope, escaping spreadsheet formulas. Tests cover Vietnam midnight boundaries, money precision/unavailable values and CSV injection. Synthetic browser fixtures cover 390/768/1440, period changes, chart unavailable state, transaction tabs, CSV download, partial failure/retry, denied access, and viewport bounds. No real finance writes in browser tests.

Commands: npm run typecheck; npm run lint; node --experimental-transform-types --test --experimental-test-isolation=none tests/*.test.mjs; npm run build:web. Browser: set YMO_PLAYWRIGHT_MODULE to installed Playwright and run node tests/finance-browser.cjs against the static preview on localhost:8111. Screenshots ignored at .expo/finance-dashboard.

Verified: typecheck, lint, static web export and all 80 Node tests passed; Finance browser checks passed at all three widths, including unclipped heading/toolbar and full-width phone KPI cards. Wallet regression browser checks also passed at all three widths. Browser fixtures are separate from production data.
