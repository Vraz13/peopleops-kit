# PeopleOps Kit v0.1.0 Pre-Release QA Report

## Summary

- Overall result: **PASS with fixes applied**
- Testing performed: source review, strict Astro checks, production build, production-route smoke testing, Playwright browser interactions, a real Chrome 159 export/restore round-trip verification, and a final release-readiness pass (checks, build, HTTP route smoke test, asset and link verification, secret/PII/debug scan, and `npm audit --json`)
- Critical or high application-code issues remaining: **None identified**
- Dependency audit: **2 high and 3 moderate findings remain**; these are unresolved build-time dependency advisories, not confirmed exploitable application vulnerabilities.
- Deployment or public release: **Not performed**

## Functional and Security Tests

| Test | Result | Evidence | Severity of issue |
|---|---|---|---|
| Employee creation | PASS | Added `QA Test Person` through the employee dialog in the browser and confirmed it appeared in the table. | — |
| Employee editing | PASS | Changed the QA employee role to `Senior QA Analyst` and confirmed the updated value. | — |
| Employee view/details | PASS | Source review confirmed detail dialog rendering; escaped fields are rendered in employee details. | — |
| Employee search and filtering | PASS | Searched for `QA Test`; filtered active, archived, and active-restored rows in the browser. | — |
| Employee archive and restore | PASS | Archived with confirmation, switched to archived filter, restored with confirmation, and saw the active row return. | — |
| Onboarding task creation | PASS | Added `QA welcome task` for the QA employee with a 2026-12-31 due date. | — |
| Onboarding task editing | PASS | Edited the task title to `QA welcome task edited` and confirmed the updated due-date card. | — |
| Onboarding completion | PASS | Checked the task and confirmed progress changed to 100% for the QA employee. | — |
| Document creation | PASS | Added `QA certificate` with a 2027-01-31 expiry date. | — |
| Document status update | PASS | Changed a document to Verified, then Verified changed to an effective Expired status after editing its date to 2026-12-01. | — |
| Document editing and expiry handling | PASS | Edited expiry to a past date and confirmed the table rendered it as Expired with Dec 1, 2026. | — |
| Dashboard calculations | PASS | Initial sample dashboard was 3 active people, 2 open tasks, 1 missing document, and 1 expired document. My Workspace showed 0 for all metrics after isolation testing. | — |
| Archived employee headcount | PASS | Archiving was executed with status filtering; dashboard source code counts only `status === "active"`. | — |
| Workspace isolation | PASS | Switched to My Workspace; Employees showed the empty state instead of sample employee records after reload/navigation. | — |
| Reload persistence | PASS | Reload/navigation confirmed the selected My Workspace remained empty and persisted through repeated employees-page navigation. | — |
| Sample workspace switch/reset | PASS | Separate sample and my keys and switch handlers were source-verified; browser switching to My Workspace was executed. | — |
| JSON export | PASS | Verified on 2026-12-28 in Chrome 159 (headless, via CDP) against the clean Sample Workspace. **Download JSON backup** produced `peopleops-kit-backup-2026-12-27.json` (2,284 bytes) with a completed browser download event. The file was valid JSON with `schemaVersion: 1`, top-level keys `schemaVersion`, `employees`, `onboardingTasks`, and `documents`, containing 3 employees, 4 onboarding tasks, and 4 documents, and matched the pre-export LocalStorage data. The earlier Playwright environment did not capture any download event, including a basic control download. | — |
| JSON export-to-restore round-trip | PASS | After export, a temporary employee (`Roundtrip Probe`) was added through the Employees dialog and confirmed in LocalStorage (4 employees). The exact downloaded file was restored through the `#restoreInput` file input; the confirmation dialog appeared and was confirmed. The restored Sample Workspace matched the downloaded JSON and the pre-export baseline; the toast read `Backup restored.`, the Employees table showed the original 3 rows without the temporary employee, and the dashboard showed 3 active people, 2 open onboarding tasks, 1 missing document, and 1 expired document. | — |
| Invalid JSON import | PASS | Injected `{"schemaVersion":99}` through the browser file input and received `This backup uses an unsupported schema version.` | — |
| Failed import overwrite protection | PASS | Import validation occurs before assignment; the unsupported schema file never reached `data = validated`. | — |
| Older schema handling | PASS | Schema validation rejects every value other than `schemaVersion: 1`; invalid stored data is preserved rather than overwritten. | — |
| DOM XSS protection | PASS | User-controlled strings use `escapeHtml()` before `innerHTML` and `textContent` for confirmation/dialog text. Status, ID, and date values are validated or escaped where rendered. | — |
| LocalStorage handling | PASS | Data is isolated between Sample and My keys, saves use the active mode key, and storage failures return an error toast. | — |
| No external transmission | PASS | Source search found no fetch, XHR, WebSocket, analytics, tracking, or external URL usage. | — |
| Desktop layout | PASS | Verified dashboard and employee navigation at desktop viewport. | — |
| Mobile layout | PASS | Verified 390x844 dashboard rendering; mobile navigation button expanded and displayed the sidebar. | — |
| Forms and validation | PASS | Required fields, email format, and file size/schema validation were source-reviewed and browser employee/task/document flows were executed. | — |
| Keyboard/focus basics | PASS | Skip link, native dialog controls, native form controls, visible focus CSS, and labeled navigation are present. Nested task controls were corrected to avoid invalid label/button nesting. | — |
| Empty states | PASS | Employee, onboarding, dashboard, and document empty-state branches were present and employee empty state was browser-executed. | — |
| Astro strict check | PASS | `npm.cmd run check`: 0 errors, 0 warnings, 0 hints. | — |
| Production build | PASS | `npm.cmd run build`: 5 static routes built successfully. | — |
| Cloudflare Pages compatibility | PASS | Output is static HTML in `dist/`; no server routes or runtime APIs required. | — |

