@auth @as-new-customer
Feature: Sign out
  As a signed-in customer
  I want to sign out
  So that nobody else can use my account on this device

  @regression
  Scenario: A signed-in customer signs out
    Given the customer is on their account page
    When they sign out
    And they try to open their account page
    Then they are asked to sign in
