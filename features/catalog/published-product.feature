# Hybrid scenario: the product is published through the API (and deleted afterwards),
# the storefront is checked in the browser.
@catalog @e2e
Feature: Newly published products
  As a catalogue administrator
  I want products I publish to reach the storefront at once
  So that shoppers can buy them without delay

  @regression
  Scenario: A product published by an administrator is found by shoppers
    Given a product has been published
    And the shopper is on the storefront
    When they search the catalog for that product
    Then it is the only product listed, at its published price
