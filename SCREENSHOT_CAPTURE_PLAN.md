# Screenshot Capture Plan

The five screenshots listed below have been captured from the built application using fictional Sample Workspace data. They are genuine page-viewport captures, not mockups, and do not serve as evidence for application tests.

## Data and privacy guardrails

- Use the built-in fictional Sample Workspace only.
- Confirm that sample data is loaded before capturing; do not use My Workspace if it contains user-entered records.
- Do not enter or display real employee, employer, customer, contact, or confidential information.
- Do not show LocalStorage contents, browser profile details, file paths, downloads, credentials, or environment configuration.
- Close dialogs and transient notifications unless a specific interaction is the subject of a capture.
- Review each image at full size before adding it to the repository.

## Capture setup

- Captures were made in Chrome from the local production preview with Sample Workspace selected.
- All five page images are 1227 × 1032 pixels, captured at 90% browser zoom for a consistent desktop presentation.
- Chrome DevTools' page screenshot command captured only the application viewport; browser chrome and other tabs are not part of the images.
- Save any replacement captures under `public/screenshots/` using the filenames below, and review each image at full size before replacing it.

## Planned captures

| Filename | Page and intended content | Review points |
|---|---|---|
| `public/screenshots/dashboard.png` | Dashboard attention overview with synthetic sample metrics, attention list, and upcoming dates. | Sample Workspace is selected; records are fictional. |
| `public/screenshots/employees.png` | Employee list with search/filter controls and fictional sample people. | No edit dialog; sample emails use `example.com`. |
| `public/screenshots/onboarding.png` | Onboarding cards showing task checklists, due dates, and progress. | Only the included fictional sample tasks are shown. |
| `public/screenshots/documents.png` | Document checklist with statuses and expiry dates. | Checklist metadata only; no document files are uploaded or shown. |
| `public/screenshots/workspace.png` | Data & privacy page with workspace selection controls. | The separate Sample/My workspace controls are visible; no stored record contents are shown. |

## README integration

The README references all five images with descriptive alt text. Do not describe a screenshot as evidence for a test unless that test was actually performed.
