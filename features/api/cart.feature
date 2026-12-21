@api @cart
Feature: Cart API
  As a shop client application
  I want to build a cart through the API
  So that shoppers can collect products before checking out

  Background:
    Given a client has created an empty cart

  @smoke @critical
  Scenario: Adding a product creates a cart line
    When the client adds 2 units of a product to the cart
    Then the cart holds 2 units of that product at its catalog price

  @regression
  Scenario: Adding a product already in the cart increases its quantity
    Given the cart holds 2 units of a product
    When the client adds 1 more unit of that product
    Then the cart holds 3 units of that product at its catalog price

  @regression
  Scenario: Changing the quantity of a line
    Given the cart holds 2 units of a product
    When the client sets the quantity of that product to 5
    Then the cart holds 5 units of that product at its catalog price

  @regression
  Scenario: Removing the only line empties the cart
    Given the cart holds 2 units of a product
    When the client removes that product from the cart
    Then the request succeeds without content
    And the cart is empty

  @regression
  Scenario: A deleted cart no longer exists
    When the client deletes the cart
    Then the request succeeds without content
    And the cart can no longer be retrieved

  @regression
  Scenario Outline: A quantity of <quantity> is refused
    When the client adds <quantity> units of a product to the cart
    Then the request is refused with validation errors on "quantity"
    And the cart is empty

    Examples:
      | quantity |
      | 0        |
      | -1       |

  @regression
  Scenario: Adding an unknown product is refused
    When the client adds a product that does not exist to the cart
    Then the request is refused with validation errors on "product_id"

  @regression
  Scenario: An unknown cart is reported as not found
    When a client requests a cart that does not exist
    Then the request is rejected as not found
