# System wallet admin

Latest read integration: type/status/date filters are sent to GET /api/admin/system-wallet. Dates and counts now cover the entire history before pagination; removed current-page-only filtering and its scope notice. Vietnam date-range helper sends inclusive calendar fromDate/toDate; status=posted reflects persisted ledger entries. Nạp/rút remain outside this task per user confirmation. No new financial write API or migration.

Route /system-wallet, menu Ví admin in Finance. Super Admin only, consistent with existing finance access. Sidebar handles the route from all workspaces; dashboard section links redirect to the page. Redesigned to match the wallet reference: blue balance banner, original SVG wallet illustration, decorative waves, deposit/withdraw buttons, compact seven-column ledger, filters and numbered pagination. Responsive shell and horizontally scrolling table on phones. No manual financial mutations or customer online payment UI.

The deposit/withdraw buttons open an explicit unavailable notice; they never create transactions or change balances. Info button explains available balance versus held trip funds. Backend ledger entries are already posted, so status choices are All/Success; no fabricated pending entries. Type filtering and 20/50 row paging use the server API. Date choices All/Today/This month filter only the current page in Vietnam time and show an explicit scope note. Page-window helper preserves first/last/current pages. Ledger displays BalanceChange/BalanceAfter only; held amounts are not misrepresented as available wallet movements. Removed the obsolete finance mode from the wallet component.

SVG web fix: wallet card groups use explicit SVG rotate(angle cx cy) transforms. Avoid origin/rotation props here: the installed react-native-svg web converter emits the invalid React DOM property transform-origin from origin. A development React DOM render regression test exercises the installed SVG prepare function, checks no invalid-property warnings and verifies both rotation centers. Dependencies are unchanged.

Route /finance is the separate Finance dashboard redesigned from the supplied image. It owns its feature workspace, combines existing overview/wallet/withdrawal read APIs and includes lifetime fees and current trip-held amount. See docs/handoffs/finance-dashboard.md for data scopes and unavailable aggregates. Both sidebar and legacy /dashboard?section=finance navigate to this page. Historical held movements remain visible in the wallet ledger.

GET api/admin/system-wallet via admin-auth. Monetary values are strings and formatted with BigInt to preserve numeric(18,0) precision. API runtime parsing rejects invalid rows or balances. Request cancellation prevents stale filter responses.

Backend migration and settlement counterpart are documented in YMo-BE/docs/handoffs/system-wallet.md. No historical fee backfill; online holds remain zero until customer payment integration.

Validation: npm run typecheck; npm run lint; node --experimental-transform-types --test --experimental-test-isolation=none tests/*.test.mjs; npm run build:web. Browser fixture tests/system-wallet-browser.cjs intercepts every admin API, checks widths 390/768/1440, filters, error recovery, access denial and no horizontal overflow. Screenshots in ignored .expo/system-wallet.

After the wallet redesign: typecheck, lint, static export and all 82 Node tests passed. Browser coverage at 390/768/1440 checks balance, unavailable-action dialogs without writes, filters, numbered paging, errors/retry, access denial and no horizontal page clipping. Application database migration was pending confirmation at initial handoff; this UI change makes no database changes and uses the actual configured API.
