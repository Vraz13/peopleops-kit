# PeopleOps Kit v0.1.0 — Portfolio Case Study

> **Recruiter summary:**
> - **Project:** Independent HR Operations portfolio project — a browser-local People Operations toolkit.
> - **Role:** Independent Project Owner & Builder; AI coding assistance was used under my direction and is disclosed in Section 9.
> - **Status:** v0.1.0 pre-release candidate; not deployed. Verified checks and limitations are documented in Sections 7–8.

**Independent personal project · Role: Independent Project Owner & Builder · Evidence date: 2026-12-28**

> A browser-local People Operations toolkit for seeing who needs attention today and what is missing for each person.

**Project status:** Independent project, version-controlled with Git. Current status: v0.1.0 pre-release candidate; not deployed or used in production. No adoption, time-saving, ROI, or business-impact figures are claimed.

---

## 1. Project overview and executive summary

PeopleOps Kit is a browser-local, no-signup workspace for everyday HR operations. It brings employee master data, onboarding checklists, and document readiness into one focused application aimed at HR practitioners, small business owners, and HR students or beginners.

The application focuses on a practical operational question: **who needs attention today, and what is missing for each person?** A dashboard summarizes active people, open onboarding tasks, missing documents, and expired documents. Supporting screens let a user maintain employee records, track onboarding tasks and due dates, and manage document checklist status and expiry dates.

The project is deliberately not a full HRIS, payroll system, applicant tracking system, or employee self-service portal. It is a focused front-end implementation of a People Operations workflow, built with Astro, TypeScript, and browser LocalStorage, with schema-validated JSON backup and restore.

**Verified at a glance**

| Item | Verified result |
|---|---|
| Application build | 5 static routes generated successfully in `dist/` |
| Static checks | `npm.cmd run check`: 0 errors, 0 warnings, 0 hints |
| Production route smoke test | All 5 routes returned HTTP 200 from the local preview server |
| Export/restore round-trip | PASS in Chrome 159 against the clean Sample Workspace |
| Privacy model | Browser-local only; no account, backend, database, synchronization, analytics, or tracking |
| Release status | v0.1.0 pre-release candidate; not deployed |

See [README.md](./README.md), [QA_REPORT.md](./QA_REPORT.md), and [CHANGELOG.md](./CHANGELOG.md) for the repository's full project documentation.

---

## 2. The HR operations problems this application addresses

HR operations work often spans spreadsheets, checklists, and follow-up messages that are maintained separately. PeopleOps Kit addresses the following operational problems without claiming to solve every HRIS requirement:

- **Scattered people data and follow-up work.** Employee details, onboarding progress, and document readiness are kept in one workspace instead of separate lists.
- **Unclear daily priorities.** The dashboard turns records into a short attention view: active headcount, open onboarding tasks, missing documents, expired documents, people needing attention, and upcoming task dates.
- **Onboarding visibility.** Task checklists show due dates, completion state, progress, and overdue indicators per active employee.
- **Document readiness tracking.** Document records track checklist status and expiry dates, including effective Expired status when an expiry date is in the past.
- **Simple, safe workspace separation.** A fictional Sample Workspace supports exploration and demos, while My Workspace is a separate, initially empty browser-local workspace.
- **Backup ownership.** Users can export and restore schema-versioned JSON backups without an account or backend, with validation and confirmation before replacement.

The tool is intentionally a lightweight operational aid, not an enterprise HR platform. It does not claim legal compliance, payroll processing, recruitment workflow support, or document file management.

---

## 3. Product objectives and design principles

### Objectives

1. Make the most important People Operations follow-ups visible on one dashboard.
2. Support essential employee, onboarding, and document checklist workflows with minimal setup.
3. Keep the product usable without accounts, servers, or external services.
4. Protect the browser-local privacy model through clear boundaries and honest documentation.
5. Treat data validation and backup integrity as first-class product concerns.
6. Keep the codebase small, static, and easy to reason about.

### Design principles

