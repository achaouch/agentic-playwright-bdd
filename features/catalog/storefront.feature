@catalog
Feature: Storefront availability
  As a shopper
  I want the storefront to show the product catalog
  So that I can start browsing tools

  @smoke
  Scenario: Shopper sees the product catalog on the home page
    Given the shopper opens the storefront
    Then the product catalog is displayed
