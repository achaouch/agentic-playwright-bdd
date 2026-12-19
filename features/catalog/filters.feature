@catalog
Feature: Catalog filters
  As a shopper
  I want to narrow the catalog by category and brand
  So that I only browse relevant tools

  Background:
    Given the shopper is on the storefront

  @regression
  Scenario Outline: Filtering by the "<category>" category
    When they filter the catalog by the "<category>" category
    Then only products of the "<category>" category are listed

    Examples:
      | category |
      | Hammer   |
      | Pliers   |
      | Drill    |

  @regression
  Scenario: Filtering by brand
    When they filter the catalog by the "MightyCraft Hardware" brand
    Then only products of the "MightyCraft Hardware" brand are listed

  @smoke
  Scenario: Combining a category and a brand filter
    When they filter the catalog by the "Hammer" category
    And they filter the catalog by the "ForgeFlex Tools" brand
    Then only "Hammer" products of the "ForgeFlex Tools" brand are listed
