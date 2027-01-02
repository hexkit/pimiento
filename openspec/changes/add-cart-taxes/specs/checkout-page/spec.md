# Spec Delta

## ADDED Requirements

### Requirement: Taxes in the review
The review SHALL show each tax with its name, its rate, and its amount, say whether the prices include it, and show the total to pay. Before the taxes are known, the page SHALL show the subtotals and say that taxes come later.

#### Scenario: Included
- **WHEN** the prices include a tax of 21% of 2.10
- **THEN** the review shows that the total includes 2.10 of it

#### Scenario: Added
- **WHEN** the prices do not include it
- **THEN** the review shows it as a line between the subtotals and the total

#### Scenario: Unknown
- **WHEN** the cart has a taxes-unknown issue
- **THEN** the review says that the store cannot take the order yet, and shows no total

#### Scenario: Address incomplete
- **WHEN** the cart has an address-incomplete issue
- **THEN** the address is open again, and says right above its button that the taxes there depend on the full postal code
