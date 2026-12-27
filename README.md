# PeopleOps Kit

**HR Operations × Data × Technology**

> See who needs attention today, and what is missing for each person.

PeopleOps Kit v0.1.0 is a private, no-signup workspace for everyday People Operations. It brings employee master data, onboarding checklists, and document readiness into one browser-local toolkit.

Small teams and HR practitioners often manage these operational details across separate spreadsheets and checklists. PeopleOps Kit provides a focused view of people and follow-up work without becoming a full HRIS.

**For:** HR practitioners, small business owners, and HR students or beginners.

**Release status:** Pre-release. JSON export and the export-to-restore round-trip have been verified in Chrome for the Sample Workspace. This project has not been published or deployed.

This is not a payroll system, applicant tracking system, or employee self-service portal.

## Features

- Dashboard for active people, open onboarding tasks, and missing or expired documents
- Employee master data: add, edit, view, search, filter, archive, and restore
- Onboarding task checklist with due dates, completion, and progress
- Document checklist with Missing, Received, Verified, and Expired statuses
- Separate My Workspace and fictional Sample Workspace
- Browser-local persistence and schema-versioned JSON backup/restore
- Responsive desktop and mobile navigation

## Screenshots

These genuine screenshots show the built application with fictional Sample Workspace data. Each was captured from the same 1227 × 1032 desktop page viewport.

### Dashboard

![PeopleOps Kit dashboard with sample workspace metrics and upcoming dates](./public/screenshots/dashboard.png)

### Employee management

![Employee management table with fictional sample employees](./public/screenshots/employees.png)

### Onboarding tracker

![Onboarding checklist with fictional sample tasks, due dates, and progress](./public/screenshots/onboarding.png)

### Document checklist

![Document checklist with fictional sample statuses and expiry dates](./public/screenshots/documents.png)

### Workspace selection

![Data and privacy page showing separate workspace selection controls](./public/screenshots/workspace.png)

See [SCREENSHOT_CAPTURE_PLAN.md](./SCREENSHOT_CAPTURE_PLAN.md) for safe capture guidance.

## Requirements

- Node.js `>=22.23.4` (see `engines` in `package.json`)
- npm

## Install and run locally

From the project directory in Windows PowerShell:

```powershell
npm.cmd install
npm.cmd run dev
```

Open the local URL printed by Astro (normally `http://localhost:4321`).

## Check and production build

```powershell
npm.cmd run check
npm.cmd run build
npm.cmd run preview
```

`npm run build` creates a static site in `dist/`. The current Astro configuration uses static output and does not require a server adapter. Cloudflare Pages can serve this output with `dist` as its build directory; no deployment has been performed.

## Workspaces

The app starts with fictional Sample Workspace data. Use **Data & privacy** → **Use My Workspace** to switch to a separate, initially empty workspace. Use the same controls to switch back to Sample Workspace. Their records are stored separately in the browser.

## Privacy architecture

Application records remain in browser LocalStorage in the current browser profile. My Workspace and Sample Workspace are stored separately. The app has no account, backend, database, synchronization, analytics, or tracking. LocalStorage is not encrypted by this app, and browser site-data clearing can delete records.

Sample records are synthetic. Avoid entering sensitive personal, financial, health, or other restricted information. JSON backup files are unencrypted. PeopleOps Kit makes no legal-compliance or enterprise-security guarantee.

See [PRIVACY.md](./PRIVACY.md) for the full privacy description.

## Backup and restore

On **Data & privacy**:

1. Choose the workspace you want to back up.
2. Select **Download JSON backup**. The export contains `schemaVersion` and the employees, onboarding tasks, and documents for the selected workspace.
3. To restore, choose **Restore from backup**, select a PeopleOps Kit JSON file, and review the confirmation before replacing the selected workspace.

Restore validates the schema and records before replacing data. Unsupported or invalid files are rejected. Import files are limited to 5 MB. Restore requires confirmation and replaces records in the selected workspace. Keep backups in a secure location: the JSON file is not encrypted.

**Verification note:** A real Chrome 159 export and export-to-restore round-trip was completed on 2026-12-28 against the clean Sample Workspace. The downloaded file was valid JSON with `schemaVersion: 1` and the `employees`, `onboardingTasks`, and `documents` arrays (3 employees, 4 onboarding tasks, 4 documents). A temporary employee was then added through the Employees screen, the exact downloaded file was restored through **Restore from backup**, and the restored records matched the pre-export baseline; the employee table and dashboard also showed the restored state. The earlier Playwright environment did not capture any browser download event, including a basic control download; this verification used Chrome 159 directly. Cross-browser export and restore have not been manually verified. Before relying on backups, keep a copy of a recent backup and periodically confirm that it opens as valid JSON with `schemaVersion: 1` and the expected records.

## Technology

- Astro 7, TypeScript strict mode, vanilla TypeScript, HTML, and CSS
- Browser LocalStorage; no backend or external database
- Static output intended for static hosting

## Security and known limitations

- The current dependency audit reports **2 high and 3 moderate findings** in the build-time Astro → SVGO → css-select → css-what/domutils chain. These findings are not confirmed exploitable application vulnerabilities; the project is not security-clean. Details are in [QA_REPORT.md](./QA_REPORT.md).
- JSON export and export-to-restore verification has been completed in Chrome 159 only; other browsers have not been manually verified, and backups remain unencrypted.
- Browser storage is local, unsynchronized, and not encrypted by the app. Clearing site data can erase records.
- There is no automated test suite. Cross-browser dialog and accessibility audits have not been completed.

## License and reuse

**Proprietary — all rights reserved.** No open-source license is granted. Do not assume permission to copy, modify, redistribute, or commercially use this project. See [LICENSE](./LICENSE) for the full notice.

## Documentation

- [User guide](./USER_GUIDE.md)
- [Privacy](./PRIVACY.md)
- [QA report](./QA_REPORT.md)
- [Screenshot capture plan](./SCREENSHOT_CAPTURE_PLAN.md)
- [Changelog](./CHANGELOG.md)
