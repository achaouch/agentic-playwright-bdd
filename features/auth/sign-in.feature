# @auth-form: opens /auth/* pages, which the hosted demo protects with a bot challenge on
# CI runners. Skipped visibly there, runs everywhere else (docs/KNOWN_ISSUES.md#ki-004).
@auth @auth-form
Feature: Sign in
  As a returning user
  I want to sign in with my credentials
  So that I can reach my personal area

  Background:
    Given the visitor is on the sign-in page

  Scenario Outline: The <role> signs in and lands on their <area>
    Given the <role> account exists
    When they sign in with their credentials
    Then they land on their <area>
    And the header greets them by name

    @smoke @critical
    Examples: Customers
      | role     | area             |
      | customer | account overview |

    @regression
    Examples: Back-office users
      | role  | area            |
      | admin | admin dashboard |

  # Failed attempts always target a throwaway account: three failures lock an
  # account (HTTP 423), which would break the shared demo accounts for everyone.
  @regression
  Scenario Outline: Sign-in is refused with <attempt>
    Given a customer has an account
    When they try to sign in with <attempt>
    Then sign-in is refused with the message "<message>"
    And they remain signed out

    Examples:
      | attempt           | message                   |
      | a wrong password  | Invalid email or password |
      | an unknown email  | Invalid email or password |
      | a malformed email | Email format is invalid   |
      | an empty password | Password is required      |
