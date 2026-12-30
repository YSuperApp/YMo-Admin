# Withdrawal list processing

## Objective / acceptance
Pending requests show Accept and Reject directly in desktop rows and mobile cards. Reject opens a centered popup with the driver/amount, mandatory reason, cancel and confirm. Empty/whitespace reason cannot submit; failed requests keep the popup and reason. Accept stays on the list, updates the row immediately and leaves only Details, without a success banner. Other statuses show only Details. Prevent duplicate submissions while an action is pending. Retain existing BE transitions and authorization.

Details remain a dedicated page. Proof upload/confirmation is on the left, VietQR on the right with registered bank information below it; mobile stacks the columns. Rename the completion action to “Xác nhận chuyển khoản”. Enable it only after a proof is successfully persisted and a bank exists. Successful completion shows the confirmed state without a payable QR. No new BE/schema/dependencies or automatic transfers.

Large-screen refinement: for the processing handler, the left column contains a compact request summary above the proof/confirmation card; the QR/bank card starts at the top of the right column, aligned with the summary. Small screens retain a single column. Verify with existing behavior tests and desktop/mobile layout inspection.

Visual reference refinement: match the user-supplied blue withdrawal detail mockup: compact wallet heading, pale blue background accents, blue amount banner, icon metadata, amber Processing pill, soft bordered cards, a dashed proof drop zone, and right-hand QR with bank rows and copy buttons. Support actual image drag/drop and keyboard file selection. Keep the real QR matrix and its quiet zone unobscured. Preserve upload validation, handler authorization, proof-required completion and all existing terminal states. No new dependencies, BE changes or generated design reference needed; the supplied screenshot is the reference.

## Plan / files
1. Add focused behavioral tests for list actions, rejection modal validation/failure and upload-gated confirmation.
2. Extend `use-admin-withdrawals` with an immediate row update that invalidates older in-flight fetches and refreshes the current filter; wire workspace actions and the existing `DetailPanel` modal.
3. Reorder the two detail columns and update confirmation labels. Preserve registered bank/proof API inputs.
4. Run Node tests, `npm run typecheck`, `npm run lint`, `npm run build:web`; inspect desktop/mobile actual-component fixtures. Update handoff. No commit/deployment in this task.

## Conventions / boundaries
Use existing compact TableButton/DetailPanel, local React state and the existing session-authenticated withdrawal APIs. Keep neutral card colors and existing status badges; use pending/busy labels and accessible field names. Changes are limited to withdrawals UI/hook/tests/docs. No production requests or money transfers in validation.
