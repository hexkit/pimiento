# Proposal

## Why

Pimiento sends no email today. Users who sign up with an email and a password will need to prove they own that address, and that proof starts with a message in their inbox. A mail is that message: one recipient, a subject, a text body, and an optional HTML body, handed to an SMTP server. This change adds the application that delivers it, so the email verification change can send a mail command instead of talking SMTP itself.

## What Changes

- Add the mail application package `@pimiento/backend-mail-application` at `packages/backend/apps/mail/application`, with mail delivery as its first feature.
- A caller sends a mail with an identifier it chose, one recipient address, a subject, a text body, and an optional HTML body. The system hands one message to the configured SMTP server and returns nothing. The message carries the identifier in its `Message-ID`.
- Another application sends a mail by dispatching the exported `SendMailCommand` from its own input port on the process command bus. The mail application's handler takes it. A service that loads the sending application also loads the mail container modules. There is no mailing service, so the mail application has no input port.
- The sender is configuration, not input. Every message comes from the configured sender name and address.
- The identifier is a UUID. A recipient is one valid email address: an SMTP mailbox by RFC 5321, extended to UTF-8 by RFC 6531, so quoted local parts, internationalized local parts and domains, single-label domains, and IPv4 and IPv6 address literals are accepted. An identifier that is not a UUID, an address that is not valid by those RFCs, a display name, a list of addresses, a subject that is empty, longer than 255 code points, or holds a control character, and an empty text or HTML body are an invalid-mail failure, and nothing is sent.
- A valid address whose quoted local part contains `<` or `>` is a mail-rejected failure, because the mail library would deliver it to another mailbox.
- A send succeeds when the SMTP server accepts the message. The system does not store the mail, retry it, or track it after that.
- A permanent SMTP refusal of the recipient or the message is a mail-rejected failure. An SMTP server that cannot be reached, stops answering for 10 seconds, refuses the credentials, or answers with a temporary failure is a mail-server-unavailable failure.
- The SMTP server URL, the sender address, and the sender name come from the environment. An invalid value stops the application at startup without echoing the URL.
- Add a MailDev container to `packages/backend/tools/compose.yaml`. It accepts SMTP on `127.0.0.1:1025` and shows every caught message on `http://127.0.0.1:1080`, so local development never delivers to a real inbox.
- No driving service. The email verification change adds the first sender: an auth input port.
- The architecture docs and `AGENTS.md` state how one application calls another in the same process: an input port sends a command or query the other package exports, package dependencies stay acyclic, and every service that loads the sender loads the receiver's container modules.

## Capabilities

### New Capabilities

- `mail-delivery`: Send one mail to one recipient through the configured SMTP server, validate the recipient and the content, and report rejected and unavailable deliveries.

### Modified Capabilities

- None.

## Impact

- New package `@pimiento/backend-mail-application` (`packages/backend/apps/mail/application`): domain model and checks, a command, a handler, an output port, a nodemailer adapter, env and SMTP container modules, and a feature container module. Layout follows `@pimiento/backend-fulfillment-application`, without Prisma.
- New runtime dependency `nodemailer`, pinned. It ships its own type declarations.
- The mail application environment carries `PIMIENTO_MAIL_SMTP_URL`, `PIMIENTO_MAIL_FROM_ADDRESS`, and `PIMIENTO_MAIL_FROM_NAME`.
- No database table, no migration, and no Redis key. A send keeps no state between requests, so any instance can serve any send.
- `packages/backend/tools/compose.yaml` gains a `dev-mail` MailDev service. `pnpm start:dev` starts it with the other dev dependencies.
- `docs/architecture/index.md`, `cqrs.md`, `hexagonal.md`, `grpc.md`, `http.md`, and `AGENTS.md` gain the cross-application rule.
- No gRPC contract, no gRPC service, and no HTTP route. No email verification, templates, attachments, CC, BCC, reply-to, or outbox.
