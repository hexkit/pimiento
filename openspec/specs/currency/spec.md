# currency Specification

## Purpose

Records the currencies a price can name, and lets callers create currencies, find them by code, update the mutable fields of one, and delete one.

## Requirements

### Requirement: Currency result
The system SHALL return a currency as its identifier, code, symbol, native symbol, decimal-digit count, and name.

#### Scenario: Create or find returns the currency fields
- **WHEN** a caller creates or finds a currency with code usd, symbol $, native symbol $, 2 decimal digits, and name US Dollar
- **THEN** the result contains that identifier, code, symbol, native symbol, decimal-digit count, and name
- **AND** the result does not include a created time or an updated time

### Requirement: Create currencies
The system SHALL store the currencies a caller submits, assign each a new UUID version 4, and keep the submitted code, symbol, native symbol, decimal-digit count, and name.

#### Scenario: Create a currency
- **WHEN** a caller creates a currency with code usd, symbol $, native symbol $, 2 decimal digits, and name US Dollar
- **THEN** the system stores that one currency
- **AND** the identifier is a new UUID version 4
- **AND** the stored code, symbol, native symbol, decimal-digit count, and name are the submitted values

#### Scenario: Create two currencies at once
- **WHEN** a caller creates a currency with code usd and another currency with code eur
- **THEN** the system stores both currencies
- **AND** each identifier is a new UUID version 4

### Requirement: Currency code
The system SHALL accept a code of 1 through 32 lowercase letters from a to z, and SHALL store that code unchanged. Any other code SHALL be an invalid-currency failure, and the system SHALL store no currency.

#### Scenario: A one-letter code is stored
- **WHEN** a caller creates a currency with code a
- **THEN** the system stores the code a

#### Scenario: A lowercase code within the maximum is stored unchanged
- **WHEN** a caller creates a currency with code unitedstates
- **THEN** the system stores the code unitedstates

#### Scenario: A code of the maximum length is stored
- **WHEN** a caller creates a currency with a code of 32 lowercase letters
- **THEN** the system stores that code

#### Scenario: A code longer than the maximum is rejected
- **WHEN** a caller creates a currency with a code of 2693 lowercase letters
- **THEN** the caller receives an invalid-currency failure
- **AND** the system stores no currency

#### Scenario: An empty code is rejected
- **WHEN** a caller creates a currency with an empty code
- **THEN** the caller receives an invalid-currency failure
- **AND** the system stores no currency

#### Scenario: A code with a space is rejected
- **WHEN** a caller creates a currency with code us d
- **THEN** the caller receives an invalid-currency failure
- **AND** the system stores no currency

#### Scenario: An uppercase code is rejected
- **WHEN** a caller creates a currency with code USD
- **THEN** the caller receives an invalid-currency failure
- **AND** the system stores no currency

#### Scenario: A code with a digit is rejected
- **WHEN** a caller creates a currency with code usd1
- **THEN** the caller receives an invalid-currency failure
- **AND** the system stores no currency

#### Scenario: A code with another character is rejected
- **WHEN** a caller creates a currency with code us-d
- **THEN** the caller receives an invalid-currency failure
- **AND** the system stores no currency

### Requirement: Empty text fields
The system SHALL reject an empty symbol, native symbol, or name on create and on update as an invalid-currency failure. The system SHALL store no currency on that create and SHALL leave every stored currency unchanged on that update.

#### Scenario: Create with an empty symbol
- **WHEN** a caller creates a currency with an empty symbol
- **THEN** the caller receives an invalid-currency failure
- **AND** the system stores no currency

#### Scenario: Create with an empty native symbol
- **WHEN** a caller creates a currency with an empty native symbol
- **THEN** the caller receives an invalid-currency failure
- **AND** the system stores no currency

#### Scenario: Create with an empty name
- **WHEN** a caller creates a currency with an empty name
- **THEN** the caller receives an invalid-currency failure
- **AND** the system stores no currency

#### Scenario: Update with an empty symbol
- **WHEN** a caller updates a stored currency with an empty symbol
- **THEN** the caller receives an invalid-currency failure
- **AND** the stored currency is unchanged

#### Scenario: Update with an empty native symbol
- **WHEN** a caller updates a stored currency with an empty native symbol
- **THEN** the caller receives an invalid-currency failure
- **AND** the stored currency is unchanged

#### Scenario: Update with an empty name
- **WHEN** a caller updates a stored currency with an empty name
- **THEN** the caller receives an invalid-currency failure
- **AND** the stored currency is unchanged

