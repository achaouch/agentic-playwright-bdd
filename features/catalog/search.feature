@catalog
Feature: Product search
  As a shopper
  I want to search the catalog by keyword
  So that I quickly find the tool I need

  Background:
    Given the shopper is on the storefront

  @smoke
  Scenario: Searching by keyword lists the matching products
    When they search the catalog for "pliers"
    Then the products matching "pliers" are listed
    And every listed product name contains "pliers"

  @regression
  Scenario: Searching for an unknown keyword reports that nothing matches
    When they search the catalog for "no-such-tool-xyz"
    Then the shopper is told that no products match
