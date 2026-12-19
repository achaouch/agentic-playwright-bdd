# Hybrid scenarios: the cart is prepared through the API, then checked in the UI.
@cart
Feature: Cart management
  As a shopper
  I want to review and adjust my cart
  So that I only buy what I need, at the price I expect

  Background:
    Given the shopper's cart holds 2 units of one product and 1 unit of another
    And the shopper opens their cart

  @smoke @critical
  Scenario: The cart shows each line and the total
    Then each cart line shows its quantity, unit price and line total
    And the cart total is the sum of the line totals

  @regression
  Scenario: Changing the quantity of a line updates the totals
    When they change the quantity of the first line to 3
    Then the first line total is 3 times its unit price
    And the cart total is the sum of the line totals

  @regression
  Scenario: Removing a line from the cart
    When they remove the first line
    Then the removed product is no longer in the cart
    And the cart total is the sum of the line totals