### Requirement: Text is stored as submitted
The system SHALL store a non-empty symbol, native symbol, and name as submitted, including spaces and letter case.

#### Scenario: A symbol of one space is stored
- **WHEN** a caller creates a currency with a symbol of one space
- **THEN** a later find of that code returns a symbol of one space

#### Scenario: Letter case is kept
- **WHEN** a caller creates a currency with symbol US$ and name US Dollar
- **THEN** a later find of that code returns symbol US$ and name US Dollar

### Requirement: Decimal digits
The system SHALL accept a decimal-digit count that is an integer from 0 through 8. Any other count SHALL be an invalid-currency failure on create and on update, and the system SHALL leave stored currencies unchanged.

#### Scenario: Zero decimal digits
- **WHEN** a caller creates a currency with 0 decimal digits
- **THEN** the system stores 0 decimal digits

#### Scenario: The maximum decimal-digit count is stored
- **WHEN** a caller creates a currency with 8 decimal digits
- **THEN** the system stores 8 decimal digits

#### Scenario: A count above the maximum is rejected
- **WHEN** a caller creates a currency with 9 decimal digits
- **THEN** the caller receives an invalid-currency failure
- **AND** the system stores no currency

#### Scenario: A negative count is rejected
- **WHEN** a caller creates a currency with -1 decimal digits
- **THEN** the caller receives an invalid-currency failure
- **AND** the system stores no currency

#### Scenario: A fractional count is rejected
- **WHEN** a caller creates a currency with 1.5 decimal digits
- **THEN** the caller receives an invalid-currency failure
- **AND** the system stores no currency

#### Scenario: Update with a negative count
- **WHEN** a caller updates a stored currency with -1 decimal digits
- **THEN** the caller receives an invalid-currency failure
- **AND** the stored currency is unchanged

#### Scenario: Update with a count above the maximum
- **WHEN** a caller updates a stored currency with 9 decimal digits
- **THEN** the caller receives an invalid-currency failure
- **AND** the stored currency is unchanged

### Requirement: Unique code
The system SHALL reject a create whose code is already stored as a code-already-used failure, and SHALL leave the stored currency unchanged.

#### Scenario: Create repeats a code
- **WHEN** a caller creates a currency with a code that is already stored
- **THEN** the caller receives a code-already-used failure
- **AND** the stored currency is unchanged
- **AND** the system stores no second currency

### Requirement: Unique symbol
The system SHALL reject a create or update whose symbol is already stored on another currency as a symbol-already-used failure, and SHALL leave every stored currency unchanged.

#### Scenario: Create repeats a symbol
- **WHEN** a caller creates a currency with a symbol that is already stored
- **THEN** the caller receives a symbol-already-used failure
- **AND** the stored currency is unchanged
- **AND** the system stores no second currency

#### Scenario: Update repeats another currency's symbol
- **WHEN** a caller updates a currency to a symbol stored on a different currency
- **THEN** the caller receives a symbol-already-used failure
- **AND** both stored currencies are unchanged

#### Scenario: Create would repeat both a code and a symbol
- **WHEN** a caller creates a currency whose code is already stored and whose symbol is already stored
- **THEN** the caller receives either a code-already-used failure or a symbol-already-used failure
- **AND** the system stores no currency
- **AND** a later create that still repeats the other value receives that remaining failure

### Requirement: Update keeps the current symbol
The system SHALL accept an update that keeps that currency's current symbol.

#### Scenario: Update changes the name and keeps the symbol
- **WHEN** a caller updates a stored currency, keeps its symbol, and submits a new name
- **THEN** the stored name is the new name
- **AND** the stored symbol is unchanged

### Requirement: Repeated native symbol and name
The system SHALL allow more than one currency to store the same native symbol, and more than one currency to store the same name.

#### Scenario: Two currencies share a native symbol and a name
- **WHEN** a caller creates two currencies with different codes and symbols and the same native symbol and name
- **THEN** the system stores both currencies

### Requirement: Code and symbol may match
The system SHALL allow one currency's code to equal another currency's symbol. The system SHALL allow a currency's own code and its own symbol to be equal.

#### Scenario: A code equals another currency's symbol
- **WHEN** one stored currency has code usd and another currency is created with symbol usd and a different code
- **THEN** the system stores the second currency

#### Scenario: A currency's code and symbol are equal
- **WHEN** a caller creates a currency whose code and symbol are both usd
- **THEN** the system stores that currency with code usd and symbol usd

