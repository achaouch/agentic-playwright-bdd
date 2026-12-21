# Derived from the Planner agent's plan (specs/product-details.plan.md) after human review:
# kept, merged and rejected items are listed in docs/AI_AGENTS_WORKFLOW.md#planner-run.
@catalog
Feature: Product details
  As a shopper
  I want to see what I am about to buy and how many I can order
  So that I choose the right tool in the right quantity

  @smoke
  Scenario: A product page shows the product as the catalog knows it
    Given the shopper views a product that is in stock
    Then its name, price, category and brand are displayed

  @regression
  Scenario Outline: A typed quantity of <typed> is corrected to <allowed>
    Given the shopper views a product that is in stock
    When they type <typed> as the quantity
    Then the quantity is <allowed>

    Examples:
      | typed | allowed |
      | 0     | 1       |
      | -3    | 1       |
      | 150   | 99      |

  @regression
  Scenario: Asking for more than the maximum quantity is explained
    Given the shopper views a product that is in stock
    When they type 150 as the quantity
    Then they are told "You can order at most 99 of this product."

  @regression
  Scenario: An out-of-stock product cannot be added to the cart
    Given the shopper views a product that is out of stock
    Then the product is shown as out of stock
    And it cannot be added to the cart

  @regression
  Scenario: A signed-out shopper cannot keep favourites
    Given the shopper views a product that is in stock
    When they add it to their favourites
    Then they are told "Unauthorized, can not add product to your favorite list."

  # KNOWN DEFECT KI-016 — opening an unknown product shows an empty page, without any
  # message or redirect. Kept visible as @fixme until fixed.
  # Details and evidence: docs/KNOWN_ISSUES.md#ki-016 — tracked in https://github.com/achaouch/agentic-playwright-bdd/issues/16
  @regression @fixme
  Scenario: Opening a product that does not exist is explained
    When the shopper opens a product that does not exist
    Then they are told that the product cannot be found
