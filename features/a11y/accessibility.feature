# Automated audit with axe-core against WCAG 2.1 levels A and AA. New serious or critical
# violations fail the scenario; known ones are tracked in docs/KNOWN_ISSUES.md and listed
# in the report. Automated rules only cover part of WCAG: KI-002 (cart remove control) was
# found by manual review and is invisible to axe.
@a11y
Feature: Accessibility of key pages
  As a shopper relying on assistive technologies
  I want the key pages of the shop to be accessible
  So that I can buy tools without barriers

  @smoke
  Scenario: The storefront is accessible
    Given the shopper is on the storefront
    Then the page has no accessibility violations beyond the known issues

  @regression
  Scenario: A product page is accessible
    Given the shopper views a product that is in stock
    Then the page has no accessibility violations beyond the known issues

  @regression
  Scenario: The cart is accessible
    Given the shopper's cart holds 2 units of one product and 1 unit of another
    And the shopper opens their cart
    Then the page has no accessibility violations beyond the known issues

  @regression @as-new-customer
  Scenario: The account page is accessible
    Given the customer is on their account page
    Then the page has no accessibility violations beyond the known issues

  @regression @auth-form
  Scenario: The sign-in page is accessible
    Given the visitor is on the sign-in page
    Then the page has no accessibility violations beyond the known issues