### Requirement: Code does not change
An update SHALL leave the identifier and the code unchanged, and SHALL write the symbol, native symbol, decimal-digit count, and name the caller submits.

#### Scenario: Update writes the mutable fields
- **WHEN** a caller updates a stored currency's symbol, native symbol, decimal-digit count, and name
- **THEN** those four stored values are the submitted values
- **AND** the identifier is unchanged
- **AND** the code is unchanged

#### Scenario: Update submits no mutable field
- **WHEN** a caller updates a stored currency and submits no mutable field
- **THEN** the stored symbol, native symbol, decimal-digit count, and name are unchanged
- **AND** the identifier and the code are unchanged

### Requirement: Update one currency
The system SHALL update one stored currency, naming it by its code. After the update is stored, the system SHALL read that currency by its code in a separate step and return that read.

#### Scenario: Update is followed by a read of that code
- **WHEN** a caller updates a stored currency and the following read finds it
- **THEN** the caller receives that currency

#### Scenario: The read after update finds no currency
- **WHEN** a caller updates a stored currency and the following read finds no currency
- **THEN** the caller receives no currency

### Requirement: Update a code that is not stored
The system SHALL store nothing for an update of a code that matches no currency, SHALL leave every stored currency unchanged, and SHALL return no currency.

#### Scenario: Update an unknown code
- **WHEN** a caller updates a code that matches no currency
- **THEN** the caller receives no currency
- **AND** stored currencies stay as they were

### Requirement: Delete one currency
The system SHALL remove one stored currency and SHALL return an empty result.

#### Scenario: Delete a stored currency
- **WHEN** a caller deletes a stored currency identifier
- **THEN** that currency is gone
- **AND** the caller receives an empty result
- **AND** a later find of its code returns no currency

### Requirement: Missing currency on delete
The system SHALL reject a delete of an identifier that is not stored as a missing-currency failure, and SHALL leave every stored currency unchanged.

#### Scenario: Delete an unknown identifier
- **WHEN** a caller deletes an identifier that matches no currency
- **THEN** the caller receives a missing-currency failure
- **AND** stored currencies stay as they were

### Requirement: Find currencies by code
The system SHALL return the currencies with the given codes, or no currency when no currency has them. A search SHALL NOT fail because a code is empty, uppercase, longer than 32 letters, or otherwise not a valid code.

#### Scenario: Find a stored code
- **WHEN** a caller searches for a code that is stored
- **THEN** the caller receives that currency

#### Scenario: Find two stored codes
- **WHEN** a caller searches for codes usd and eur and both are stored
- **THEN** the caller receives both currencies

#### Scenario: Find a code that is not stored
- **WHEN** a caller searches for a code that no currency has
- **THEN** the caller receives no currency

#### Scenario: Search does not reject an uppercase code
- **WHEN** a caller searches for code USD and no currency has that code
- **THEN** the caller receives no currency
- **AND** the caller receives no invalid-currency failure

#### Scenario: Search does not reject a code longer than the maximum
- **WHEN** a caller searches for a code of 2693 lowercase letters and no currency has that code
- **THEN** the caller receives no currency
- **AND** the caller receives no invalid-currency failure

### Requirement: Read after create
After storing a create, the system SHALL read the created currencies by the submitted codes in a separate step and return that read.

#### Scenario: Create is followed by a read of that code
- **WHEN** a caller creates a currency and the following read finds it
- **THEN** the caller receives that currency
- **AND** the identifier is the identifier assigned at create

#### Scenario: The read after create finds no currency
- **WHEN** a caller creates a currency and the following read finds no currency
- **THEN** the caller receives no currency

### Requirement: A read can overlap an update
A search by code, and the read after a create or an update, SHALL be allowed to return the symbol, native symbol, decimal-digit count, and name from before a concurrent update of that currency or from after it. The code SHALL identify the same currency.

#### Scenario: Search overlaps an update
- **WHEN** a caller searches by code while an update of that currency is in progress
- **THEN** the result has that currency's code
- **AND** the symbol, native symbol, decimal-digit count, and name are the values from before the update or the values from after it

#### Scenario: The read after a write overlaps a later update
- **WHEN** a caller creates or updates a currency and another update of that currency is stored before the following read
- **THEN** the result has the code stored at create
- **AND** the symbol, native symbol, decimal-digit count, and name are either the values written by the caller's write or the values from the later update
