# Known issues

Defects found by this suite in the application under test. A scenario affected by a
known defect is tagged `@fixme` (reported as _fixme_, not silently skipped) and points here.
When the defect is fixed, remove the tag: the scenario must then pass unchanged.

| ID                                                                           | Area         | Status | Scenario                                                         |
| ---------------------------------------------------------------------------- | ------------ | ------ | ---------------------------------------------------------------- |
| [KI-001](#ki-001--house-number-lost-at-registration)                         | Registration | Open   | `features/auth/registration.feature` — address stored completely |
| [KI-002](#ki-002--cart-remove-control-has-no-accessible-name)                | Cart / a11y  | Open   | Worked around in `src/components/CartLine.ts`                    |
| [KI-003](#ki-003--embedded-category-shape-differs-between-product-endpoints) | API contract | Open   | Tolerated in `src/api/schemas/product.schema.ts`                 |

---

## KI-001 — House number lost at registration

- **Found:** 2026-12-19, by `The address entered at registration is stored completely`
- **Severity:** Major — customer address data silently lost (impacts invoicing / delivery)
- **GitHub issue:** [#1](https://github.com/achaouch/agentic-playwright-bdd/issues/1)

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

---

## KI-002 — Cart "remove" control has no accessible name

- **Found:** 2026-12-19, while modelling the cart (`CartLine` component)
- **Severity:** Major for accessibility (WCAG 2.2 — 4.1.2 Name, Role, Value)
- **GitHub issue:** [#2](https://github.com/achaouch/agentic-playwright-bdd/issues/2)

The control removing a cart line is an `<a class="btn btn-danger">` with no `href`, no text,
no `aria-label` and no `data-test`. Assistive technologies announce nothing (no role, no
name), and keyboard users cannot reach it (an anchor without `href` is not focusable).

**Impact on the suite:** it is the only element targeted with a CSS selector, an explicit,
commented exception to the locator policy. Expected fix: a `<button>` with
`aria-label="Remove <product>"` (and a `data-test`), after which the locator becomes
`getByRole('button', { name: /remove/i })`.

---

## KI-003 — Embedded category shape differs between product endpoints

- **Found:** 2026-12-19, by the zod contract validation of the catalog oracle
- **Severity:** Minor — API consistency / contract
- **GitHub issue:** [#3](https://github.com/achaouch/agentic-playwright-bdd/issues/3)

The same product embeds its `category` differently depending on the endpoint:

| Endpoint                  | `id` | `name` | `slug` | `parent_id` |
| ------------------------- | :--: | :----: | :----: | :---------: |
| `GET /products/{id}`      |  ✓   |   ✓    |   ✓    |      ✓      |
| `GET /products`           |  ✓   |   ✓    |   ✓    |      —      |
| `GET /products/search?q=` |  ✓   |   ✓    |   —    |      —      |

The OpenAPI document describes a single shape. Clients relying on `slug` (e.g. to build
category links) break on search results. The schema tolerates both fields as optional and
documents why, rather than weakening the whole product contract.

---

## KI-004 — Bot challenge on `/auth/*` pages of the hosted demo (CI only)

- **Found:** 2026-12-19, first CI run on GitHub Actions
- **Type:** Environment constraint — not a defect of the application under test
- **GitHub issue:** [#4](https://github.com/achaouch/agentic-playwright-bdd/issues/4)

### Observation

On GitHub-hosted runners, every navigation to `/auth/login` or `/auth/register` of
`practicesoftwaretesting.com` is answered with a Cloudflare Turnstile page
("Performing security verification — Verify you are human"). Evidence from the CI report:
the failing screenshots show the challenge, and no API call failed (the API, and the setup
project authenticating through it, work on the same runners). Locally, no challenge is shown.

### Decision

- The challenge is **not bypassed**: circumventing a third party's bot protection is not an
  acceptable testing practice.
- Scenarios opening `/auth/*` carry `@auth-form`. A declared environment constraint
  (`src/config/constraints.ts`) skips them **visibly** — the report shows the reason — only
  when running on CI against the hosted demo. They still run locally and against a
  self-hosted Toolshop (`TEST_ENV=local`).
- Authentication remains covered on CI by the API scenarios and by the API-based sessions
  (`@as-*` personas), which exercise the same backend without the login form.

### Exit plan

Run the full suite on CI against a self-hosted Toolshop started with the official
`docker compose` setup (planned with the nightly workflow), where no challenge applies.
