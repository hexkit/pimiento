## ADDED Requirements

### Requirement: Attempt limit configuration
The system SHALL read the count of each self-service attempt limit from its own optional environment variable. The window of each limit SHALL be fixed and not configurable: 15 minutes for the sign-in limits, and one hour for every other limit.

#### Scenario: A configured count limits its attempts
- **WHEN** the sign-up count is 10 and a client address has sent 10 sign-ups within the current hour and sends another
- **THEN** the status is `RESOURCE_EXHAUSTED` with the reason `TOO_MANY_ATTEMPTS`

#### Scenario: Every limit has its own variable
- **WHEN** an operator configures the system
- **THEN** there is one variable each for email verifications per client address, verification mail requests per client address and per email, password resets per client address, password reset requests per client address and per email, password sign-ins per email, sign-ins per client address, and sign-ups per client address

### Requirement: Attempt limit count values
A set count SHALL be an integer from 1 through 1000000. The system SHALL refuse to start with any other value, and the startup error SHALL name the variable. A blank count SHALL be unset.

#### Scenario: A blank count is unset
- **WHEN** the password sign-in count is an empty string
- **THEN** the system starts with that limit off

#### Scenario: A zero count stops startup
- **WHEN** the password sign-in count is `0`
- **THEN** the system does not start
- **AND** the startup error names the password sign-in count variable

### Requirement: Unset attempt limits are off
An unset count SHALL turn its limit off: the system SHALL neither count those attempts nor read or write the attempt store for them, and SHALL log a warning at startup that names the variable.

#### Scenario: An unset count does not limit
- **WHEN** the sign-up count is unset and a client address has sent 10 sign-ups within the current hour and sends another
- **THEN** the system signs the user up

#### Scenario: An unset count does not need the attempt store
- **WHEN** the sign-up count is unset, the attempt store cannot be reached, and a caller signs up a user
- **THEN** the system signs the user up

#### Scenario: Each unset count is logged at startup
- **WHEN** the system starts with the sign-up count unset and every other count set
- **THEN** the system starts
- **AND** it logs one warning naming the sign-up count variable

## MODIFIED Requirements

### Requirement: Self-service counts the named address
Each self-service gRPC request SHALL name the end user's client address, and each configured attempt limit per client address SHALL count that address.

#### Scenario: The named client address is counted
- **WHEN** the sign-up count is 10 and an internal caller has sent 10 sign-ups within the current hour, each naming the client address `203.0.113.7`, and sends another naming it
- **THEN** the status is `RESOURCE_EXHAUSTED` with the reason `TOO_MANY_ATTEMPTS`
- **AND** the system stores no user
