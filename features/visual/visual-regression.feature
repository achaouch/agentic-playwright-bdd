# Screenshots compared with approved baselines (visual-baselines/), rendered on Linux by the
# "Update visual baselines" workflow. Areas the demo changes on its own (announcement bars,
# widgets, build stamp) and shared catalog data are masked by the Page Objects.
@visual @regression
Feature: Visual regression of key pages
  As a shop owner
  I want the key pages to keep their approved look
  So that a layout or styling regression is caught before shoppers see it

  @catalog
  Scenario: The storefront keeps its approved look
    Given the shopper is on the storefront
    Then the storefront looks as approved

  @catalog
  Scenario: A product page keeps its approved look
    Given the shopper views a product published with a fixed presentation
    Then the product page looks as approved

  Scenario: The contact page keeps its approved look
    Given the visitor is on the contact page
    Then the contact page looks as approved
