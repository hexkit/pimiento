# Spec Delta

## Purpose

Keeps the product application's references to tax classes: the tax class identifiers a product category may point at, kept in step with the tax application's events, and resolvable through the tax service.

## ADDED Requirements

### Requirement: Tax class reference
The product application SHALL record a tax class reference as the tax class's identifier, in lowercase, and the time it was recorded. It SHALL hold at most one reference per identifier and SHALL NOT record any other tax class data.

#### Scenario: A reference holds the identifier and a time
- **WHEN** product records a reference for a tax class
- **THEN** the reference holds its identifier and the time it was recorded
- **AND** it holds no name

### Requirement: Apply created tax classes
For each identifier of a `tax.tax-classes.created` message, product SHALL record a reference, unless the deletion of the tax class was already applied. Malformed identifiers SHALL be ignored. Applying the same message again SHALL change nothing.

#### Scenario: A created tax class is referenced
- **WHEN** the listener receives `tax.tax-classes.created` with one tax class identifier and `not-a-uuid`
- **THEN** product holds a reference to that tax class and no other new reference

### Requirement: Apply deleted tax classes
For each identifier of a `tax.tax-classes.deleted` message, product SHALL record that the tax class was deleted and remove its reference. Every product category that names the tax class SHALL remain, without a tax class of its own. Applying the same message again SHALL change nothing else.

#### Scenario: A category survives its tax class
- **WHEN** the category Notebooks has the tax class Books and the listener receives the deletion of Books
- **THEN** the category Notebooks is still stored, with the same products, children, and parent
- **AND** it has no tax class of its own

#### Scenario: A deletion of an unknown tax class is recorded
- **WHEN** the listener receives the deletion of a tax class product never referenced
- **THEN** the message is accepted
- **AND** a later `tax.tax-classes.created` for it adds no reference

### Requirement: A deleted tax class is never referenced again
Once product applies the deletion of a tax class, it SHALL hold no reference to it, and SHALL NOT record one afterwards, whatever event, redelivery, or category write comes later.

#### Scenario: An add racing a removal adds nothing
- **WHEN** an add and a removal of the same tax class run at the same time
- **THEN** product holds no reference to that tax class
- **AND** a later add for it records nothing

### Requirement: Tax class listener
The product listener service SHALL consume the queue `product.tax-classes.events`, tell the two events apart by their `subject`, and accept a message only after its change is committed. When the product database cannot be reached, it SHALL release the message for redelivery. A message with an unknown `subject` or a malformed body SHALL be moved to `product.tax-classes.events.dead`.

#### Scenario: The database is down
- **WHEN** the listener receives a deletion and the product database cannot be reached
- **THEN** the message is released
- **AND** it is applied once the database is back

#### Scenario: A message no handler reads is dead-lettered
- **WHEN** the listener receives a message whose body is not `{"ids":[...]}`
- **THEN** the message is moved to `product.tax-classes.events.dead`