- **Browser-local by design.** Records stay in the current browser profile's LocalStorage, with separate storage keys for Sample Workspace and My Workspace.
- **No account or signup friction.** The app can be opened and used immediately.
- **Simple, familiar UI patterns.** Native dialogs, forms, selectors, filters, and semantic HTML controls are used throughout.
- **Validate before replacing data.** Import validation runs before workspace assignment; invalid files do not overwrite existing records.
- **Show, do not overstate.** The interface and documentation distinguish what is verified from what remains untested or limited.
- **Fictional sample data only.** Built-in sample records are synthetic and use `example.com` email addresses.
- **Responsive layout.** Desktop and mobile navigation are supported.

---

## 4. Features and user workflows

All items in this section are **implemented in v0.1.0**. Future ideas are separated in Section 10.

### Dashboard

- Displays active people, open onboarding tasks, missing documents, and expired documents.
- Shows an attention list for people with open tasks or document issues, with overdue indicators.
- Lists upcoming tasks and their due dates.
- Verified calculation: the clean Sample Workspace dashboard shows 3 active people, 2 open onboarding tasks, 1 missing document, and 1 expired document.

### Employees

- View and maintain employee master data: name, work email, role, department, location, start date, status, and optional notes.
- Add and edit employees through a dialog.
- Open an employee profile view with onboarding progress and verified-document count.
- Search by name, role, department, or location; filter by Active, Archived, or all statuses.
- Archive and restore employees with confirmation dialogs.

### Onboarding

- View active employees and their onboarding task cards.
- Add a task with an employee, title, and due date.
- Edit task details.
- Check or uncheck tasks to complete or reopen them; progress updates automatically.
- Delete tasks only after confirmation.
- Filter cards by employee.
- Overdue tasks are indicated when their due date is before the current date.

### Documents

- Add a document record for an active employee with a document name, status, and optional expiry date.
- Statuses: Missing, Received, Verified, and Expired.
- Edit the employee, document name, status, or expiry date.
- Change status directly in the table.
- Filter by status or employee.
- Delete document records only after confirmation.
- Past expiry dates are shown with effective Expired status even when the saved status differs.
- The app tracks checklist status and expiry date only; it does not upload or store document files.

### Workspaces and data controls

- Separate fictional **Sample Workspace** and **My Workspace** storage entries.
- Switch workspaces from **Data & privacy**; the app reloads with the selected workspace.
- Reset the Sample Workspace to its original synthetic records after confirmation; this does not reset My Workspace.

### JSON backup and restore

- **Download JSON backup** exports the selected workspace as `schemaVersion: 1` JSON containing `employees`, `onboardingTasks`, and `documents`.
- **Restore from backup** reads a JSON file, enforces a 5 MB limit, validates schema and records, asks for confirmation, and then replaces the selected workspace.
- Invalid or unsupported imports are rejected without replacing existing records.
- A local-storage load failure surfaces a warning state rather than silently overwriting corrupt or unsupported stored data.
- Storage save failures surface an error toast.

### Optional operational safeguards

- HTML escaping for user-controlled content rendered into the DOM.
- Status, ID, date, relationship, and duplicate-ID validation on imports.
- Empty states across the employee, onboarding, dashboard, and document views.

---

## 5. Technology stack and architecture

### Technology stack

| Layer | Choice |
|---|---|
| Framework | Astro 7 (installed `astro@7.5.3`; static output) |
| Language | TypeScript strict mode |
| UI | Vanilla TypeScript, HTML, and CSS |
| Persistence | Browser LocalStorage |
| Backend / database | None |
| Runtime requirement | Node.js `>=22.23.4` (per `package.json` engines) |
| Build output | Static HTML/CSS/JS in `dist/` |

No server adapter is required. The static output is intended for static hosting; Cloudflare Pages compatibility was noted from the static `dist/` output, but no deployment has been performed.

### Repository architecture

| Path | Responsibility |
|---|---|
| `src/data/store.ts` | Data types, storage keys, sample data, workspace load/save/switch/reset, schema validation |
| `src/scripts/app.ts` | Page rendering, form handling, filtering, dialogs, dashboard calculations, backup/restore behavior |
| `src/layouts/Layout.astro` | Shared page shell, metadata, navigation, skip link, status region, confirm dialog |
| `src/pages/index.astro` | Dashboard route |
| `src/pages/employees.astro` | Employees route and dialogs |
| `src/pages/onboarding.astro` | Onboarding route and dialogs |
| `src/pages/documents.astro` | Documents route and dialogs |
| `src/pages/workspace.astro` | Data & privacy and backup/restore controls |
| `src/styles/global.css` | Shared styling and responsive navigation |
| `public/` | Favicon and five genuine sample-data screenshots |
| `dist/` | Generated static build output; excluded from Git |

