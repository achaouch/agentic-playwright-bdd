@api @catalog
Feature: Catalog API contract
  As a consumer of the Toolshop API
  I want the product catalog to honour its published contract
  So that clients can rely on its structure

  @smoke
  Scenario: The first catalog page honours the product contract
    When a client requests the first page of the catalog
    Then the catalog page is returned with products honouring the contract
