# Driver management

Implement the accepted office workflow in YMo-BE/docs/specs/admin-driver-office-registration.md. Staff create the driver's real account, profile and vehicle papers, prepare/edit/print a contract, upload the signed version and confirm immediate activation. Add paginated Drivers management, detail and a four-step editor to the existing admin navigation. Permission gates and private uploads reuse the database-backed admin session. No production data changes or deployment. Verify model/template behavior, typecheck/lint/web export and local synthetic browser flow.
# Module separation

## Registration list redesign

Replace only the intake list with the supplied blue/white reference: vehicle illustration header, search/create card and draft table with avatar/name/email, unavailable-phone label, vehicle, area, draft badge, audit-backed update time and view/edit/menu actions. Include selection, real draft-area filter, refresh, 10/20/50 page size and numbered server pagination. View opens the existing office endpoint in forced read-only mode; edit continues onboarding; menu opens papers/contract. Keep `drivers.office.register` independent of management permissions. Extend office-drafts with pageSize/operatingArea and add an office-draft-only areas endpoint, plus nullable list updatedAt from existing create/save audit records. No schema change or invented phone/date data. Verify scoped backend HTTP tests, frontend regression/typecheck/lint/export and synthetic desktop/mobile filters/pagination/actions.

## Inline saved-file preview

All FileField saved-file links open an in-page modal instead of a new browser tab. Fetch private bytes with the existing authenticated API, recognize JPEG/PNG/WebP/PDF signatures, preview images with fit/zoom and PDFs in an embedded browser viewer. Include loading/error/retry, close/Escape/backdrop and optional explicit download. Abort pending reads and revoke blob URLs on close/unmount/retry. Keep unsupported content out of the embedded viewer. No dependency or backend change. Verify format/fit helpers, typecheck/lint/export, and synthetic image/PDF popup behavior without changing page URL or tab count.

## Create-account presentation


Restyle only the new-account screen to the supplied reference: breadcrumb, user-plus title, white bordered account card, two-column required name/email/password/confirmation fields, field icons and independent password visibility controls, policy hint and right-aligned Cancel/Create buttons. Stack fields on narrow screens. Preserve the current 12-character/72-byte policy, register permission, server errors, duplicate-submit guard and transition into the staff-managed draft editor. Do not replace the office onboarding flow with driver self-registration. Verify typecheck, lint, editor regression, static export and synthetic browser checks for responsive layout/password controls/create/cancel.

## Intake profile presentation

All shared driver date fields display dd/mm/yyyy with a compact anchored calendar popup, month/year selection, today/clear/close, outside-click/Escape dismissal and viewport containment. Persist existing ISO date-only values unchanged. Test leap-year/invalid-date handling and month/year boundaries. Compact the editor page/steps/card spacing, shared driver inputs to 38px, buttons and contract text area without changing save/activation rules. Verify keyboard/selection, contract signing and personal DOB on desktop/mobile using synthetic data.

Use the supplied intake-profile reference for the draft editor: breadcrumb and profile title/status, numbered four-step strip with descriptions and a blue selected step, two-column personal form with required labels/icons, gender radios, dedicated portrait upload with photo guidance, and a bordered bottom action row (back to list, save draft, next/previous). Preserve dirty-exit confirmation, draft save, remaining vehicle/papers/contract forms, read-only permissions and confirmed activation. Portraits accept JPEG/PNG/WebP up to 5 MB; other documents retain 10 MB. Keep private-file preview. Stack/wrap controls on narrow screens without page overflow. Verify navigation/render regressions, typecheck/lint/export and synthetic browser save/step/leave behavior.


## Driver detail redesign

The Trips tab follows the supplied compact trip-list reference: time/service above pickup/destination, status and fare aligned right, distance/payment/date below and dividers between trips. Read existing vehicleType/seatCount/payment fields without inventing values. Preserve numbered server pagination and loading/error/empty states. Rows wrap on small screens without horizontal scrolling. Verify typecheck/lint/detail regressions.

Rebuild management detail to the supplied blue/white reference, keeping intake editor separate. Breadcrumb + title/actions; identity summary and existing account badge; seven tabs (general, vehicle, documents, account/wallet, activity history, trips, notes); responsive main content and right overview/account-action cards. Use actual profile ID, identity DOB/gender/area, aggregate rating, accepted trip assignments, stored session duration, wallet and first activation date. Phone is unavailable and must not be invented.

Plan: add authenticated read summary/history/notes APIs and identity-safe profile update under existing `drivers.review`; append internal notes and audit review actions through existing audit storage (no schema/package); preserve account eligibility/session fencing and private file previews. Then build detail models, tab content, update dialog and confirmed account actions; wire management rows to detail while keeping draft editor unchanged. Verify DB/HTTP permissions/updates/notes/metrics, frontend date/format/render tests, typecheck/lint/export and synthetic desktop/mobile interactions. No live DB changes or commit.

## Table redesign

Reference: user's compact blue/white management table. Use a horizontal search/status/vehicle/area toolbar with reset and permission-gated navigation to intake; selected-row checkboxes, name/avatar/email, vehicle/plate, area, account badge, real joining date and row actions; page size and numbered pagination; actual Excel download. Keep account states 3/5/6 and intake separated. No invented phone numbers, photos or dates: the current driver model has no phone field; joining date comes from the first office-activation audit, and legacy unknown dates display a dash. Private avatars use authenticated file reads. Add backward-compatible API metadata/area filtering, no DB migration or dependency.

Plan: extend/test list metadata and area filter; build/test pagination and safe XLSX export helpers; replace management presentation while retaining the existing shell/intake/editor; run typecheck/lint/export and synthetic desktop/mobile browser tests. Native/keyboard controls and loading/empty/error states must remain usable. Export selected current-page rows, or all filtered rows up to 10,000 with explicit progress/errors and cancellation on unmount.

Management `/drivers` requires `drivers.view`: list, search, filters, private record read; review controls require their existing separate permissions. Creation `/driver-registration` requires independent `drivers.office.register`: new account, incomplete office registrations, profile/vehicle/papers/contract and confirmed activation. No create controls in management. Sidebar and login landing respect these independent permissions.