### Key architectural characteristics

- **Static routing:** five pages built as static routes: `/`, `/employees/`, `/onboarding/`, `/documents/`, and `/workspace/`.
- **Single browser-side data layer:** workspace state is loaded and saved through `src/data/store.ts`; no network calls are made.
- **Strict import boundary:** `validateWorkspace()` checks the schema version and every record before restored data can replace active state.
- **Defensive rendering:** user-controlled values are escaped before HTML interpolation; IDs and statuses are validated or escaped where rendered.
- **No external transmission:** source review found no fetch, XHR, WebSocket, analytics, tracking, or external URL usage in application source.

---

## 6. Data structure, validation, and privacy approach

### Data structure

The workspace JSON format is:

```json
{
  "schemaVersion": 1,
  "employees": [],
  "onboardingTasks": [],
  "documents": []
}
```

| Record | Fields |
|---|---|
| Employee | `id`, `name`, `email`, `role`, `department`, `location`, `startDate`, `status` (`active` or `archived`), `notes` |
| Onboarding task | `id`, `employeeId`, `title`, `dueDate`, `completed` |
| Document | `id`, `employeeId`, `name`, `status` (`missing`, `received`, `verified`, `expired`), `expiryDate` |

### Validation implemented

- Required top-level object with `schemaVersion: 1`.
- `employees`, `onboardingTasks`, and `documents` must all be arrays.
- Record count limits: up to 10,000 employees, 100,000 onboarding tasks, and 100,000 documents.
- Employee fields must have the expected types and status; `id` and `name` must be non-empty; `startDate` must be a valid required date; email must match a basic email format; duplicate employee IDs are rejected.
- Onboarding tasks must reference an existing employee; `id` and `title` must be non-empty; `dueDate` must be a valid date when present; `completed` must be boolean; duplicate task IDs are rejected.
- Documents must reference an existing employee; `id` and `name` must be non-empty; `status` must be one of the four allowed values; `expiryDate` must be a valid date when present; duplicate document IDs are rejected.
- Import files are limited to 5 MB.
- Restore requires user confirmation before replacing the selected workspace.

### Privacy approach

- Records are stored in browser LocalStorage for the current site and browser profile.
- My Workspace and Sample Workspace use separate storage keys; editing or resetting one workspace does not intentionally replace the other.
- No account, backend, database, synchronization, analytics, tracking, or application server is used.
- LocalStorage is **not encrypted by the app**; browser site-data clearing can erase records.
- JSON backup files are ordinary, unencrypted files and should be stored securely.
- Sample records are synthetic and use `example.com` email addresses. Users are advised not to enter sensitive personal, financial, health, or other restricted information.
- The app does not claim encryption, enterprise security, legal compliance, or legal-compliance guarantees.

See [PRIVACY.md](./PRIVACY.md) for the full privacy description.

---

## 7. Backup and restore verification results

The following results were verified on **2026-12-28** in **Chrome 159** (headless, driven through Chrome DevTools Protocol) using a fresh temporary browser profile and the clean Sample Workspace. The test left no artifacts in the repository.

| Check | Result | Evidence |
|---|---|---|
| Export download | PASS | **Download JSON backup** produced a completed browser download event: `peopleops-kit-backup-2026-12-27.json`, 2,284 bytes |
| Exported JSON structure | PASS | Valid JSON; `schemaVersion: 1`; top-level keys `schemaVersion`, `employees`, `onboardingTasks`, `documents` |
| Exported record counts | PASS | 3 employees, 4 onboarding tasks, 4 documents; file matched pre-export LocalStorage data |
| Pre-restore mutation | PASS | Added `Roundtrip Probe` through the real Employees dialog; LocalStorage then held 4 employees |
| Restore exact downloaded file | PASS | Used the `#restoreInput` file input; confirmation dialog appeared and was confirmed |
| Restoration integrity | PASS | Restored Sample Workspace was deep-equal to both the downloaded JSON and the pre-export baseline |
| UI after restore | PASS | Toast read `Backup restored.`; Employees table showed the original 3 rows without `Roundtrip Probe`; dashboard showed 3 active people, 2 open onboarding tasks, 1 missing document, 1 expired document |
| Unsupported schema import | PASS | `{"schemaVersion":99}` was rejected with `This backup uses an unsupported schema version.`; existing data was not replaced |
| Download hardening | PASS | Temporary link is appended to the document, object URL revocation is delayed, and the toast reports `Backup download started.`; full round-trip re-verified |

