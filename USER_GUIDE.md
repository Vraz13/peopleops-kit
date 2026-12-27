# PeopleOps Kit User Guide

PeopleOps Kit is a small browser-local toolkit for keeping track of employee master data, onboarding tasks, and document checklist status.

## Getting started

1. Start the app locally using the commands in [README.md](./README.md).
2. The first workspace is the fictional Sample Workspace.
3. Use the sidebar to open Dashboard, Employees, Onboarding, Documents, or Sample workspace (Data & privacy).
4. Use **Data & privacy** to switch between workspaces or manage backups.

The app stores records in this browser. No account is needed. See [PRIVACY.md](./PRIVACY.md) before entering any real information.

## My Workspace and Sample Workspace

- **Sample Workspace** starts with fictional example employees, tasks, and documents. It is useful for exploring the app.
- **My Workspace** is a separate workspace, initially empty.
- Open **Data & privacy** and select **Use My Workspace** or **Use Sample Workspace**. The app reloads with the selected workspace.
- Editing or resetting one workspace does not intentionally replace records in the other workspace.
- **Reset to sample data** replaces the Sample Workspace records after confirmation. It does not reset My Workspace.

## Employee management

Open **Employees** to:

- Add an employee with name, work email, role, department, location, start date, and optional notes.
- Search by name, role, department, or location.
- Filter Active, Archived, or all records.
- Open an employee name to view profile details, onboarding progress, and verified-document count.
- Edit an employee, or archive/restore them. Archive and restore require confirmation.

Employee names and other records are user-entered content. Avoid adding sensitive personal data.

## Onboarding management

Open **Onboarding** to see active employees and their task checklist:

- Select **Add task** to assign a title and due date to an active employee.
- Use **Edit** to update the employee, title, or due date.
- Check or uncheck a task to complete or reopen it. Progress updates automatically.
- Use the delete control to remove a task; deletion requires confirmation.
- Filter the cards by employee.

Overdue tasks are indicated when their due date is before the current date.

## Document management

Open **Documents** to review document records:

- Add a document name for an active employee, choose Missing, Received, Verified, or Expired, and optionally set an expiry date.
- Change status in the table or use **Edit** to change employee, name, status, or expiry date.
- Filter by status or employee.
- Delete a document record only after confirming the action.

Past expiry dates are shown with effective Expired status, even if the saved status was different. The app tracks checklist status and expiry date only; it does not upload or store document files.

## JSON backup and restore

From **Data & privacy**:

1. Select the workspace you intend to export.
2. Click **Download JSON backup**.
3. Keep the resulting JSON file in a secure location. It is not encrypted and contains the records in that workspace.
4. To restore, click **Restore from backup** and choose the JSON file.
5. Review the confirmation. Confirming replaces all current employees, onboarding tasks, and documents in the selected workspace.

Imports are limited to 5 MB and validated for schema version, record fields, dates, IDs, and employee references before replacement. Invalid imports should leave existing workspace data unchanged. Restore only backups you trust.

### Chrome export verification

The earlier Playwright-based run did not capture the app's JSON download or a basic test download. The Chrome screenshot downloads are separate and do not verify the JSON export. On 2026-12-28 the flow was verified directly in Chrome 159 against the clean Sample Workspace:

1. The exported file downloaded successfully and was valid JSON with `schemaVersion: 1` and `employees`, `onboardingTasks`, and `documents` arrays (3 employees, 4 onboarding tasks, 4 documents).
2. A temporary employee was added through the Employees screen.
3. The exact downloaded file was restored through **Restore from backup** and confirmed. The restored records matched the pre-export records, the temporary employee was gone, and the employee table and dashboard showed the restored state.

This verification covered the Sample Workspace in Chrome only; My Workspace and other browsers were not manually verified. You can repeat the same steps with your own workspace and known records before relying on a backup.

## Troubleshooting

- **My records are missing:** Check that you are in the correct workspace and browser profile. Check whether browser site data was cleared. Avoid resetting or restoring until you have checked for a backup.
- **An import is rejected:** Confirm it is a PeopleOps Kit backup with `schemaVersion: 1`, valid records and references, and a file size under 5 MB.
- **Storage cannot save:** Browser storage may be unavailable or full. Preserve any remaining records and try exporting a backup before clearing site data.
- **The download is not visible:** Check Chrome's download list and download settings. If the file still does not appear, do not assume a backup was created; retry after checking browser permissions or repeat the Chrome export verification steps above.
- **Sample data returned after a load error:** Do not assume the stored records were repaired. The app may display sample fallback data when stored data cannot be validated; do not overwrite browser storage until you have investigated and preserved the existing data.
