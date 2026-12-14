# mail-delivery Specification

## Purpose

Delivers one mail to one recipient through the configured SMTP server, so other features can reach a person at an email address.

## Requirements

### Requirement: Send a mail
The system SHALL accept a mail with an identifier, one recipient address, a subject, a text body, and an optional HTML body, and SHALL hand one message to the configured SMTP server. The send SHALL return nothing. The caller chooses the identifier.

#### Scenario: Send a text mail
- **WHEN** a caller sends a mail to ana@example.com with subject Welcome and text body Hello Ana
- **THEN** the SMTP server receives one message for ana@example.com
- **AND** the message subject is Welcome and its text body is Hello Ana
- **AND** the message has no HTML body

#### Scenario: Send a mail with an HTML body
- **WHEN** a caller sends a mail to ana@example.com with text body Hello Ana and HTML body `<p>Hello Ana</p>`
- **THEN** the message offers the text body and the HTML body as alternatives of the same content

#### Scenario: Two sends are two messages
- **WHEN** a caller sends two mails with the same content and different identifiers
- **THEN** the SMTP server receives two messages

#### Scenario: An identifier is not deduplicated
- **WHEN** a caller sends two mails with the same identifier
- **THEN** the SMTP server receives two messages with the same `Message-ID`

### Requirement: Mail identifier
The system SHALL accept an identifier that is a UUID in its 36-character hyphenated hexadecimal form, in either letter case. Any other identifier SHALL be an invalid-mail failure, and the system SHALL send nothing.

#### Scenario: A UUID is accepted
- **WHEN** a caller sends a mail with identifier 6a920dea-cce7-4360-ab93-1dfe2b7477a2
- **THEN** the SMTP server receives the message

#### Scenario: An identifier that is not a UUID is rejected
- **WHEN** a caller sends a mail with identifier welcome-ana
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

#### Scenario: An identifier with a line break is rejected
- **WHEN** a caller sends a mail with identifier 6a920dea-cce7-4360-ab93-1dfe2b7477a2 followed by a line feed
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

### Requirement: Message identifier
The system SHALL set the message `Message-ID` to the mail identifier followed by an at sign and the domain of the configured sender address in its ASCII form, enclosed in angle brackets.

#### Scenario: The Message-ID names the mail
- **WHEN** the configured sender address is no-reply@pimiento.test and a caller sends a mail with identifier 6a920dea-cce7-4360-ab93-1dfe2b7477a2
- **THEN** the message `Message-ID` is `<6a920dea-cce7-4360-ab93-1dfe2b7477a2@pimiento.test>`

#### Scenario: An internationalized sender domain is written in ASCII
- **WHEN** the configured sender address is no-reply@jõgeva.ee and a caller sends a mail with identifier 6a920dea-cce7-4360-ab93-1dfe2b7477a2
- **THEN** the message `Message-ID` is `<6a920dea-cce7-4360-ab93-1dfe2b7477a2@xn--jgeva-dua.ee>`

### Requirement: Configured sender
The system SHALL send every message from the configured sender name and address. A caller SHALL NOT choose the sender.

#### Scenario: The sender comes from configuration
- **WHEN** the configured sender is Pimiento at no-reply@pimiento.test and a caller sends a mail
- **THEN** the message `From` is Pimiento with address no-reply@pimiento.test
- **AND** the SMTP envelope sender is no-reply@pimiento.test

### Requirement: Recipient address
The system SHALL accept a recipient that is one valid email address: an SMTP mailbox as RFC 5321 defines it, extended to UTF-8 by RFC 6531, with no display name, comment, or surrounding whitespace. The system SHALL keep the local part unchanged. Any other recipient SHALL be an invalid-mail failure, and the system SHALL send nothing.

#### Scenario: A plain address is accepted
- **WHEN** a caller sends a mail to ana@example.com
- **THEN** the SMTP server receives the message for ana@example.com

#### Scenario: Letter case is kept
- **WHEN** a caller sends a mail to Ana@Example.com
- **THEN** the SMTP server receives the message for a local part Ana

#### Scenario: An empty address is rejected
- **WHEN** a caller sends a mail to an empty address
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

#### Scenario: An address without an at sign is rejected
- **WHEN** a caller sends a mail to ana.example.com
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

#### Scenario: Two addresses are rejected
- **WHEN** a caller sends a mail to `ana@example.com,bob@example.com`
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

#### Scenario: A display name is rejected
- **WHEN** a caller sends a mail to `Ana <ana@example.com>`
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

#### Scenario: A comment is rejected
- **WHEN** a caller sends a mail to `ana(work)@example.com`
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

#### Scenario: Surrounding whitespace is rejected
- **WHEN** a caller sends a mail to ` ana@example.com` with a leading space
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

