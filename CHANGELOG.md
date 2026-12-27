# Changelog

Notable changes for PeopleOps Kit. This project has not been published; the entry below describes the v0.1.0 pre-release candidate.

## [0.1.0] — Pre-release candidate (2026-12-28)

### Implemented and verified

- Dashboard summaries for active employees, open onboarding tasks, and missing or expired document records.
- Employee records with add, edit, profile view, search, status filtering, archive, and restore.
- Onboarding task creation and editing, due dates, completion, and progress tracking.
- Document records with editable status and expiry date; past expiry dates are presented as expired.
- Separate My Workspace and synthetic Sample Workspace browser storage.
- Schema-validated JSON restore through the file input, including confirmation before replacing records and rejection of an unsupported schema.
- JSON backup export and export-to-restore round-trip verified in Chrome 159 against the Sample Workspace: the downloaded file contained `schemaVersion: 1` with all three record arrays, and restoring the exact file after a UI change reproduced the pre-export records.
- Static Astro routes for Dashboard, Employees, Onboarding, Documents, and Workspace.
- `npm.cmd run check` completed with 0 errors, warnings, and hints; `npm.cmd run build` generated five static routes in `dist/`.
- Final release-readiness pass verified all 5 production routes over HTTP, all 5 screenshot assets, built asset references, relative documentation links, and the secret/personal-data/debug scan; `npm.cmd audit --json` continues to report 2 high and 3 moderate build-time advisories with no dependency changes applied.

### Hardened

- JSON backup download now attaches the temporary download link to the document before clicking it, revokes the object URL after a short delay, and reports "Backup download started." instead of claiming the download already completed.

### Known limitations

- JSON export and export-to-restore verification was completed in Chrome 159 only; My Workspace and other browsers were not manually verified. See [USER_GUIDE.md](./USER_GUIDE.md) for the checked steps.
- npm audit reports 2 high and 3 moderate findings in the build-time dependency chain. See [QA_REPORT.md](./QA_REPORT.md).
- Data is stored in browser LocalStorage, is not encrypted by the app, and is not synchronized.
- No automated test suite, authentication, backend, payroll, applicant tracking, or legal-compliance guarantee is included.

### Pending verification

- Complete cross-browser dialog, export, and restore review before a public release.
