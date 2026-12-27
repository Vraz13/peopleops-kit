# Privacy

PeopleOps Kit is designed as a private, browser-local workspace. This page describes its current behavior; it is not a privacy policy for a hosted service and does not make legal-compliance guarantees.

## Where data is stored

Employee, onboarding, document, and workspace records are stored in the browser's LocalStorage for the current site. My Workspace and Sample Workspace use separate browser storage entries. The app does not have an account, backend, external database, or synchronization service.

LocalStorage is **not encrypted by this application**. Anyone with access to the same browser profile may be able to access its stored data. Clearing browser site data, changing browser profiles, or using a different browser can make records unavailable or delete them.

## Network, analytics, and tracking

The application source does not send workspace records to an application server or third-party service. There is no application analytics or tracking code. The app has no synchronization feature.

This does not describe network activity of the user's browser, operating system, hosting provider, or optional browser extensions. Hosting the static site publicly does not make the browser records private from someone using the same device and profile.

## Sample data and appropriate use

Sample Workspace contains synthetic example records. Do not replace these examples with real individuals' details unless you have independently assessed whether this tool is appropriate for that use.

Do not store national identification numbers, bank details, salary, health data, religion, or other sensitive or restricted personal data in this MVP. Notes and backup files can contain whatever a user enters, so avoid sensitive content there as well.

JSON backup files are ordinary, unencrypted files. Store and transfer them carefully; anyone who obtains a backup may be able to read its contents.

## Security and legal limitations

PeopleOps Kit does not claim encryption, enterprise-grade security, or compliance with any law or regulation. Users are responsible for their browser/device security, backup handling, retention, and determining whether the tool is suitable for their situation.