### Requirement: Recipient length
The system SHALL accept a local part of at most 64 octets and an address of at most 254 octets, counted in UTF-8. A longer one SHALL be an invalid-mail failure, and the system SHALL send nothing.

#### Scenario: An address of the maximum length is accepted
- **WHEN** a caller sends a mail to an address of 254 octets whose local part has 64 octets
- **THEN** the SMTP server receives the message for that address

#### Scenario: A local part longer than the maximum is rejected
- **WHEN** a caller sends a mail to an address whose local part has 65 octets
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

#### Scenario: An address longer than the maximum is rejected
- **WHEN** a caller sends a mail to an address of 255 octets
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

#### Scenario: Octets are counted, not characters
- **WHEN** a caller sends a mail to an address whose local part is 33 copies of ñ
- **THEN** the caller receives an invalid-mail failure, because those are 66 octets
- **AND** the system sends nothing

### Requirement: Unquoted local part
The system SHALL accept an unquoted local part made of atoms separated by single dots. An atom is one or more letters, digits, characters outside ASCII other than control characters, or characters from ``!#$%&'*+-/=?^_`{|}~``. Any other unquoted local part SHALL be an invalid-mail failure, and the system SHALL send nothing.

#### Scenario: A dotted and tagged local part is accepted
- **WHEN** a caller sends a mail to ana.maria+verify@mail.example.com
- **THEN** the SMTP server receives the message for ana.maria+verify@mail.example.com

#### Scenario: Atom characters are accepted
- **WHEN** a caller sends a mail to ``o'brien!#$%&*/=?^_`{|}~-@example.com``
- **THEN** the SMTP server receives the message for that address

#### Scenario: A local part outside ASCII is accepted
- **WHEN** a caller sends a mail to añá@example.com
- **THEN** the system hands the message to the SMTP server for añá@example.com

#### Scenario: An unquoted comma is rejected
- **WHEN** a caller sends a mail to `ana,bob@example.com`
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

#### Scenario: An unquoted space is rejected
- **WHEN** a caller sends a mail to `ana maria@example.com`
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

#### Scenario: A dot at the start of the local part is rejected
- **WHEN** a caller sends a mail to .ana@example.com
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

#### Scenario: A dot at the end of the local part is rejected
- **WHEN** a caller sends a mail to ana.@example.com
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

#### Scenario: Two dots in a row are rejected
- **WHEN** a caller sends a mail to ana..maria@example.com
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

#### Scenario: A control character outside ASCII is rejected
- **WHEN** a caller sends a mail to an address whose local part holds U+0085 NEXT LINE
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

#### Scenario: A malformed character is rejected
- **WHEN** a caller sends a mail to an address whose local part contains an unpaired surrogate
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

### Requirement: Quoted local part
The system SHALL accept a local part in double quotes that holds spaces, printable ASCII other than a double quote or a backslash, characters outside ASCII other than control characters, and pairs of a backslash and a printable ASCII character or a space. Any other quoted local part SHALL be an invalid-mail failure, and the system SHALL send nothing.

#### Scenario: A quoted local part with a space is accepted
- **WHEN** a caller sends a mail to `"ana maria"@example.com`
- **THEN** the system hands the message to the SMTP server for `"ana maria"@example.com`

#### Scenario: A quoted local part with a comma and an at sign is accepted
- **WHEN** a caller sends a mail to `"ana,bob@home"@example.com`
- **THEN** the system hands one message to the SMTP server for that one address

#### Scenario: A quoted pair is accepted
- **WHEN** a caller sends a mail to `"ana\"bob"@example.com`
- **THEN** the system hands the message to the SMTP server for that address

#### Scenario: An unclosed quote is rejected
- **WHEN** a caller sends a mail to `"ana@example.com`
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

#### Scenario: A line break in a quoted local part is rejected
- **WHEN** a caller sends a mail to a quoted local part that contains a line feed, at example.com
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

### Requirement: Recipient domain name
The system SHALL accept a domain of one or more labels separated by single dots. A label is ASCII letters, digits, and hyphens that neither start nor end with a hyphen, or an internationalized label with a valid ASCII form, in either letter case. In ASCII form a label SHALL be at most 63 octets and the domain at most 255. Any other domain SHALL be an invalid-mail failure, and the system SHALL send nothing.

#### Scenario: A single-label domain is accepted
- **WHEN** a caller sends a mail to ana@localhost
- **THEN** the system hands the message to the SMTP server for ana@localhost

#### Scenario: An internationalized domain is accepted
- **WHEN** a caller sends a mail to ana@jõgeva.ee
- **THEN** the SMTP server receives the message for ana@xn--jgeva-dua.ee

#### Scenario: An internationalized domain in uppercase is accepted
- **WHEN** a caller sends a mail to ana@JÕGEVA.ee
- **THEN** the SMTP server receives the message for ana@xn--jgeva-dua.ee

