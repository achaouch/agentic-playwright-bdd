@cart
Feature: Adding products to the cart
  As a shopper
  I want to put products in my cart
  So that I can buy them together

  @smoke
  Scenario: Adding a product to the cart from its page
    Given the shopper views a product that is in stock
    When they add 2 of it to their cart
    Then they are notified that the product was added to the cart
    And the cart badge shows 2 items
