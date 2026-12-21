@api @catalog
Feature: Catalog API contract
  As a consumer of the Toolshop API
  I want the product catalog to honour its published contract
  So that clients can rely on its structure

  @smoke
  Scenario: The first catalog page honours the product contract
    When a client requests the first page of the catalog
    Then the catalog page is returned with products honouring the contract

  @regression
  Scenario: The category tree honours its contract
    When a client requests the category tree
    Then every top-level category of the shop is returned with its sub-categories

  @regression
  Scenario: Requesting an unknown product is reported as not found
    When a client requests a product that does not exist
    Then the request is rejected as not found
