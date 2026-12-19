@catalog
Feature: Storefront availability
  As a shopper
  I want the storefront to show the product catalog
  So that I can start browsing tools

  @smoke
  Scenario: Anonymous shopper sees the product catalog on the home page
    Given the shopper is on the storefront
    Then the product catalog is displayed with names and prices
    And the shopper is offered to sign in