**Important environment note:** The integrated Playwright environment used for earlier QA did not emit a download event even for a basic DOM-attached control download. That was an environment limitation, not a failure of the application's export code. The full export/restore verification was therefore performed directly in Chrome 159.

**Coverage limitation:** Export/restore verification was completed for the **Sample Workspace in Chrome 159 only**. My Workspace and other browsers were not manually verified, although they use the same code path.

---

## 8. QA and release-readiness evidence

### Release-readiness checks

| Check | Result |
|---|---|
| `npm.cmd run check` | PASS — 0 errors, 0 warnings, 0 hints (10 files) |
| `npm.cmd run build` | PASS — 5 static pages built successfully |
| Production route smoke test | PASS — `/`, `/employees/`, `/onboarding/`, `/documents/`, `/workspace/` all returned HTTP 200 with a `<title>` |
| Screenshot assets | PASS — all 5 PNGs exist in `public/screenshots/` and `dist/screenshots/` with matching byte sizes |
| Built asset references | PASS — 0 broken internal `href`/`src` references in built HTML |
| Documentation links | PASS — 0 broken relative Markdown links across project documentation |
| Secret / PII / debug scan | PASS — no credential patterns, debug statements, personal absolute paths in source/docs, or non-sample email addresses found |
| Final verification after documentation updates | PASS — check and build re-run successfully |

### Functional and security QA performed

The earlier QA audit recorded PASS results for:

- Employee creation, editing, detail view, search, filtering, archive, and restore.
- Onboarding task creation, editing, completion, and progress updates.
- Document creation, status updates, editing, expiry handling, and effective Expired status.
- Dashboard calculations and archived-employee headcount behavior.
- Workspace isolation, reload persistence, and Sample Workspace switching.
- Invalid JSON import rejection and failed-import overwrite protection.
- Older/unsupported schema handling and LocalStorage failure handling.
- DOM XSS protection through escaping and validated/escaped values.
- No external transmission in application source.
- Desktop and mobile layout checks, including the 390 × 844 mobile viewport.
- Form validation, keyboard/focus basics, and empty states.

### Known findings and limitations from QA

- **Dependency audit:** `npm.cmd audit --json` reports **2 high and 3 moderate** package findings in the build-time dependency chain:
  - `astro@7.5.3` → `svgo@4.1.0` → `css-select@6.0.0` → `css-what@7.0.0` and `domutils@3.2.2`.
  - These are build-time dependency advisories; they are not confirmed exploitable application vulnerabilities, and the project must not be described as security-clean.
  - Patched transitive versions require major-version changes outside current parent ranges. No audit fix, override, downgrade, or dependency change was applied.
- **No automated test suite** is included in the repository; the QA evidence comes from manual/source review, browser-based verification, and release-readiness checks.
- **Cross-browser export/restore and dialog verification** has not been completed beyond Chrome 159.
- **Automated accessibility scan** has not been run.
- **No deployment:** The project is a local pre-release candidate; no production usage, user adoption, or business outcomes are claimed.

Full details are in [QA_REPORT.md](./QA_REPORT.md) and [USER_GUIDE.md](./USER_GUIDE.md).

---

## 9. My role, contributions, and technical skills demonstrated

**Role:** Independent Project Owner & Builder.

**Responsibilities and AI-assisted development:** This is an independent personal project. I owned product direction, HR workflow design, requirements and acceptance criteria, implementation supervision, QA validation, and documentation oversight. AI coding assistance was used to help generate and edit code, write and run verification scripts, and draft documentation. I reviewed the outputs, approved scope and changes, and made the final release decisions.

### Division of responsibilities

