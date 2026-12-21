@checkout @as-new-customer
Feature: Checkout
  As a signed-in customer
  I want to order the content of my cart
  So that the tools are delivered and invoiced to me

  @smoke @critical @e2e
  Scenario: A customer orders the content of their cart
    Given the customer's cart holds 2 units of one product and 1 unit of another
    When they check out with their saved billing address
    And they pay by Cash on Delivery
    Then the order is confirmed with an invoice number
    And the invoice records the ordered products, total and billing address

  # @browsing-journey: after several storefront pages, the hosted demo answers /checkout with
  # a bot challenge on CI runners (KI-004, docs/KNOWN_ISSUES.md#ki-004, issue #4).
  @critical @e2e @browsing-journey
  Scenario: A customer finds a product, puts it in the cart and orders it
    Given the customer is on the storefront
    When they search the catalog for "pliers"
    And they open the first product found
    And they add 1 of it to their cart
    And they check out with their saved billing address
    And they pay by Cash on Delivery
    Then the order is confirmed with an invoice number
    And the invoice records the ordered products, total and billing address

  @regression
  Scenario Outline: A customer pays by <payment method>
    Given the customer's cart holds 1 unit of an in-stock product
    When they check out with their saved billing address
    And they pay by <payment method>
    Then the order is confirmed with an invoice number

    Examples:
      | payment method    |
      | Bank Transfer     |
      | Credit Card       |
      | Buy Now Pay Later |
      | Gift Card         |
