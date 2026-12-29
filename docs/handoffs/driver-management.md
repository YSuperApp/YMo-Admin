# Driver management and office intake

## Saved-file popup preview

- FileField links now open `DriverFilePreview` inside the current page across intake and management. Existing private API/auth checks remain; `officeFile` accepts an optional AbortSignal. No backend change or new package.
- Images: JPEG/PNG/WebP, fit-to-frame and 50–300% zoom with internal scrolling. PDFs: typed blob in the browser's embedded PDF viewer. Explicit download, loading/error/retry and close/Escape/backdrop controls. Header signatures determine supported type, so generic storage MIME works and HTML/SVG/unsupported content is never embedded.
- Closing/unmounting/retrying aborts pending reads and revokes generated blob URLs. Uses one named native modal, a non-focusable backdrop, visible close button and focus restoration to the source link.
- Verified three format/fit/layout tests, existing access/editor regressions, typecheck/lint/static export. Synthetic read-only browser tests verified image decoding from generic MIME, zoom, PDF `application/pdf` embedded content, unchanged page/tab count, Escape focus restoration, close during slow fetch, unsupported-file error and 320px layout without focus/console warnings. Only synthetic/local test assets were used.

## Management driver detail redesign

- Management rows now open `DriverDetail`; office drafts retain `DriverEditor`. Detail matches the supplied reference: breadcrumb/title actions, identity hero, actual account badge, seven horizontal tabs, 3×2 personal fields, 2×2 activity metrics and account-action rail; stacks and scrolls on narrow screens.
- Tabs: general, vehicle, private papers + saved contract text/printing, account/wallet, separate activity-history and completed-trip tabs, internal notes. Document/vehicle review cards are removed from detail as requested; account actions remain in the sidebar. Summary uses actual backend data; phone is unavailable in the existing schema. Full driver UUID can be copied; bank data shows only masked last-four metadata.
- Header update and note writing require `drivers.review`. Update dialog preserves identity matching and account status. Account active/suspended/locked changes require confirmation and existing eligibility/session rules. Notes are staff-only, append-only, carry author/time and are persisted through the existing admin audit store, not browser storage.
- API additions are in `admin-driver-details.ts`; restart/update BE before using summary, notes, profile update or history. No new DB migration/package. Intake/create/activation workflow and existing file access policy remain intact.
- Validated typecheck/lint/static export; date/age (Vietnam birthday boundary), separate account/document status mapping, native-view text regression tests and existing table/editor regressions. Backend suite passed 32 related tests plus successful-write HTTP verification.
- Synthetic browser on localhost:8103 verified profile update, note save/display, confirmed lock and badge update, activity/profile/notes history, both trip statuses, desktop layout and narrow display without console errors. Private file data and native system print dialog retain prior manual smoke-check limitations. Test data/servers are local only; no real account/database was modified.

## Management table redesign

- Compact blue/white table matching the provided reference: horizontal dropdown filters, reset, create link, row selection, account badges, vehicle/plate/area/date columns, view/review/more actions, page size and numbered paging. Intake and its draft-only workflow remain separate. The create link requires office-registration permission; review controls keep their existing permissions.
- New helpers/components: `driver-management`, `driver-table-controls`, `driver-table-model`. Mobile uses an internal horizontal table scroller and wrapping toolbar/footer. Header account text is bounded on narrow screens; no document overflow at 320 CSS px.
- BE changes: optional `operatingArea` list filter, private `avatarUrl`, `seatCount`, nullable `joinedAt` metadata and `GET /api/admin/drivers/operating-areas` (view permission). Joining dates are fetched in one bounded bulk query from first office activation audits. Unknown dates remain a dash; the model has no driver phone field. No new DB migration or package. Restart/update BE for the added metadata/filter endpoint.
- Excel produces real XLSX (stored ZIP + SpreadsheetML inline-string cells), without a new dependency or executable user formulas. Export selected rows on the current page, or all filtered rows up to 10,000. Shows progress/error, aborts on unmount/filter change; more than 10,000 requires narrowing filters.
- Verified typecheck/lint/web export; four table helper/layout tests plus existing model/access/editor regressions; nine BE office tests including area filtering, metadata, view-only permission and creator denial. Python ZIP/XML parsers independently verified the generated XLSX structure.
- Synthetic browser checks on localhost:8103: dropdown filtering + page size, reset, numbered navigation, selection and two-row XLSX download, empty search, private record/papers navigation and narrow layout. No console warnings/errors on the tested table page. Test fixture data and exports remain local/ignored.