| Area | My responsibility | AI coding assistance |
|---|---|---|
| Product direction | Set the product vision, scope, priorities, and release decisions | Suggested implementation options and drafted supporting text for review |
| HR workflow design | Defined the dashboard, employee, onboarding, document, and workspace workflows around HR operations needs | Helped translate workflow descriptions into UI structure and copy |
| Requirements | Defined functional requirements, validation rules, privacy boundaries, and acceptance criteria | Helped document requirements and identify edge cases for review |
| Implementation supervision | Directed the build, reviewed code changes, and approved the final implementation | Generated and edited code, styling, and supporting configuration under my direction |
| QA validation | Defined the validation scope, reviewed evidence, and accepted documented results and limitations | Helped write and run verification scripts and compile check results |
| Documentation | Set documentation standards and approved the final content | Drafted and edited documentation, including this case study, for my review |

### Contributions

- **Product definition:** Scoped the project as a focused People Operations toolkit, explicitly excluding payroll, applicant tracking, and employee self-service to keep the solution small and clear.
- **Workflow and UX design:** Defined the dashboard, employee, onboarding, document, and data/privacy workflows around everyday HR operations tasks.
- **Requirements and validation design:** Specified the `schemaVersion: 1` workspace structure and the required import validation, relationship checks, duplicate-ID checks, date checks, size limits, and confirmation before restore.
- **Implementation supervision:** Directed the build of the static Astro application with TypeScript, vanilla DOM rendering, responsive CSS, native dialogs, escaping, and browser-local persistence; reviewed and approved the resulting code changes.
- **Backup/restore validation:** Directed the Chrome download and export-to-restore round-trip verification, reviewed the results, and approved the download hardening and documented limitations.
- **QA validation:** Defined the verification scope, reviewed strict checks, production build, route smoke tests, asset and link verification, secret/PII/debug scans, and dependency audit findings.
- **Documentation:** Set the documentation structure and standards for the README, user guide, privacy notice, QA report, changelog, screenshot capture guidance, and this case study, with AI drafting support reviewed and approved before release.

### Technical and professional skills demonstrated

| Skill area | Evidence in this project |
|---|---|
| HR operations process thinking | Dashboard attention model; onboarding and document readiness workflows |
| Data modeling and data quality | Typed workspace schema; strict validation of fields, dates, references, and duplicates |
| Frontend engineering | Astro 7, TypeScript strict mode, vanilla TypeScript/HTML/CSS, responsive navigation, native dialogs |
| Privacy-aware design | LocalStorage-only architecture; separate workspaces; no tracking or external transmission; clear privacy limits |
| Backup and data portability | Schema-versioned JSON export; validated restore; confirmation before replacement; browser-level round-trip verification |
| QA and release discipline | Static checks, production build, route smoke tests, asset/link checks, secret scanning, dependency audit review |
| Technical communication | Recruiter-friendly documentation, explicit limitations, and evidence-based reporting |

This is an independent personal project and not an official product of any employer or organization.

---

## 10. Current limitations and future roadmap

### Current limitations (verified or explicitly documented)

- **Release stage:** v0.1.0 pre-release candidate; not deployed; no production usage or adoption data.
- **Storage:** LocalStorage is browser-local, unsynchronized, and not encrypted by the app; clearing site data can delete records.
- **Backups:** JSON backup files are unencrypted and have no cryptographic integrity guarantees.
- **Scope:** Not a payroll, applicant tracking, employee self-service, or legal-compliance product.
- **Document handling:** Tracks checklist status and expiry date only; does not upload or store document files.
- **Dependency advisories:** 2 high and 3 moderate build-time dependency findings remain; the project is not security-clean.
- **Test coverage:** No automated test suite is included.
- **Verification coverage:** Export/restore was verified in Chrome 159 for Sample Workspace only; My Workspace and other browsers remain unverified. Cross-browser dialog and automated accessibility verification are also outstanding.
- **Hosting hardening:** Optional Cloudflare Pages `_headers` or `_redirects` files have not been added.

### Future roadmap (not implemented — for consideration only)

The following are potential next steps, not existing features or commitments:

- **Automated regression testing:** Add unit tests for the validation and storage layer and browser end-to-end tests for critical workflows so verified behavior is protected against regressions.
- **Accessibility improvements:** Run an automated accessibility scan and address findings, alongside manual keyboard and focus checks.
- **Cross-browser verification:** Verify dialog, export, and restore behavior in additional browsers and confirm My Workspace backup/restore coverage.
- **Dependency maintenance:** Revisit the Astro/SVGO dependency chain when compatible advisory fixes are available and re-validate the build, without applying unsafe downgrades or forced overrides.

