# Fare-rate management

- Route `/fare-rates`, navigation **Hệ thống → Bảng giá cước**. Dashboard section redirects support navigation from existing workspaces. AuthGate requires a session; the page and API restrict access to database super admins.
- The overview's local `navigate` handler must also route `fare-rates` directly; query-param redirects alone do not cover an in-place sidebar click. A rendered-dashboard regression test verifies the actual sidebar callback pushes `/fare-rates` instead of opening the placeholder section dialog.
- Typed client: `src/services/admin-fare-rates.ts`; UI: `src/features/fare-rates/fare-rates-workspace.tsx`. Reuses the admin shell and table controls. Three vehicle tabs preserve edits until the whole schedule is saved.
- Editors derive each lower bound from the prior upper bound. Add/remove 1–12 bands per vehicle; final band is unbounded. Distances allow three decimal km places; whole VND/km prices are positive up to 1,000,000. Notes max 500 characters. Minimum billing remains 2km.
- All three schedules save together with `expectedVersion`; conflicts preserve edits and offer reload. Successful response resets the form to canonical data. Preview calculates progressive fare from the draft. Loading, retry, forbidden, missing/invalid setup and success states are implemented.
- Backend GET/PUT `/api/admin/fare-rates` uses existing fare rows and audit logs; no migration/dependency changes. Deploy backend before using the admin page on the connected service.

Checks: admin TypeScript and changed-file ESLint passed; 8 focused frontend tests passed. Browser testing with synthetic fetch fixtures verified desktop save/preview, invalid inputs, conflict/reload, vehicle tabs and add/remove on 320px with no horizontal overflow. PostgreSQL API/auth/concurrency/history/quote coverage is described in the backend handoff. No real configured tariff was edited during implementation.
