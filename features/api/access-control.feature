@api @auth
Feature: API access control
  As the shop owner
  I want private resources to require a valid token
  So that customer data never leaks

  @smoke @critical
  Scenario Outline: Requesting <resource> requires authentication
    When an anonymous client requests <resource>
    Then the request is rejected as unauthenticated

    Examples:
      | resource         |
      | the profile      |
      | the invoices     |
      | the users        |

  @regression
  Scenario Outline: A <token> token is refused
    Given a customer has registered through the API
    When the customer requests their profile with a <token> token
    Then the request is rejected as unauthenticated

    Examples:
      | token     |
      | malformed |
      | tampered  |
      | revoked   |

  @regression
  Scenario: Signing in with a wrong password is refused
    Given a customer has registered through the API
    When the customer authenticates through the API with a wrong password
    Then the request is rejected as unauthenticated

  @regression
  Scenario: Registering with an email already in use is refused
    Given a customer has registered through the API
    When another customer registers through the API with the same email
    Then the request is rejected as a conflict on "email"

  @regression
  Scenario: Registering without any details is refused
    When a visitor registers through the API without any details
    Then the request is refused with validation errors on "first_name, last_name, email, password"
