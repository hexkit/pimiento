# Spec Delta

## Purpose

Brings a shopper back to what they were doing once they have signed in.

## ADDED Requirements

### Requirement: Return after signing in
A page that needs a session SHALL send a shopper without one to sign in, and the storefront SHALL return them to that page afterwards. Without a page to return to, signing in SHALL end at the account page.

#### Scenario: Cart page without a session
- **WHEN** a shopper without a session opens the cart page and signs in
- **THEN** the cart page appears

#### Scenario: Sign-in page opened on its own
- **WHEN** a shopper opens the sign-in page from the header and signs in
- **THEN** the account page appears

### Requirement: Return only to the storefront
The storefront SHALL ignore a page to return to that is not one of its own.

#### Scenario: Another site
- **WHEN** a shopper signs in from a link that names `https://example.com`, `//example.com`, or `/\example.com` as the page to return to
- **THEN** the account page appears
