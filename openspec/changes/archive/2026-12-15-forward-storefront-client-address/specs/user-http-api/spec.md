# Delta for user-http-api

## ADDED Requirements

### Requirement: Forwarded client address
A request that carries `Pimiento-Client-Address` SHALL be counted under that address only when it also carries one of the configured forwarding secrets in `Pimiento-Forwarding-Secret` and the value is an IP address. Any other request with that header SHALL be refused with 400 `invalid-request` before the operation runs.

#### Scenario: A caller with a forwarding secret names the client address
- **WHEN** forwarding secrets are configured, the connection address is `10.0.0.2`, and the request carries `Pimiento-Client-Address: 203.0.113.7` and one of them in `Pimiento-Forwarding-Secret`
- **THEN** the client address is `203.0.113.7`

#### Scenario: A forwarded address without the secret is refused
- **WHEN** forwarding secrets are configured and the request carries `Pimiento-Client-Address: 203.0.113.7` with another value in `Pimiento-Forwarding-Secret`
- **THEN** the response status is 400 with code `invalid-request`
- **AND** no attempt is counted

#### Scenario: A forwarded address is refused when no secret is configured
- **WHEN** no forwarding secrets are configured and the request carries `Pimiento-Client-Address`
- **THEN** the response status is 400 with code `invalid-request`

#### Scenario: A forwarded value that is not an IP address is refused
- **WHEN** the request carries a configured forwarding secret and `Pimiento-Client-Address: shopper.example.com`
- **THEN** the response status is 400 with code `invalid-request`

#### Scenario: Browsers cannot send the forwarding headers
- **WHEN** a browser on an allowed origin sends a preflight asking for `pimiento-client-address`
- **THEN** `Access-Control-Allow-Headers` names only `Content-Type`

### Requirement: Forwarding secrets configuration
The HTTP API SHALL read an optional, comma-separated list of at most two forwarding secrets from the environment. It SHALL refuse to start when the list has more than two entries, or an entry is not at least 32 visible ASCII characters other than a comma, and the startup error SHALL name the variable.

#### Scenario: No forwarding secrets starts
- **WHEN** the forwarding secrets are empty
- **THEN** the HTTP API starts and accepts no forwarded client address

#### Scenario: Two secrets accept either during a rotation
- **WHEN** the forwarding secrets are an old and a new secret, and a caller forwards a client address with either
- **THEN** the client address is the forwarded one

#### Scenario: Three forwarding secrets stop startup
- **WHEN** the forwarding secrets list three entries
- **THEN** the HTTP API does not start
- **AND** the startup error names the forwarding secrets variable

#### Scenario: A short forwarding secret stops startup
- **WHEN** the forwarding secrets are `short-secret`
- **THEN** the HTTP API does not start
- **AND** the startup error names the forwarding secrets variable