---

## 11. Suggested portfolio presentation and demo walkthrough

### Portfolio presentation

- **Lead with the problem:** "HR operations teams often track employee data, onboarding steps, and document readiness across separate spreadsheets and checklists. I built a focused browser-local toolkit to make today's follow-ups visible."
- **Show the product, not just the code:** Use the five genuine screenshots embedded below: dashboard, employees, onboarding, documents, and workspace and data controls.
- **Show the engineering judgment:** Highlight schema validation, backup/restore verification, explicit privacy boundaries, and honest treatment of unresolved dependency findings.
- **Use evidence, not invented metrics:** Present the verified evidence table from Sections 7 and 8. Do not claim adoption, hours saved, ROI, or production reliability.
- **Make the limits part of the story:** Explain that the tool is deliberately static and browser-local, and describe what would be required for multi-user or production use.
- **Suggested artifacts:** This case study, [README.md](./README.md), [QA_REPORT.md](./QA_REPORT.md), [PRIVACY.md](./PRIVACY.md), and the five screenshots embedded below.

### Product screenshots

The five images below are genuine captures of the built application using fictional Sample Workspace data, shown at a 1227 × 1032 desktop viewport. They illustrate the product interface; they are not evidence of test execution.

#### Dashboard

![PeopleOps Kit dashboard with sample workspace metrics, attention list, and upcoming dates](./public/screenshots/dashboard.png)

#### Employees

![Employee management table with fictional sample employees, search, and status filters](./public/screenshots/employees.png)

#### Onboarding

![Onboarding checklist with fictional sample tasks, due dates, and progress](./public/screenshots/onboarding.png)

#### Documents

![Document checklist with fictional sample statuses and expiry dates](./public/screenshots/documents.png)

#### Workspace and data controls

![Data and privacy page showing workspace and data controls](./public/screenshots/workspace.png)

### Suggested 5-minute demo walkthrough

1. **Open the dashboard.** Show the four summary metrics, the attention list, and upcoming dates using the fictional Sample Workspace. Point out that the clean sample state has 3 active people, 2 open onboarding tasks, 1 missing document, and 1 expired document.
2. **Employees.** Search and filter the sample employees. Open a profile. Add a temporary test employee (with clearly fictional details), edit it, then archive and restore it to show confirmation behavior.
3. **Onboarding.** Add a task, edit its title or due date, complete it, and show the progress change; demonstrate the overdue indicator where applicable.
4. **Documents.** Add a document record, change status, and set a past expiry date to show effective Expired status.
5. **Workspaces.** Use **Data & privacy** → **Use My Workspace** to show that the separate workspace starts empty, then switch back to Sample Workspace.
6. **Backup and restore.** From **Data & privacy**, click **Download JSON backup**, open the downloaded file in a text editor, and confirm `schemaVersion: 1` with the three record arrays. Add a temporary employee, restore the exact backup file, confirm the replacement dialog, and show that the temporary record is gone and the original records return.
7. **Close with architecture and evidence.** Explain the static Astro/TypeScript architecture, browser LocalStorage model, validation rules, and the QA results in [QA_REPORT.md](./QA_REPORT.md). Call out Chrome-only verification and the open dependency advisories as documented limitations.

### Audience-specific talking points

| Audience | Emphasize |
|---|---|
| HR Operations and HR Services recruiters | Daily attention view; onboarding and document checklist workflows; clear user-facing language; synthetic sample data for safe demos |
| HRIS and People Technology teams | Schema-versioned data model; strict validation and reference checks; static architecture; backup/restore behavior |
| People Analytics recruiters | Data definitions and relationships; dashboard metric calculations; data-quality checks and documented limits |
| HR Digital Transformation hiring managers | Problem framing; scope discipline; privacy-by-design; QA and release-readiness evidence; honest limitations and roadmap |

---

**License:** Proprietary — all rights reserved. No permission to use, copy, modify, distribute, or commercially exploit this project is granted without prior written permission. See [LICENSE](./LICENSE) for the full notice.

*Prepared as an independent personal project case study. All results reflect repository documentation and checks performed as of 2026-12-28. No production, adoption, or business-impact claims are made.*