## Account states revision

- Management filter is exactly Tất cả / Đang hoạt động (3) / Đình chỉ (5) / Bị khóa (6). Account action choices and badges share those labels; profile/list decoders accept the new locked state. The backend management query excludes incomplete registrations.
- Unfinished office registrations display as Bản nháp, including legacy onboarding values 0/1/2/4. Internal numeric meanings are preserved for compatibility with existing driver clients; these are not account filter options.
- The Locked state is a real backend state, not a renamed rejected application. Requires BE migration `20261229090100_AddLockedDriverStatus` (`scripts/driver-account-status.sql`). No live migration was applied.
- Account reviewers can restore an account through the existing eligibility-checked Active action. Document/vehicle controls are unavailable while locked. Typecheck/lint, web export, model/access/native-view regression tests pass.
- Synthetic browser check on localhost:8103 verified exactly four account filter choices, management excluding the draft, the Locked filter returning only the locked record and the detail badge showing Bị khóa. The temporary fixture server was stopped after verification.

- Separate `/drivers` and `/driver-registration` routes. Shared presentation lives in `src/features/drivers`; navigation, login landing and API access follow independent `drivers.view` / `drivers.office.register` permissions. Staff can hold either permission alone.
- Management supports actual paginated search/status/vehicle filters, existing records/private file previews and document/vehicle/driver review controls through existing individually protected APIs. Every state mutation asks for explicit UI confirmation.
- Registration supports normalized driver email/account creation, four form steps, draft save/resume, owned private uploads, editable prepared contract/print, signed scan and staff confirmation. On activation the BE approves records atomically and leaves the driver offline.
- Existing model fields are mapped directly; password is cleared after account creation and is never saved in browser storage or printed. File uploads use multipart with browser boundaries and authenticated cookies. Exact prepared contract text is persisted with the existing contract JSONB data.
- Contract has explicit blanks for company and negotiated terms. Complete/review before printing and attach the signed scan. Printing/file selection are browser-only.
- BE dependency: apply `20261229090000_AddDriverOfficeRegistrationPermission` (or the reviewed idempotent SQL), then explicitly grant the registration permission to intended employee roles. No real DB/environment credentials were changed.
- Validation: typecheck/lint; static web export; six focused model/access/transport tests. Browser tests on synthetic local API verified creator-only navigation/denied management access, creation, draft save/reopen, contract template, viewer-only management navigation and read-only detail without creation controls, and a 390px form without document horizontal overflow or console warnings. Backend HTTP tests verify actual upload/read and full activation.
- Browser automation could not upload the local fixture because the DevTools file tool rejected its workspace path; native date-picker automation also did not set dates. Those browser interactions and the system print dialog still need manual smoke checks. No claim of full browser end-to-end activation.
- Local commands: `node --experimental-strip-types tests/driver-management.test.mjs`; `node --experimental-transform-types tests/driver-access.test.mjs`; `npm run typecheck`; `npm run lint`; `npm run build:web`.
- Fixed a development-mode `Unexpected text node` warning in the editor footer: an inline space between conditional buttons became a raw child of a React Native View. `node tests/driver-editor-render.test.mjs` renders the actual footer JSX with React Native Web in all four steps and both read-only/editable modes. It fails before the fix and passes afterwards; typecheck and lint pass.

- Detail navigation: History shows only administrative activity; Trips is a separate top-level tab. Removed the two header history shortcuts and the nested history/trips buttons as requested.
# Driver trip history list

Driver detail Trips renders `driver-trip-list.tsx`, following the supplied trip-list reference: time/service header, route left, status and fare right, distance/payment/date footer and row separators. Vehicle type, seats and payment come from the existing driver-history response; unknown values remain unknown. No horizontal table or backend change. Existing paginated fetch/error/loading/empty states remain.

