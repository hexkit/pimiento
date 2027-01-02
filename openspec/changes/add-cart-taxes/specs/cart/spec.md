# Spec Delta

## MODIFIED Requirements

### Requirement: Subtotals
A cart SHALL answer the subtotal of its items and the subtotal of its shipping methods, in its currency, as the prices are written. Without items or shipping methods, their subtotal is zero. A subtotal SHALL NOT be answered while an amount in it is unknown, or when it is too large to answer.

#### Scenario: Items and shipping
- **WHEN** a cart has 2 units at 10.50 and a shipping method at 4.95
- **THEN** its subtotals are 21.00 for the items and 4.95 for the shipping methods

#### Scenario: An item without a price
- **WHEN** one of the items of a cart has no price in its currency
- **THEN** the cart has no items subtotal

## ADDED Requirements

### Requirement: Total
A cart SHALL answer as its total what its user has to pay, taxes included. It SHALL NOT answer a total while its taxes are unknown.

#### Scenario: Taxes in the prices
- **WHEN** the prices include taxes, and a cart has subtotals of 21.00 and 4.95
- **THEN** its total is 25.95

#### Scenario: Taxes on top of the prices
- **WHEN** the prices do not include taxes, a cart has subtotals of 100.00 and 10.00, and everything is taxed at 21%
- **THEN** its total is 133.10

#### Scenario: Shipping method missing
- **WHEN** a cart has no shipping method for one of its items
- **THEN** it answers its items subtotal and no total
