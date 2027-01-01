# Spec Delta

## Purpose

Brings a shopper back to what they were doing once they have signed in.

## ADDED Requirements

### Requirement: Return after signing in
A page MAY name itself as the one to return to when it sends a shopper without a session to sign in, and the storefront SHALL return them to it afterwards. The cart page SHALL name itself. Without a page to return to, signing in SHALL end at the account page.

#### Scenario: Cart page without a session
- **WHEN** a shopper without a session opens the cart page and signs in
- **THEN** the cart page appears

#### Scenario: Page that does not name itself
- **WHEN** a manager without a session opens the stores of the administration and signs in
- **THEN** the account page appears

#### Scenario: Sign-in page opened on its own
- **WHEN** a shopper opens the sign-in page from the header and signs in
- **THEN** the account page appears

### Requirement: Return only to the storefront
The storefront SHALL ignore a page to return to that is not one of its own.

#### Scenario: Another site
- **WHEN** a shopper signs in from a link that names `https://example.com`, `//example.com`, or `/\example.com` as the page to return to
- **THEN** the account page appears
