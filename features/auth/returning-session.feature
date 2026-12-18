@auth @as-customer
Feature: Returning customer session
  As a returning customer
  I want my session to be remembered
  So that I do not have to sign in on every visit

  @smoke
  Scenario: A returning customer reaches their account without signing in again
    When the customer opens their account page
    Then they land on their account overview
    And the header greets them by name
