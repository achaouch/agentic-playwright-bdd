# Known issues

Defects found by this suite in the application under test. A scenario affected by a
known defect is tagged `@fixme` (reported as _fixme_, not silently skipped) and points here.
When the defect is fixed, remove the tag: the scenario must then pass unchanged.

| ID                                                   | Area         | Status | Scenario                                                         |
| ---------------------------------------------------- | ------------ | ------ | ---------------------------------------------------------------- |
| [KI-001](#ki-001--house-number-lost-at-registration) | Registration | Open   | `features/auth/registration.feature` — address stored completely |

---

## KI-001 — House number lost at registration

- **Found:** 2026-12-19, by `The address entered at registration is stored completely`
- **Severity:** Major — customer address data silently lost (impacts invoicing / delivery)
- **GitHub issue:** _to be opened when the repository is published_

### Steps to reproduce

1. Open `/auth/register` and fill every field, including **House number**.
2. Submit: the account is created and the visitor is redirected to the sign-in page.
3. Sign in and read the profile (`GET /users/me`).

### Expected

`address.house_number` holds the value entered in the form.

### Actual

`address.house_number` is `null`. The `POST /users/register` payload sent by the form
contains no `house_number` key, although the API accepts and stores it when provided
(verified with a direct API call).

```diff
  "address": {
    "street": "Steuber Canyon",
-   "house_number": "4584",
+   "house_number": null,
    "city": "Vickychester",
```
