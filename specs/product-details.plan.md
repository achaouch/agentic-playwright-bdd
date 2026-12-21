# Product details page

## Application Overview

Product details page of the Toolshop demo (/product/<id>), reached by opening a product from the storefront, signed out. Observed controls: heading level 1 (product name); labelled items "category" and "brand"; price; CO2 rating A to E; description; spinbutton "Quantity" (min 1, max 99) with buttons "Decrease quantity" / "Increase quantity"; buttons "Add to cart", "Add to favourites", "Compare"; table under heading "Specifications" (standard products); heading "Related products" with product links; image inside a figure with an Unsplash credit. Feedback comes as toast alerts (role alert). The cart badge sits in the main navigation. Observed examples (ids change on database reset, so pick products by name or API): in stock "Combination Pliers" (Pliers / ForgeFlex Tools, $14.15), out of stock "Long Nose Pliers" and "Adjustable Wrench", rental "Excavator", "Bulldozer", "Crane". Out of scope: checkout, /auth/*. Every scenario starts signed out with an empty cart.

## Test Scenarios

### 1. Product information

**Seed:** `tests/agents/seed.spec.ts`

#### 1.1. Shopper sees the core information of a product

**File:** `features/product-details/product-information.feature`

**Steps:**
  1. From the home page open a product card (for example Combination Pliers).
    - expect: URL is /product/<id> and the browser title starts with the product name
    - expect: A level-1 heading shows the product name
    - expect: Category and brand labels, a price formatted as $nn.nn, a description, an image with the product name as alt text, and the CO2 rating A to E are shown
  2. Look at the lower part of the page.
    - expect: A Specifications table lists name/value rows
    - expect: A Related products section is shown

#### 1.2. Price on the page matches the price on the catalog card and the API

**File:** `features/product-details/product-price.feature`

**Steps:**
  1. Note the price of a product on the catalog card, then open it.
    - expect: The price on the details page is identical to the card price and to the API unit price

#### 1.3. Reloading the product URL shows the same product

**File:** `features/product-details/product-deep-link.feature`

**Steps:**
  1. Open /product/<id> directly (fresh session) and reload.
    - expect: The same product details are shown and the title contains the product name

#### 1.4. Unknown product id

**File:** `features/product-details/product-not-found.feature`

**Steps:**
  1. Open /product/DOESNOTEXIST.
    - expect: The shopper is told the product does not exist or is redirected to the catalog (see Suspected defects SD-2: currently a blank page)

### 2. Quantity selection

**Seed:** `tests/agents/seed.spec.ts`

#### 2.1. Increase and decrease buttons change the quantity by one

**File:** `features/product-details/quantity.feature`

**Steps:**
  1. Open an in-stock product; quantity is 1. Click Increase quantity once, then Decrease quantity once.
    - expect: Quantity becomes 2, then 1

#### 2.2. Quantity cannot go below 1 with the decrease button

**File:** `features/product-details/quantity.feature`

**Steps:**
  1. With quantity 1 click Decrease quantity.
    - expect: Quantity stays 1

#### 2.3. Invalid typed quantities are corrected to the allowed range

**File:** `features/product-details/quantity.feature`

**Steps:**
  1. Type 0, then -3, then clear the field, leaving the field each time.
    - expect: Quantity is corrected to 1 each time
  2. Type 999999 and leave the field.
    - expect: Quantity is capped at 99 and an alert says "You can order at most 99 of this product."
  3. Type 2.5 and leave the field.
    - expect: Quantity becomes a whole number (observed: 2). Confirm intended rounding with product owner.

#### 2.4. Quantity cannot exceed the maximum of 99 with the increase button

**File:** `features/product-details/quantity.feature`

**Steps:**
  1. Type 99 then click Increase quantity.
    - expect: Quantity stays 99 and the "at most 99" alert is shown

### 3. Add to cart and favourites

**Seed:** `tests/agents/seed.spec.ts`

#### 3.1. Adding a product updates the cart badge

**File:** `features/product-details/add-to-cart.feature`

**Steps:**
  1. Set quantity to 2 and click Add to cart.
    - expect: Alert "Product added to shopping cart." appears
    - expect: The navigation cart badge shows 2
    - expect: The shopper stays on the product page and the quantity stays 2

#### 3.2. Adding a second product accumulates in the badge

**File:** `features/product-details/add-to-cart.feature`

**Steps:**
  1. Add one product with quantity 2, then open another product and add quantity 1.
    - expect: Badge shows 3

#### 3.3. Adding the same product twice merges quantities

**File:** `features/product-details/add-to-cart.feature`

**Steps:**
  1. Add product with quantity 1 twice.
    - expect: Badge shows 2 (cart page shows a single line with quantity 2)

#### 3.4. Signed-out shopper cannot add to favourites

**File:** `features/product-details/favourites.feature`

**Steps:**
  1. Click Add to favourites while signed out.
    - expect: Alert "Unauthorized, can not add product to your favorite list." appears
    - expect: No navigation occurs

### 4. Special products

**Seed:** `tests/agents/seed.spec.ts`

#### 4.1. Out of stock product cannot be added to the cart

**File:** `features/product-details/out-of-stock.feature`

**Steps:**
  1. Open an out of stock product (Long Nose Pliers; or find one via API in_stock=false).
    - expect: An "Out of stock" notice is shown
    - expect: Add to cart is disabled and the cart badge does not change
    - expect: Name, price, description and related products are still shown

#### 4.2. Rental product shows hourly pricing and a duration selector

**File:** `features/product-details/rental.feature`

**Steps:**
  1. Open a rental product (Excavator).
    - expect: Price is displayed per hour with a total, e.g. $136.50 per hour (Total $136.50)
    - expect: A duration slider (1 to 10 hours) replaces the quantity spinbutton
    - expect: No Specifications section is shown (observed)
  2. Click Add to cart.
    - expect: Alert "Product added to shopping cart." and the badge increases

#### 4.3. Changing the rental duration updates the total

**File:** `features/product-details/rental.feature`

**Steps:**
  1. Move the duration slider from 1 to 3 hours (keyboard arrows).
    - expect: Label shows Duration (3 hour(s)) and the total equals 3 times the hourly price

### 5. Navigation

**Seed:** `tests/agents/seed.spec.ts`

#### 5.1. Related product link opens that product

**File:** `features/product-details/related-products.feature`

**Steps:**
  1. On Combination Pliers click the related product Bolt Cutters.
    - expect: URL changes to Bolt Cutters and, after loading, the heading and title show Bolt Cutters
    - expect: Browser back returns to Combination Pliers

#### 5.2. Related products belong to the same category

**File:** `features/product-details/related-products.feature`

**Steps:**
  1. Open a product and read its related products.
    - expect: Related products are other products of the same category and exclude the current product

#### 5.3. Shopper returns to the catalog

**File:** `features/product-details/navigation.feature`

**Steps:**
  1. Click Home in the main menu, or use browser back after opening the product from the catalog.
    - expect: The catalog is shown with product cards
