# PeopleOps Kit

**HR Operations × Data × Technology**

> See who needs attention today, and what is missing for each person.

**Independent personal project · Role: Independent Project Owner & Builder**

PeopleOps Kit v0.1.0 is a browser-local, no-signup workspace for everyday People Operations. It brings employee master data, onboarding checklists, and document readiness into one focused toolkit.

Small teams and HR practitioners often manage these operational details across separate spreadsheets and checklists. PeopleOps Kit provides a focused view of people and follow-up work without becoming a full HRIS.

**For:** HR practitioners, small business owners, and HR students or beginners.

**Portfolio case study:** [Read the PeopleOps Kit case study](./PORTFOLIO_CASE_STUDY.md) — includes my role, product decisions, QA evidence, limitations, and AI-assisted development disclosure.

## At a glance

| Item | Detail |
|---|---|
| **Project** | Independent personal HR Tech project |
| **Role** | Independent Project Owner & Builder |
| **Status** | v0.1.0 pre-release candidate; not deployed |
| **Stack** | Astro 7, TypeScript strict mode, vanilla HTML/CSS, LocalStorage |
| **Verified** | 5 static routes; `npm run check` and `npm run build` pass; Chrome 159 Sample Workspace export/restore round-trip verified |
| **License** | Proprietary — all rights reserved; see [LICENSE](./LICENSE) |
| **AI assistance** | AI coding assistance was used under the project owner's direction. See the [portfolio case study](./PORTFOLIO_CASE_STUDY.md) for the division of responsibilities. |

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

### More screens

| Employees | Onboarding |
|---|---|
| ![Employee management table with fictional sample employees](./public/screenshots/employees.png) | ![Onboarding checklist with fictional sample tasks, due dates, and progress](./public/screenshots/onboarding.png) |
| **Documents** | **Workspace and data controls** |
| ![Document checklist with fictional sample statuses and expiry dates](./public/screenshots/documents.png) | ![Data and privacy page showing workspace and data controls](./public/screenshots/workspace.png) |

## Requirements

- Node.js `>=22.23.4` (see `engines` in `package.json`)
- npm

## Install and run locally

From the project directory:

```bash
npm install
npm run dev
```

Open the local URL printed by Astro (normally `http://localhost:4321`).

On Windows PowerShell, use `npm.cmd install` and `npm.cmd run dev` if the `npm` shim is unavailable.

## Check and production build

```bash
npm run check
npm run build
npm run preview
```

On Windows PowerShell, use `npm.cmd run check`, `npm.cmd run build`, and `npm.cmd run preview`.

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

**Verification summary:** A real Chrome 159 export and export-to-restore round-trip was completed on 2026-12-28 against the clean Sample Workspace. The downloaded JSON contained `schemaVersion: 1` with 3 employees, 4 onboarding tasks, and 4 documents. After a temporary employee was added through the UI, restoring the exact downloaded file reproduced the pre-export records and dashboard state. See [QA_REPORT.md](./QA_REPORT.md) for detailed evidence and the Playwright/download tooling caveat. Before relying on backups, keep a copy of a recent backup and periodically confirm that it opens as valid JSON with `schemaVersion: 1` and the expected records.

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

**Proprietary — all rights reserved.** No open-source license is granted. Do not assume permission to copy, modify, redistribute, or commercially use this project. The repository is available for portfolio review; no reuse, modification, or commercial permissions are granted. See [LICENSE](./LICENSE) for the full notice.

## Documentation

- [Portfolio case study](./PORTFOLIO_CASE_STUDY.md)
- [User guide](./USER_GUIDE.md)
- [Privacy](./PRIVACY.md)
- [QA report](./QA_REPORT.md)
- [Changelog](./CHANGELOG.md)
- [Screenshot capture plan](./SCREENSHOT_CAPTURE_PLAN.md)
- [License](./LICENSE)
- [AGENTS.md](./AGENTS.md) — development guidance for AI coding agents
