@api @auth
Feature: Customer account API
  As a new customer
  I want to sign up and authenticate through the API
  So that I can use the shop from any client

  @smoke
  Scenario: A newly registered customer obtains an access token
    Given a customer has registered through the API
    When the customer authenticates through the API
    Then an access token is issued for that customer
