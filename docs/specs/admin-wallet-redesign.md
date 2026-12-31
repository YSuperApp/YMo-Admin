# Admin wallet visual redesign

Approved visual reference: /system-wallet remains named Ví admin, with large blue wallet balance banner, decorative wallet illustration, deposit/withdraw buttons, and compact transaction table with type/status/date controls and numbered pagination. Preserve Super Admin authentication, actual available balance and API ledger. No backend mutations, deposit/withdraw workflows, schema changes or fabricated records.

Implementation plan: test page-window and Vietnam date-filter helpers; replace old dual-purpose wallet/finance workspace with wallet-only layout, SVG illustration, split styles and ledger component; keep API type filtering/server paging. All persisted ledger rows are successful, so status choices are All/Success only. Date filter is explicitly current-page only because API lacks date filtering; global total/page count remain unfiltered by date. Deposit/withdraw buttons open an honest unavailable dialog without changing balances. Do not restore fee/held summary cards.

Verify typecheck/lint/Node suite, static export, mocked browser at 390/768/1440, pagination/filter/error/denied access and viewport bounds. Update handoff.
