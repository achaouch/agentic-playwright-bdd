# Every product published by a scenario is deleted when the scenario ends
# (managedProducts fixture): the public demo catalog is shared with other users.
@api @catalog
Feature: Product management API
  As a catalogue administrator
  I want to manage products through the API
  So that the shop always offers up-to-date products

  @as-admin @smoke @critical
  Scenario: An administrator publishes a product
    When the administrator publishes a new product
    Then the product is created as submitted
    And the product can be retrieved by its id

  @as-admin @regression
  Scenario: An administrator changes the price of a product
    Given a product has been published
    When the administrator changes its price to 42.5
    Then the product is retrieved with a price of 42.5

  @as-admin @regression
  Scenario: An administrator withdraws a product
    Given a product has been published
    When the administrator deletes it
    Then the request succeeds without content
    And the product can no longer be retrieved

  @as-admin @regression
  Scenario: Publishing a product without any details is refused
    When the administrator publishes a product without any details
    Then the request is refused with validation errors on "name, price, category_id, brand_id, product_image_id, is_rental, is_location_offer"

  @as-admin @regression
  Scenario: Publishing a product with a non-numeric price is refused
    When the administrator publishes a product priced "abc"
    Then the request is refused with validation errors on "price"

  @as-new-customer @regression
  Scenario: A customer cannot withdraw a product
    Given a product has been published
    When the customer tries to delete it
    Then the request is rejected as forbidden

  @as-admin @regression
  Scenario: Withdrawing an unknown product is reported as not found
    When the administrator deletes a product that does not exist
    Then the request is rejected as not found

  # KNOWN DEFECT KI-005 — POST and PUT /products accept requests without any token:
  # anyone can publish or change products. Kept visible as @fixme until fixed.
  # Details and evidence: docs/KNOWN_ISSUES.md#ki-005 — tracked in https://github.com/achaouch/agentic-playwright-bdd/issues/5
  @regression @fixme
  Scenario: An anonymous client cannot publish a product
    When an anonymous client publishes a new product
    Then the request is rejected as unauthenticated

  # KNOWN DEFECT KI-005 — see above.
  @regression @fixme
  Scenario: An anonymous client cannot change a product
    Given a product has been published
    When an anonymous client changes its price to 1
    Then the request is rejected as unauthenticated

  # KNOWN DEFECT KI-006 — a negative price is accepted and the product is published.
  # Details and evidence: docs/KNOWN_ISSUES.md#ki-006 — tracked in https://github.com/achaouch/agentic-playwright-bdd/issues/6
  @as-admin @regression @fixme
  Scenario: Publishing a product with a negative price is refused
    When the administrator publishes a product priced "-5"
    Then the request is refused with validation errors on "price"

  # KNOWN DEFECT KI-007 — an unknown category id makes the API fail with HTTP 500.
  # Details and evidence: docs/KNOWN_ISSUES.md#ki-007 — tracked in https://github.com/achaouch/agentic-playwright-bdd/issues/7
  @as-admin @regression @fixme
  Scenario: Publishing a product in an unknown category is refused
    When the administrator publishes a product in a category that does not exist
    Then the request is refused with validation errors on "category_id"