#### Scenario: A label that starts with a hyphen is rejected
- **WHEN** a caller sends a mail to ana@-example.com
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

#### Scenario: A label that ends with a hyphen is rejected
- **WHEN** a caller sends a mail to ana@example-.com
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

#### Scenario: An empty label is rejected
- **WHEN** a caller sends a mail to ana@example..com
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

#### Scenario: A trailing dot is rejected
- **WHEN** a caller sends a mail to ana@example.com.
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

#### Scenario: An underscore in a label is rejected
- **WHEN** a caller sends a mail to ana@my_host.example.com
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

#### Scenario: A label longer than the maximum is rejected
- **WHEN** a caller sends a mail to an address whose domain has a label of 64 letters
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

### Requirement: Recipient address literal
The system SHALL accept, in place of a domain, an IPv4 address literal such as `[192.0.2.1]` or an IPv6 address literal such as `[IPv6:2001:db8::1]`. Any other address literal SHALL be an invalid-mail failure, and the system SHALL send nothing.

#### Scenario: An IPv4 address literal is accepted
- **WHEN** a caller sends a mail to ana@[192.0.2.1]
- **THEN** the system hands the message to the SMTP server for ana@[192.0.2.1]

#### Scenario: An IPv6 address literal is accepted
- **WHEN** a caller sends a mail to ana@[IPv6:2001:db8::1]
- **THEN** the system hands the message to the SMTP server for ana@[IPv6:2001:db8::1]

#### Scenario: An invalid IPv4 literal is rejected
- **WHEN** a caller sends a mail to ana@[192.0.2.256]
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

#### Scenario: An IPv6 literal without its tag is rejected
- **WHEN** a caller sends a mail to ana@[2001:db8::1]
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

#### Scenario: An address literal with an unknown tag is rejected
- **WHEN** a caller sends a mail to ana@[x-tag:content]
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

### Requirement: Addresses the system cannot carry
The system SHALL report a mail-rejected failure, and SHALL send nothing, for a valid recipient whose quoted local part contains a less-than or a greater-than sign, or whose domain reads as an IPv4 address other than the domain itself, because the system cannot hand that address over unchanged.

#### Scenario: An angle bracket in a quoted local part is refused
- **WHEN** a caller sends a mail to `"ana<bob>"@example.com`
- **THEN** the caller receives a mail-rejected failure
- **AND** the system sends nothing

#### Scenario: A single numeric domain label is refused
- **WHEN** a caller sends a mail to ana@123
- **THEN** the caller receives a mail-rejected failure
- **AND** the system sends nothing

#### Scenario: A numeric top-level label is carried unchanged
- **WHEN** a caller sends a mail to ana@example.123
- **THEN** the SMTP server receives the message for ana@example.123

### Requirement: Subject
The system SHALL accept a subject of 1 through 255 Unicode code points with no control character and no unpaired surrogate, and SHALL deliver it unchanged, including characters outside ASCII. Any other subject SHALL be an invalid-mail failure, and the system SHALL send nothing.

#### Scenario: A subject outside ASCII reads back unchanged
- **WHEN** a caller sends a mail with subject Confirma tu dirección de correo
- **THEN** a mail client reading the message shows the subject Confirma tu dirección de correo

#### Scenario: A subject of the maximum length is accepted
- **WHEN** a caller sends a mail with a subject of 255 code points
- **THEN** the SMTP server receives the message with that subject

#### Scenario: An empty subject is rejected
- **WHEN** a caller sends a mail with an empty subject
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

#### Scenario: A subject longer than the maximum is rejected
- **WHEN** a caller sends a mail with a subject of 256 code points
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

#### Scenario: A subject with a line break is rejected
- **WHEN** a caller sends a mail with subject Welcome followed by a line feed and Bcc: bob@example.com
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

#### Scenario: A subject with a carriage return is rejected
- **WHEN** a caller sends a mail with a subject that contains a carriage return
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

#### Scenario: A subject with an unpaired surrogate is rejected
- **WHEN** a caller sends a mail with a subject that contains an unpaired surrogate
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

### Requirement: Bodies
The system SHALL require a text body of at least one code point, and SHALL accept an HTML body of at least one code point when a caller submits one. Neither body SHALL contain an unpaired surrogate. The system SHALL deliver each body unchanged. An empty or malformed body SHALL be an invalid-mail failure, and the system SHALL send nothing.

#### Scenario: Bodies outside ASCII read back unchanged
- **WHEN** a caller sends a mail with text body Hola, Begoña and HTML body `<p>Hola, Begoña</p>`
- **THEN** a mail client reading the message shows the text body Hola, Begoña and the HTML body `<p>Hola, Begoña</p>`

#### Scenario: An empty text body is rejected
- **WHEN** a caller sends a mail with an empty text body
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

#### Scenario: An empty HTML body is rejected
- **WHEN** a caller sends a mail with an empty HTML body
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

