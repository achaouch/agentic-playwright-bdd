@catalog
Feature: Catalog sorting
  As a shopper
  I want to sort the catalog
  So that I can compare tools by price or find them by name

  Background:
    Given the shopper is on the storefront

  Scenario Outline: Sorting by <sort option>
    When they sort the catalog by <sort option>
    Then the products are listed by <field> in <direction> order

    @smoke
    Examples: By price
      | sort option        | field | direction  |
      | Price (Low - High) | price | ascending  |
      | Price (High - Low) | price | descending |

    @regression
    Examples: By name
      | sort option  | field | direction  |
      | Name (A - Z) | name  | ascending  |
      | Name (Z - A) | name  | descending |
