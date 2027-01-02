# Spec Delta

## ADDED Requirements

### Requirement: Taxes of a cart over HTTP
A cart SHALL answer `taxes` and `total`, both `null` while the taxes are unknown, and whether its prices include taxes. It SHALL NOT answer a tax that changes no amount.

#### Scenario: Ready cart
- **WHEN** a user lists a cart with an item, an address, and a shipping method
- **THEN** it has the name, the rate, the taxable amount, and the amount of each tax, and the total to pay

#### Scenario: Cart without an address
- **WHEN** a user lists a cart without a shipping address
- **THEN** its `taxes` and its `total` are `null`, and its `itemsSubtotal` is not

#### Scenario: Taxes that cannot be calculated
- **WHEN** the store has a tax rule that needs something the cart does not know
- **THEN** the cart has the issue `taxes-unknown`

#### Scenario: Address that does not decide the taxes
- **WHEN** the taxes depend on the postal code and the address has none
- **THEN** the cart has the issue `address-incomplete`