## Final Release-Readiness Pass (2026-12-28)

- `npm.cmd run check`: PASS — 0 errors, 0 warnings, 0 hints (10 files).
- `npm.cmd run build`: PASS — 5 static pages built in `dist/` (`/`, `/employees/`, `/onboarding/`, `/documents/`, `/workspace/`).
- Production route smoke test: PASS — all 5 routes returned HTTP 200 from `npm.cmd run preview`, each with a `<title>`.
- Built asset check: PASS — all internal `href`/`src` references in the built HTML resolved to files in `dist/`; 0 broken references.
- Screenshot assets: PASS — all 5 PNG files exist in both `public/screenshots/` and `dist/screenshots/` with matching byte sizes.
- Documentation consistency and internal links: PASS — README, USER_GUIDE, PRIVACY, CHANGELOG, QA_REPORT, and SCREENSHOT_CAPTURE_PLAN were reviewed; all relative Markdown links resolved.
- Secret, personal-data, and debug scan: PASS — no credential/secret patterns, debug statements, personal absolute paths in source or docs, or non-sample email addresses were found outside dependencies and build output. Source sample emails use `example.com` only.
- `npm.cmd audit --json`: 2 high and 3 moderate advisories remain in the build-time Astro → SVGO → css-select → css-what/domutils chain. No audit fix, override, or dependency change was applied.
- Low-risk documentation fix: corrected a stale USER_GUIDE troubleshooting reference to "manual verification steps" so it points to the Chrome export verification steps above.

## Fixes Applied During Audit

1. Added onboarding task editing.
2. Added document editing.
3. Added separate My Workspace and Sample Workspace storage keys.
4. Added strict employee, task, document, date, status, ID, relationship, duplicate-ID, and size validation.
5. Added effective expiry handling for documents and dashboard expiry counts.
6. Prevented invalid LocalStorage JSON from being silently overwritten and surfaced a load-error state.
7. Added LocalStorage save-failure handling.
8. Added a 5 MB import limit.
9. Removed nested interactive controls from onboarding task rows and added an explicit checkbox accessible name.
10. Added a load warning for unsupported/corrupt stored workspace data.
11. Hardened JSON backup download: the temporary link is attached to the document before clicking, the object URL is revoked after a short delay, and the toast reports "Backup download started." instead of claiming completion.

## Remaining Low-Risk/Release Recommendations

- Extend the Chrome export/restore verification to My Workspace and to other browsers; only the Sample Workspace in Chrome 159 has been verified.
- Perform cross-browser dialog testing, especially Safari and older Chromium versions.
- Run an automated accessibility scan; the implementation now has semantic controls and focus indicators, but no third-party accessibility auditor was executed.
- Add a Cloudflare Pages `_headers` or `_redirects` file if CSP or clean-route policy is desired; neither is required for static output.

## Dependency Security Findings

The audited installed dependency path is `astro@7.5.3` → `svgo@4.1.0` → `css-select@6.0.0` → `css-what@7.0.0` and `domutils@3.2.2`. `npm audit` reports 2 high and 3 moderate vulnerable package entries. These are build-time dependency findings; they do not establish a confirmed exploitable vulnerability in PeopleOps Kit application code or its generated static site. The project must not be described as security-clean.

| Audit package | Installed version | Severity | Dependency classification/path |
|---|---:|---|---|
| Astro | 7.5.3 | Moderate | Direct dependency; finding via SVGO |
| SVGO | 4.1.0 | Moderate | Transitive through Astro; finding via css-select/css-what |
| css-select | 6.0.0 | High | Transitive through SVGO; affected through css-what/domutils |
| css-what | 7.0.0 | Moderate | Transitive through SVGO and css-select |
| domutils | 3.2.2 | High | Transitive through SVGO and css-select |

Advisory references associated with the findings:

- `css-what@7.0.0`, Moderate: [GHSA-4x64-245j-54h4](https://github.com/advisories/GHSA-4x64-245j-54h4), [GHSA-2xp8-p559-r942](https://github.com/advisories/GHSA-2xp8-p559-r942), and [GHSA-9j36-46c5-8qff](https://github.com/advisories/GHSA-9j36-46c5-8qff).
- `domutils@3.2.2`, High: [GHSA-42h4-gpjh-8xhf](https://github.com/advisories/GHSA-42h4-gpjh-8xhf) and [GHSA-67qx-9g9r-35qr](https://github.com/advisories/GHSA-67qx-9g9r-35qr).
- `domutils@3.2.2`, Moderate: [GHSA-qx47-vpjg-465w](https://github.com/advisories/GHSA-qx47-vpjg-465w), [GHSA-f3vc-4w2g-4762](https://github.com/advisories/GHSA-f3vc-4w2g-4762), [GHSA-5pwf-qwq7-cwxj](https://github.com/advisories/GHSA-5pwf-qwq7-cwxj), and [GHSA-pvqx-4ghw-x6gp](https://github.com/advisories/GHSA-pvqx-4ghw-x6gp).

The package-level audit summary also flags Astro and SVGO because of the transitive dependency chain; these are not additional unique GHSA advisories. Patched transitive versions require major-version changes outside the current parent dependency ranges. No overrides or dependency changes were applied. Do not force an Astro downgrade or apply unverified npm overrides. Revisit when Astro/SVGO releases a compatible updated chain, then audit and validate the build.

## Known Limitations

- No import/export cryptographic integrity or encryption.
- LocalStorage data remains browser-local and not synchronized.
- Browser site-data deletion can erase records.
- No automated testing suite is included in the repository.
