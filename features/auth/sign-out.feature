# @auth-form: opens /auth/* pages, which the hosted demo protects with a bot challenge on
# CI runners. Skipped visibly there, runs everywhere else (docs/KNOWN_ISSUES.md#ki-004).
@auth @as-new-customer @auth-form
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
