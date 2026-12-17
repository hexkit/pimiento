## MODIFIED Requirements

### Requirement: Attempt limits
The HTTP API SHALL count each request that passes the request shape rule under every configured attempt limit of its operation, before it runs the operation, in fixed windows. It SHALL refuse a request over a limit with 429, the code `too-many-attempts`, and a `retry-after` header of the seconds left in the window, rounded up. A refused request SHALL store nothing and SHALL not use a nonce.

#### Scenario: A refused request has a retry time
- **WHEN** a request is over a limit whose window ends in 90.2 seconds
- **THEN** the response status is 429 with the code `too-many-attempts`
- **AND** the `retry-after` header is `91`

#### Scenario: An invalid request is not counted
- **WHEN** the sign-up count is 10, a client address has sent 10 sign-up requests with a malformed JSON body within the current hour, and it sends a valid sign-up
- **THEN** the response status is 201

### Requirement: Sign-up attempt limit
Both sign-up operations together SHALL allow the configured sign-up count of requests per client address per hour.

#### Scenario: The eleventh sign-up in an hour is refused
- **WHEN** the sign-up count is 10, a client address has sent 10 sign-up requests within the current hour, and it sends another
- **THEN** the response status is 429 with the code `too-many-attempts`
- **AND** the `retry-after` header is the whole seconds left in that hour
- **AND** the system stores no user

#### Scenario: Sign-ups for both methods share a count
- **WHEN** the sign-up count is 10, a client address has sent 6 password sign-ups and 4 ID token sign-ups within the current hour, and it sends another password sign-up
- **THEN** the response status is 429

### Requirement: Sign-in attempt limits
Both sign-in operations together SHALL allow the configured sign-in count of requests per client address per 15 minutes. Password sign-in SHALL also allow the configured password sign-in count of requests per email, under the email rule's normalization, per 15 minutes, from any address.

#### Scenario: The fifty-first sign-in from an address is refused
- **WHEN** the sign-in count is 50, a client address has sent 30 password sign-ins and 20 ID token sign-ins within 15 minutes, and it sends another sign-in
- **THEN** the response status is 429

#### Scenario: Password sign-ins are limited per email across addresses
- **WHEN** the password sign-in count is 10, 10 password sign-in requests for `jsmith@example.com` arrived from 10 client addresses within 15 minutes, and a caller sends another for `JSmith@Example.com` from a new address
- **THEN** the response status is 429 with the code `too-many-attempts`

### Requirement: Counted address
An IPv6 client address SHALL be counted by its first 64 bits. An IPv4-mapped IPv6 address SHALL be counted as its IPv4 address.

#### Scenario: Addresses in one IPv6 /64 share a count
- **WHEN** the sign-in count is 50, `2001:db8::1` has sent 50 sign-in requests within 15 minutes, and `2001:db8::2` sends a sign-in request
- **THEN** the response status is 429

#### Scenario: A mapped address counts as IPv4
- **WHEN** the sign-in count is 50, `203.0.113.7` has sent 50 sign-in requests within 15 minutes, and `::ffff:203.0.113.7` sends a sign-in request
- **THEN** the response status is 429

### Requirement: Attempt store outage
The attempt counts SHALL be shared by every running instance. When the shared store for counts cannot be read or written, every request that a configured limit counts SHALL be 503 with the code `service-unavailable`, SHALL store nothing, and SHALL not use a nonce. No instance SHALL count on its own.

#### Scenario: An unavailable store fails closed
- **WHEN** the sign-up count is configured, the shared store for counts is unavailable, and a caller sends `POST /v1/users/password` with a valid body
- **THEN** the response status is 503 with the code `service-unavailable`
- **AND** the system stores no user

#### Scenario: An operation without a configured limit ignores the store
- **WHEN** no sign-up count is configured, the shared store for counts is unavailable, and a caller sends `POST /v1/users/password` with a valid body
- **THEN** the response status is 201

#### Scenario: Counts are shared across instances
- **WHEN** the sign-up count is 10 and one client address has sent 10 sign-up requests within an hour, spread over two instances, and sends another to either instance
- **THEN** the response status is 429

### Requirement: Verification attempt limits
`POST /v1/email-verifications` SHALL allow the configured email verification count of requests per client address per hour. `POST /v1/email-verification-requests` SHALL allow the configured verification request count per client address per hour, and the configured verification request count per email, under the email rule's normalization, per hour from any address. These limits follow the attempt limit rules and share none of their counts with sign-up or sign-in.

#### Scenario: The fourth request for one email in an hour is refused
- **WHEN** the verification request count per email is 3, 3 verification mail requests for `jsmith@example.com` arrived within the current hour from different client addresses, and a caller sends another for `JSmith@Example.com`
- **THEN** the response status is 429 with the code `too-many-attempts`
- **AND** the system sends no mail

#### Scenario: The thirty-first verification from an address is refused
- **WHEN** the email verification count is 30, a client address has sent 30 verification requests within the current hour, and it sends another
- **THEN** the response status is 429 with the code `too-many-attempts`
- **AND** the system verifies no email

#### Scenario: Verification requests do not use the sign-up count
- **WHEN** the sign-up count is 10, a client address has sent 10 sign-up requests within the current hour, and it sends `POST /v1/email-verification-requests`
- **THEN** the response status is 202

### Requirement: Password reset attempt limits
`POST /v1/password-resets` SHALL allow the configured password reset count of requests per client address per hour. `POST /v1/password-reset-requests` SHALL allow the configured reset request count per client address per hour, and the configured reset request count per email, under the email rule's normalization, per hour from any address. These limits follow the attempt limit rules and share none of their counts with sign-up, sign-in, or email verification.

#### Scenario: The fourth reset request for one email in an hour is refused
- **WHEN** the reset request count per email is 3, 3 reset requests for `jsmith@example.com` arrived within the current hour from different client addresses, and a caller sends another for `JSmith@Example.com`
- **THEN** the response status is 429 with the code `too-many-attempts`
- **AND** the system sends no mail

#### Scenario: The thirty-first reset from an address is refused
- **WHEN** the password reset count is 30, a client address has sent 30 reset requests within the current hour, and it sends another
- **THEN** the response status is 429 with the code `too-many-attempts`
- **AND** the stored password is unchanged

#### Scenario: Reset requests do not use the verification count
- **WHEN** the verification request count per email is 3, 3 verification mail requests for `jsmith@example.com` arrived within the current hour, and a caller sends `POST /v1/password-reset-requests` for it
- **THEN** the response status is 202
- **AND** the system sends one reset mail to `jsmith@example.com`

## ADDED Requirements

### Requirement: Attempt limits without a count
An attempt limit whose count the user capability's attempt limit configuration leaves unset SHALL count nothing and refuse nothing.

#### Scenario: A limit without a count refuses nothing
- **WHEN** the sign-up count is not configured and a client address has sent 100 sign-up requests within the current hour and sends a valid sign-up
- **THEN** the response status is 201
