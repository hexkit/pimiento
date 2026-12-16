# Spec Delta

## ADDED Requirements

### Requirement: Access tokens through gRPC
The system SHALL expose authenticate, admin access, and sign-out through an internal gRPC service. Each request SHALL carry the access token as the end user sent it. The service SHALL answer the user behind a live token as the authenticate requirement describes, and its failures as the user gRPC status codes requirement describes. The service SHALL NOT authenticate its caller.

#### Scenario: Authenticate through gRPC returns the user
- **WHEN** an internal caller authenticates with a live token issued to `jsmith@example.com`
- **THEN** the response carries that user with its roles

#### Scenario: A revoked token is unauthenticated
- **WHEN** an internal caller authenticates with a revoked token
- **THEN** the status is `UNAUTHENTICATED` with the reason `INVALID_ACCESS_TOKEN`

#### Scenario: A member is denied admin access
- **WHEN** an internal caller asks for admin access with a live token of a user whose only role is member
- **THEN** the status is `PERMISSION_DENIED` with the reason `ACCESS_FORBIDDEN`

#### Scenario: A token store outage is unavailable
- **WHEN** the token store cannot be read and an internal caller authenticates
- **THEN** the status is `UNAVAILABLE` with the reason `ACCESS_TOKEN_STORE_UNAVAILABLE`