#### Scenario: A body with an unpaired surrogate is rejected
- **WHEN** a caller sends a mail with a text body that contains an unpaired surrogate
- **THEN** the caller receives an invalid-mail failure
- **AND** the system sends nothing

### Requirement: Accepted means handed over
A send SHALL succeed once the SMTP server accepts the message. The system SHALL NOT store the mail, retry it, or report what happens to it after the server accepts it.

#### Scenario: Success is the server's acceptance
- **WHEN** the SMTP server accepts the message
- **THEN** the send completes
- **AND** the system keeps no record of it

#### Scenario: A failed send is not retried
- **WHEN** a send fails
- **THEN** the SMTP server receives no second attempt from that send

### Requirement: Rejected mail
The system SHALL report a mail-rejected failure when the SMTP server permanently refuses the recipient or the message.

#### Scenario: The server refuses the recipient
- **WHEN** the SMTP server answers the recipient with a permanent failure
- **THEN** the caller receives a mail-rejected failure

#### Scenario: A refused sender is not a rejected mail
- **WHEN** the SMTP server permanently refuses the configured sender address
- **THEN** the caller receives a mail-server-unavailable failure

#### Scenario: The server does not accept an internationalized local part
- **WHEN** a caller sends a mail to añá@example.com and the SMTP server neither offers SMTPUTF8 nor accepts the address
- **THEN** the caller receives a mail-rejected failure

#### Scenario: The server refuses a quoted local part
- **WHEN** a caller sends a mail to `"ana maria"@example.com` and the SMTP server answers that recipient with 501
- **THEN** the caller receives a mail-rejected failure

#### Scenario: The server refuses the message
- **WHEN** the SMTP server answers the message content with a permanent failure
- **THEN** the caller receives a mail-rejected failure

### Requirement: Unavailable mail server
The system SHALL report a mail-server-unavailable failure when it cannot hand the message over for any reason other than a permanent refusal of the recipient or the message, including a permanent refusal of the configured sender. The system SHALL stop waiting for a server that does not answer within 10 seconds.

#### Scenario: The server cannot be reached
- **WHEN** nothing listens at the configured SMTP address
- **THEN** the caller receives a mail-server-unavailable failure

#### Scenario: The server stops answering
- **WHEN** the SMTP server accepts the connection and then sends nothing
- **THEN** the caller receives a mail-server-unavailable failure no later than about 10 seconds after the server's last answer

#### Scenario: The server answers with a temporary failure
- **WHEN** the SMTP server answers the recipient with a temporary failure
- **THEN** the caller receives a mail-server-unavailable failure

#### Scenario: The server refuses the credentials
- **WHEN** the SMTP server refuses the configured credentials
- **THEN** the caller receives a mail-server-unavailable failure

### Requirement: Configuration
The system SHALL read the SMTP server URL, the sender address, and the sender name from the environment when it starts. The URL SHALL use the smtp or smtps scheme, name a host, and carry no query and no fragment. The sender address SHALL be a valid email address by the recipient rules, and one the system can carry. The sender name SHALL follow the subject rule. A missing or invalid value SHALL stop the system at startup with a failure that names the variable and does not contain the URL.

#### Scenario: Valid configuration starts
- **WHEN** the system starts with URL smtp://127.0.0.1:1025, sender address no-reply@pimiento.test, and sender name Pimiento
- **THEN** the system starts

#### Scenario: Implicit TLS is used for smtps
- **WHEN** the system starts with an smtps URL
- **THEN** every connection to the SMTP server starts with TLS

#### Scenario: A URL with another scheme stops startup
- **WHEN** the system starts with URL https://mail.example.com
- **THEN** startup fails with a failure that names the SMTP URL variable

#### Scenario: A URL with a query stops startup
- **WHEN** the system starts with URL smtp://127.0.0.1:1025?jsonTransport=true
- **THEN** startup fails with a failure that names the SMTP URL variable

#### Scenario: A URL whose host the transport cannot use stops startup
- **WHEN** the system starts with URL smtp://user:secret@exa%2Fmple.com
- **THEN** startup fails with a failure that names the SMTP URL variable
- **AND** the startup failure contains neither the user nor the password

#### Scenario: A URL with credentials is not echoed
- **WHEN** the system starts with a URL that is not valid and contains a user and a password
- **THEN** the startup failure contains neither the user nor the password

#### Scenario: An invalid sender address stops startup
- **WHEN** the system starts with sender address no-reply
- **THEN** startup fails with a failure that names the sender address variable

#### Scenario: A missing sender address stops startup
- **WHEN** the system starts without a sender address
- **THEN** startup fails with a failure that names the sender address variable

#### Scenario: An empty sender name stops startup
- **WHEN** the system starts with an empty sender name
- **THEN** startup fails with a failure that names the sender name variable
