# @auth-form: opens /auth/* pages, which the hosted demo protects with a bot challenge on
# CI runners. Skipped visibly there, runs everywhere else (docs/KNOWN_ISSUES.md#ki-004).
@auth @auth-form
Feature: Customer registration
  As a visitor
  I want to create a customer account
  So that I can place orders and follow them

  Background:
    Given a visitor is on the registration page

  @smoke @critical
  Scenario: A visitor creates an account and signs in with it
    When they register with valid personal details
    Then they are asked to sign in
    When they sign in with their credentials
    Then they land on their account overview
    And the header greets them by name

  @regression
  Scenario: Registration is refused for an email address already in use
    Given a customer has an account
    When the visitor registers with that customer's email address
    Then registration is refused with the message "A customer with this email address already exists."

  # KNOWN DEFECT KI-001 — the registration form never sends the house number to the API,
  # so it is stored as null. Kept visible as @fixme instead of being deleted or relaxed.
  # Details and evidence: docs/KNOWN_ISSUES.md#ki-001 — tracked in https://github.com/achaouch/agentic-playwright-bdd/issues/1
  @regression @fixme
  Scenario: The address entered at registration is stored completely
    When they register with valid personal details
    Then they are asked to sign in
    And their stored address matches the one they entered
