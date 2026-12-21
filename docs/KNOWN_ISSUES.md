# Known issues

Defects found by this suite in the application under test. A scenario affected by a
known defect is tagged `@fixme` (reported as _fixme_, not silently skipped) and points here.
When the defect is fixed, remove the tag: the scenario must then pass unchanged. Every
`@fixme` scenario was run once without the tag to confirm that it fails for the documented
reason, and that its steps will pass once the defect is fixed.

Known accessibility violations are not `@fixme`: the audit keeps running and fails on any
new violation, while known ones are listed in the report of each scenario
(`src/a11y/knownViolations.ts`). Remove an entry once its issue is fixed.

| ID                                                                                   | Area           | Status | Scenario                                                            |
| ------------------------------------------------------------------------------------ | -------------- | ------ | ------------------------------------------------------------------- |
| [KI-001](#ki-001--house-number-lost-at-registration)                                 | Registration   | Open   | `features/auth/registration.feature` — address stored completely    |
| [KI-002](#ki-002--cart-remove-control-has-no-accessible-name)                        | Cart / a11y    | Open   | Worked around in `src/components/CartLine.ts`                       |
| [KI-003](#ki-003--embedded-category-shape-differs-between-product-endpoints)         | API contract   | Open   | Tolerated in `src/api/schemas/product.schema.ts`                    |
| [KI-004](#ki-004--bot-challenge-on-auth-pages-of-the-hosted-demo-ci-only)            | Environment    | Open   | `@auth-form`, `@browsing-journey` skipped on CI (hosted demo)       |
| [KI-005](#ki-005--products-can-be-created-and-changed-without-authentication)        | API security   | Open   | `features/api/product-management.feature` — anonymous client (×2)   |
| [KI-006](#ki-006--a-negative-price-is-accepted)                                      | API validation | Open   | `features/api/product-management.feature` — negative price          |
| [KI-007](#ki-007--an-unknown-category-makes-product-creation-fail-with-http-500)     | API validation | Open   | `features/api/product-management.feature` — unknown category        |
| [KI-008](#ki-008--write-endpoints-answer-with-inconsistent-shapes)                   | API contract   | Open   | Tolerated in `src/api/schemas` (common, product)                    |
| [KI-009](#ki-009--multi-word-searches-containing-a-short-word-find-nothing)          | Search         | Open   | `features/catalog/search.feature` — short word                      |
| [KI-010](#ki-010--search-box-silently-ignores-queries-over-40-characters)            | Search / UX    | Open   | Not automated (expected behaviour to be decided)                    |
| [KI-011](#ki-011--visible-label-missing-from-the-accessible-name-of-header-controls) | a11y           | Open   | Known violation in `src/a11y/knownViolations.ts`                    |
| [KI-012](#ki-012--filter-lists-contain-non-list-items)                               | a11y           | Open   | Known violation in `src/a11y/knownViolations.ts`                    |
| [KI-013](#ki-013--password-visibility-toggle-has-no-accessible-name)                 | a11y           | Open   | Known violation in `src/a11y/knownViolations.ts`                    |
| [KI-014](#ki-014--public-demo-accounts-can-be-locked-by-anyone)                      | Environment    | Open   | Shared-account scenarios fail with an explicit message while locked |
| [KI-015](#ki-015--rental-machines-are-filed-under-the-drill-category)                | Catalog data   | Open   | Not automated (data, see section)                                   |
| [KI-016](#ki-016--an-unknown-product-shows-an-empty-page)                            | Product page   | Open   | `features/catalog/product-details.feature` — product does not exist |

---

<a id="ki-001"></a>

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

<a id="ki-002"></a>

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

<a id="ki-003"></a>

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

<a id="ki-004"></a>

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
- **Extended 2026-12-21:** the nightly showed the same challenge on `/checkout` for the one
  scenario that walks the storefront first (home → search → product page → checkout): it
  failed on chromium, firefox, webkit and mobile-chrome, on every retry, with the challenge in
  the screenshot and trace (no `postcode-lookup` request ever left the page). Checkout
  scenarios that open `/checkout` directly still pass on CI. That scenario carries
  `@browsing-journey`, skipped visibly by a second constraint under the same conditions.
- **Extended 2026-12-22:** product photos (`/assets/img/products/*.avif`) are answered with
  HTTP 403 and an HTML challenge page on CI runners, while the home banner loads (200). Seen
  in the nightly trace and by the visual baselines workflow (`EncodingError` on the photo).
  No functional scenario depends on photos; the product page is left out of the visual
  regression until the self-hosted Toolshop is in place.
- Authentication remains covered on CI by the API scenarios and by the API-based sessions
  (`@as-*` personas), which exercise the same backend without the login form.

### Exit plan

Run the full suite on CI against a self-hosted Toolshop started with the official
`docker compose` setup (planned with the nightly workflow), where no challenge applies.

---

<a id="ki-005"></a>

## KI-005 — Products can be created and changed without authentication

- **Found:** 2026-12-21, while designing the product management API suite
- **Severity:** Critical — security: anyone can alter the catalog (names, prices)
- **GitHub issue:** [#5](https://github.com/achaouch/agentic-playwright-bdd/issues/5)

| Request (no `Authorization` header)    | Expected | Actual                          |
| -------------------------------------- | -------- | ------------------------------- |
| `POST /products` with a valid body     | 401      | **201**, the product is created |
| `PUT /products/{id}` `{"name": "..."}` | 401      | **200**, the change is applied  |
| `PATCH /products/{id}`                 | 401      | **200** `{"success": true}`     |
| `DELETE /products/{id}`                | 401      | 401 (correct)                   |

Verified on a product created for the test: after an anonymous `PUT`, `GET /products/{id}`
returns the new name. A customer token is correctly refused on `DELETE` (403).
Scenarios: _An anonymous client cannot publish a product_, _... cannot change a product_.

---

<a id="ki-006"></a>

## KI-006 — A negative price is accepted

- **Found:** 2026-12-21, by the product management API suite
- **Severity:** Major — invalid data reaches the catalog and orders
- **GitHub issue:** [#6](https://github.com/achaouch/agentic-playwright-bdd/issues/6)

`POST /products` with `"price": -5` answers **201** and publishes the product. A non-numeric
price is correctly refused (422, `price` error), so only the range is unchecked.
Scenario: _Publishing a product with a negative price is refused_.

---

<a id="ki-007"></a>

## KI-007 — An unknown category makes product creation fail with HTTP 500

- **Found:** 2026-12-21, by the product management API suite
- **Severity:** Minor — wrong status and leaked server error for a client mistake
- **GitHub issue:** [#7](https://github.com/achaouch/agentic-playwright-bdd/issues/7)

`POST /products` with a well-formed but unknown `category_id` answers
**500** `{"message": "Something went wrong"}` instead of 422 with a `category_id` error.
Scenario: _Publishing a product in an unknown category is refused_.

---

<a id="ki-008"></a>

## KI-008 — Write endpoints answer with inconsistent shapes

- **Found:** 2026-12-21, by the zod contracts of the API suite
- **Severity:** Minor — API consistency / contract
- **GitHub issue:** [#8](https://github.com/achaouch/agentic-playwright-bdd/issues/8)

- Validation errors come in two shapes: a bare `{ field: [messages] }` map
  (`/users/register`, `/products`) and `{ message, errors: { field: [messages] } }` (`/carts`).
- `POST /products` returns the new product with `in_stock: null` (a boolean everywhere else)
  and its id in lower case (upper case on every read endpoint; lookups are case-insensitive).

**Impact on the suite:** tolerated explicitly in the schemas (`AnyValidationErrorSchema`,
`CreatedProductSchema`), so that any other contract deviation still fails.

---

<a id="ki-009"></a>

## KI-009 — Multi-word searches containing a short word find nothing

- **Found:** 2026-12-21, while building the hybrid "published product" scenario
- **Severity:** Major — realistic queries such as "a hammer" return no result
- **GitHub issue:** [#13](https://github.com/achaouch/agentic-playwright-bdd/issues/13)

| `GET /products/search?q=` | Results                                     |
| ------------------------- | ------------------------------------------- |
| `hammer`                  | 6                                           |
| `claw hammer`             | 3                                           |
| `thor ha` (prefix)        | 1                                           |
| `a hammer`                | **0**                                       |
| `QA Frozen` (a product)   | **0**, while `QA` and `Frozen` each find it |

A complete word shorter than three letters in a multi-word query makes the whole search
return nothing (the storefront uses the same endpoint). Scenario: _A search containing a
short word still finds the matching products_. Test products are named without short
words (`buildProductName`) so that other scenarios are not affected by this defect.

---

<a id="ki-010"></a>

## KI-010 — Search box silently ignores queries over 40 characters

- **Found:** 2026-12-21, while building the hybrid "published product" scenario
- **Severity:** Minor — usability: the shopper gets no feedback
- **GitHub issue:** [#9](https://github.com/achaouch/agentic-playwright-bdd/issues/9)

With 41 characters or more in the storefront search box, clicking **Search** does nothing:
no request is sent and no message is shown (40 characters work). Product names can be long,
so pasting one may silently fail. Not automated yet: the expected behaviour (accept longer
queries, or show a validation message) is a product decision. Test product names stay
within 40 characters (`STOREFRONT_SEARCH_MAX_LENGTH`).

---

<a id="ki-011"></a>

## KI-011 — Visible label missing from the accessible name of header controls

- **Found:** 2026-12-21, by the axe-core audit (`@a11y`)
- **Severity:** Serious (axe) — WCAG 2.1 — 2.5.3 Label in Name
- **GitHub issue:** [#10](https://github.com/achaouch/agentic-playwright-bdd/issues/10)

The language selector (`#language`, every page) and the cart link
(`a[data-test="nav-cart"]`, once the cart holds products) have an accessible name that does
not contain their visible text: speech-recognition users cannot activate them by voice.

---

<a id="ki-012"></a>

## KI-012 — Filter lists contain non-list items

- **Found:** 2026-12-21, by the axe-core audit (`@a11y`)
- **Severity:** Serious (axe) — WCAG 2.1 — 1.3.1 Info and Relationships
- **GitHub issue:** [#11](https://github.com/achaouch/agentic-playwright-bdd/issues/11)

On the storefront, the `<ul>` of the category filters directly contains elements other than
`<li>`: screen readers announce a wrong list structure (`.checkbox > ul`).

---

<a id="ki-013"></a>

## KI-013 — Password visibility toggle has no accessible name

- **Found:** 2026-12-21, by the axe-core audit (`@a11y`)
- **Severity:** Critical (axe) — WCAG 2.1 — 4.1.2 Name, Role, Value
- **GitHub issue:** [#12](https://github.com/achaouch/agentic-playwright-bdd/issues/12)

On the sign-in page, the button showing the password (`.btn-outline-secondary`) is an icon
without text or `aria-label`: screen readers announce an unnamed "button".

---

<a id="ki-014"></a>

## KI-014 — Public demo accounts can be locked by anyone

- **Found:** 2026-12-21, CI run of commit `a29c3cb`
- **Type:** Environment constraint — not a defect of the application under test
- **GitHub issue:** [#14](https://github.com/achaouch/agentic-playwright-bdd/issues/14)

The shared accounts documented on the demo site are public: three wrong passwords from
anyone lock them (HTTP 423, _"Account locked, too many failed attempts"_) until the demo
database is reset. On 2026-12-21 `customer@…` was locked by a third party: the suite never
submits a wrong password for a shared account (refusal scenarios use throwaway accounts).

### Decision

- Only scenarios whose subject is a documented account use one (`the {role} account
exists`, `@as-customer`, `@as-admin`); others use a fresh account (`@as-new-customer`).
- A locked account no longer blocks the run: its setup is reported as skipped with the
  reason, and only the scenarios needing it fail, with `SharedAccountLockedError` pointing
  here. No retry or workaround hides the condition.
- Verified while `customer@…` was locked: 217 passed, 8 failed (the 2 scenarios using that
  account, on 4 browsers), all with the explicit message.

### Exit plan

Same as KI-004: a self-hosted Toolshop in CI, where accounts are not shared.

---

<a id="ki-015"></a>

## KI-015 — Rental machines are filed under the "Drill" category

- **Found:** 2026-12-21, by the Planner agent (suspected defect SD-1), confirmed by API
- **Severity:** Minor — catalog data: wrong breadcrumb/label, wrong category filter results
- **GitHub issue:** [#15](https://github.com/achaouch/agentic-playwright-bdd/issues/15)

The three rental products (Excavator, Bulldozer, Crane) have `category.name = "Drill"` in
`GET /products?is_rental=true`, and the product page shows "Drill" as their category.
Not automated: asserting a "correct" category would encode a guess about intended data.

---

<a id="ki-016"></a>

## KI-016 — An unknown product shows an empty page

- **Found:** 2026-12-21, by the Planner agent (suspected defect SD-2), confirmed manually
- **Severity:** Minor — usability: dead end without explanation (shared or stale links)
- **GitHub issue:** [#16](https://github.com/achaouch/agentic-playwright-bdd/issues/16)

`/product/<well-formed unknown id>`: the API answers 404 `{"message": "Requested item not
found"}`, but the page only shows a "Related products" heading — no message, no redirect.
Scenario: _Opening a product that does not exist is explained_ (run without `@fixme`: fails
because no "not found" message is visible).
