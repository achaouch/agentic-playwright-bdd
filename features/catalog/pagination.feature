@catalog
Feature: Catalog pagination
  As a shopper
  I want to browse the catalog page by page
  So that I can see every product without an endless list

  @regression
  Scenario: Browsing the second page of the catalog
    Given the shopper is on the storefront
    When they go to page 2 of the catalog
    Then the products of page 2 are listed