Trips pagination is always visible after loading, including zero/one-page results. Footer shows the visible range/total, current page, numbered page buttons and Previous/Next with boundary disabling. Uses the API page size, shared bounded `paginationItems`, and wraps controls on narrow screens; each page selection requests the existing server-paginated endpoint.

# Create-account screen redesign

`driver-create-account.tsx` replaces only DriverEditor's initial new-account presentation. Breadcrumb, user-plus title, white card, two-column icon fields, independent password visibility, policy hint and Cancel/Create footer match the reference. Below 700px fields stack. Existing create validation (12 characters/72 UTF-8 bytes), register permission, duplicate-submit guard and post-create draft editing remain. Onboarding stays staff-managed. No backend/dependency change. Verified typecheck, lint, static export, editor/detail/model regressions and synthetic browser: independent visibility, empty-form validation, successful create into draft, desktop 2-column and 320px 1-column without horizontal overflow; no console warnings/errors.

# Intake profile redesign

`driver-intake-ui.tsx` supplies the blue draft-editor header/breadcrumb/status, four numbered steps with descriptions (2×2 on small screens) and footer styling. `driver-personal-profile.tsx` supplies the two-column name/DOB/gender/area form, gender radios, portrait tile/help and existing private-file popup. Area remains an editable field using existing stored values; no invented area list/API. Portrait upload restricts JPG/PNG/WebP to 5 MB; other papers retain 10 MB. `Field` gained optional icon/required props without changing other callers. Footer now offers back to list, save draft, previous/next. Existing save/dirty confirmation/review/contract/activation logic remains.

Verified typecheck/lint/export, editor navigation and native-text regressions. Synthetic create-only account: profile edit/gender survive step changes, save and reopening; 320px has no overflow and steps wrap 2×2. Browser file-picker checks were blocked by the browser tool's workspace path restriction; no real files/data were uploaded.

# Compact forms and date picker

Vehicle type and car seat count use the opt-in `Choices radio` presentation, matching the gender controls (blue selected border/background and circular indicator). Existing vehicle/seat values, motorcycle seat reset and read-only behavior remain unchanged; other Choices callers retain their prior presentation.

Shared `Field date` now uses `driver-date-field.tsx`: dd/mm/yyyy display with an anchored Modal calendar, Monday-first days, month/year grids, today/clear/close, outside press and explicit web Escape listener. Calendar placement clamps within the viewport; small-height viewports scroll the popup. Store ISO date-only strings unchanged. `driver-date-model.ts` validates dates without timezone conversion and generates 42-day grids/month navigation within years 1–9999. `driver-date.test.mjs` covers leap dates, invalid days, grid alignment and month/year limits.

Driver inputs/buttons reduced to 38px, shared cards to 16px padding/12px gaps, contract textarea to 240px; intake header/steps/personal portrait spacing also compacted. Browser checks with synthetic registration-only account confirmed DOB change, month/year selection, contract date 29/12/2026, save/reopen and 320px containment. Typecheck, lint, static export and focused date/editor/native-layout tests pass. No backend or schema change.

# Registration draft list redesign

Table presentation now matches DriverManagement column proportions, row/header heights, typography, vehicle icons and horizontal action menu. Removed the Contact column; remaining columns are driver, vehicle, area, draft status, update time and actions. Keep update time semantics for incomplete registrations (they have not joined as active drivers).

`driver-registration.tsx` now owns intake-list fetching/presentation; workspace only switches list/editor/detail. Reference blue/white hero reuses existing car/bike assets, search/create card, selectable draft table, unavailable-phone label, vehicle/area/draft/audit update columns, area filter, refresh and numbered 10/20/50 pagination. Table scrolls inside its card on narrow screens. Eye opens existing office editor with `forceReadOnly`; pencil continues entry; menu opens papers/contract. New office-only areas endpoint preserves create/view permission separation. Backend draft endpoint accepts pageSize/operatingArea and returns updatedAt from create/save audit (no schema change). No phone data is invented. API and UI metadata retain missing-value placeholders.

Verified 12 scoped backend office service/HTTP tests, typecheck/lint/export and native-layout/editor regressions. Synthetic create-only account verified read-only fields/no save button, paging 10→20, page navigation, exact area filter reset to page 1 and 320px containment with horizontal table scroll. No production data or permissions changed.
