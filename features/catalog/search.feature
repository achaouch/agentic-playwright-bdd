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

  # KNOWN DEFECT KI-009 — a multi-word search containing a word shorter than three letters
  # finds nothing ("a hammer" lists no hammer). Kept visible as @fixme until fixed.
  # Details and evidence: docs/KNOWN_ISSUES.md#ki-009 — tracked in https://github.com/achaouch/agentic-playwright-bdd/issues/13
  @regression @fixme
  Scenario: A search containing a short word still finds the matching products
    When they search the catalog for "a hammer"
    Then the products matching "hammer" are listed
