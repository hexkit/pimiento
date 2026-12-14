# Design

## Context

See `proposal.md` for why. The requirements are `specs/mail-delivery/spec.md`.

`@pimiento/backend-fulfillment-application` is the reference for layout, CQRS, ports, and tests. `@pimiento/backend-auth-application` is the reference for an application whose output ports reach something other than Prisma: its Redis container module binds a library client, and its adapters inject that client directly. `pnpm-workspace.yaml` already includes `packages/backend/apps/*/*`, so the new package path is in the workspace. The command and query bus identifiers live in `@pimiento/backend-common`.

Every process has one command bus and one query bus, bound onto the identifiers in `@pimiento/backend-common`. Any command a container module binds a handler for is reachable from any input port in that process. The architecture docs say an input port sends commands and queries, and that an output port is how an application calls outward, but they say nothing about one application calling another.

`packages/backend/tools/compose.yaml` runs `dev-db` and `auth-cache`. Its `start:dev` runs `docker compose up --wait`, so a new compose service starts with every service's `start:dev`.

CI runs `test:unit` and `test:integration` without Docker services, and `test:uncommitted` runs every Vitest project, so a committed test that needs MailDev would fail there.

## Goals / Non-Goals

**Goals:**

- Put mail delivery in a new `@pimiento/backend-mail-application`, split into domain, application, and adapter.
- Dispatch the send on the in-process command bus with `SyncTransportDeclaration`.
- Make `SendMailCommand` the contract other applications send, and write down the cross-application rule in the architecture docs.
- Keep the address, subject, and body rules in the domain. The command handler enforces them before the output port.
- Reach SMTP through an output port that a nodemailer adapter implements.
- Catch every local message in MailDev.

**Non-Goals:**

- A driving service, a gRPC contract, or an HTTP route. The email verification change adds the first sender.
- A mail input port. There is no mailing service to drive it, and other applications send the command.
- Email verification, verification tokens, or templates. The caller renders the subject and the bodies.
- Several recipients, CC, BCC, reply-to, custom headers, attachments, or a caller-chosen sender.
- An outbox, a retry, a delivery status, bounce handling, or a send log.
- A size limit on the bodies. The SMTP server's own limit answers with a rejection.
- A connection pool, or a check of the SMTP server at startup.
- A committed test against MailDev.

## Decisions

### A new application package owns mail delivery

Create `packages/backend/apps/mail/application` as `@pimiento/backend-mail-application`. Mail lives in `src/mails`. Putting delivery in the auth application would tie a general capability to the first feature that needs it, and later notifications from other applications would import auth to send a message.

Scaffold the package from the auth application, without Prisma:

- `package.json` depends on `@inversifyjs/framework-cqrs`, `nodemailer`, and `reflect-metadata`. The package has no input port, so no source file injects a bus, and the container spec sends through the `CqrsProvider` command bus directly, so the package does not depend on `@pimiento/backend-common`. Dev dependencies otherwise follow the auth application without `@prisma/config`, `prisma`, and `dotenv`, which only `prisma.config.ts` uses there. Peer dependencies stay `inversify` and `@inversifyjs/config`. Description is the mail application. Repository directory is `packages/backend/apps/mail/application`.
- `nodemailer` is pinned to an exact version that `minimumReleaseAge` accepts. It ships its own declarations, so the package adds no `@types/nodemailer`.
- Copy `tsconfig.json`, `vitest.config.js`, `oxlint.config.ts`, `oxfmt.config.ts`, `.gitignore`, and `.npmignore`. `turbo.json` keeps the auth task list without the Prisma inputs and the `src/generated/**` output.
- `build` runs `tsc`. There is no `db:migrate` script, so the root `db:migrate` skips the package.
- Local imports use a `.js` extension.

### The environment fails fast and never echoes the URL

`.env.example`:

```dotenv
PIMIENTO_MAIL_FROM_ADDRESS=no-reply@pimiento.test
PIMIENTO_MAIL_FROM_NAME=Pimiento
PIMIENTO_MAIL_SMTP_URL=smtp://127.0.0.1:1025
```

`Environment` is `{ fromAddress, fromName, smtpUrl }`. `ProcessEnvironment` carries the three variables. `EnvironmentFromProcessEnvironmentBuilder`, `EnvironmentService`, `EnvironmentInvalidError`, and `EnvContainerModule` follow the auth env feature, with the same names. A service that imports the env exports of auth and mail into one file aliases them on import, for example `EnvironmentService as MailEnvironmentService`.

The builder constructs `MailService` and checks each value:

| Variable | Valid when | Failure message |
| --- | --- | --- |
| `PIMIENTO_MAIL_SMTP_URL` | it is set, `URL.canParse` is true, the protocol is `smtp:` or `smtps:`, the URL has no query and no fragment, and the hostname is one nodemailer can connect to: a bracketed IP literal, or a name that percent-decodes, has no control character, space, or URL delimiter once decoded, and that `domainToASCII` accepts | `PIMIENTO_MAIL_SMTP_URL is invalid: expected an smtp or smtps URL with a host and no query or fragment` |
| `PIMIENTO_MAIL_FROM_ADDRESS` | it is set, `isValidAddress`, and `isCarriableAddress` | `PIMIENTO_MAIL_FROM_ADDRESS is invalid: expected a single valid email address` |
| `PIMIENTO_MAIL_FROM_NAME` | it is set and `isValidSenderName` | `PIMIENTO_MAIL_FROM_NAME is invalid: expected 1 through 255 code points without control characters` |

Each `ProcessEnvironment` field is `string | undefined`, because a service copies only the variables that are set, so a missing variable gets its own message too. The messages are fixed text. The SMTP URL can carry a user and a password, so the builder never interpolates a value into a message and never passes the parse failure as the error cause.

nodemailer reads every query parameter of the URL as a transport option, and those options win over the ones the container module sets. `?jsonTransport=true`, `?streamTransport=true`, or `?sendmail=true` would replace SMTP with another transport, and `?socketTimeout=0` would lift a timeout. The builder refuses any query, so the URL carries only the scheme, the host, the port, and the credentials. nodemailer also refuses some hostnames that `URL` accepts, such as `exa%zzmple.com` or `exa%2Fmple.com`, and its error carries the whole URL, credentials included. The builder applies the same hostname rule first, so that error never happens.

The builder runs when something calls `EnvironmentService.get()`. The SMTP container module calls it when it builds the transporter, no later than the first send. To stop at startup instead, a service that loads the mail modules calls `get()` on the mail `EnvironmentService` before it listens, as the HTTP service already does with the auth one. A bad value then stops that service before it serves a request.

The services read process variables from a fixed list of names (`PROCESS_ENVIRONMENT_NAMES` in each container builder) on top of `.env`. A service that loads mail adds the three `PIMIENTO_MAIL_*` names to that list, to its `turbo.json` `start` environment, and to its `.env.example`.

### The domain is an interface plus pure checks

`Mail` is an interface: `id`, `to`, `subject`, `text`, and an optional `html`. No existing domain model changes.

`MailService` is a class in `src/mails/domain/services` with no Inversify or CQRS decorators.

```ts
export class MailService {
  public asciiDomainOf(address: string): string;
  public isCarriableAddress(address: string): boolean;
  public isValidAddress(address: string): boolean;
  public isValidBody(body: string): boolean;
  public isValidId(id: string): boolean;
  public isValidSenderName(name: string): boolean;
  public isValidSubject(subject: string): boolean;
}
```

#### A valid email address is an SMTP mailbox

"Valid email address" needs one definition, and an address this application hands to SMTP is the RFC 5321 `Mailbox`, with the RFC 6531 extensions for UTF-8. RFC 5322 `addr-spec` is wider: it admits comments, folding whitespace, and obsolete forms that can never appear in an SMTP envelope, so an address valid only by RFC 5322 cannot be sent as it is. The rule therefore follows RFC 5321 and RFC 6531, and only those.

`isValidAddress(address)` is true when every check below passes. It splits at the last `@` outside a quoted local part.

- **Shape.** The value has no unpaired surrogate (`/\p{Cs}/u`, the check auth uses), has no leading or trailing whitespace, and is `Local-part "@" ( Domain / address-literal )`.
- **Unquoted local part (`Dot-string`).** One or more atoms separated by single dots. An atom is one or more `atext` characters: ASCII letters and digits, ``!#$%&'*+-/=?^_`{|}~``, and, by RFC 6531, any code point from U+00A0 up. The C1 control characters U+0080 through U+009F are refused: nodemailer only replaces C0 controls, so a C1 control would reach the envelope and the header.
- **Quoted local part (`Quoted-string`).** `"` then any number of `qtextSMTP` (U+0020, U+0021, U+0023 through U+005B, U+005D through U+007E, and by RFC 6531 any code point from U+00A0 up, so no C1 control) or `quoted-pairSMTP` (`\` followed by U+0020 through U+007E), then `"`. CR, LF, and every other control character are outside both sets, so no local part can carry a line break.
- **Domain.** One or more labels separated by single dots, with no leading, trailing, or doubled dot. An ASCII label is `Let-dig [Ldh-str]`: letters, digits, and hyphens, starting and ending with a letter or digit. A label with a code point from U+0080 up is a U-label: `domainToASCII` from `node:url` must turn it into an `xn--` A-label, and `domainToUnicode` of that A-label must give back the submitted label in lowercase. Domain names ignore letter case, so `JÕGEVA` is accepted as `jõgeva`, but a label that only becomes valid through UTS 46 mapping (full-width letters, for example) is refused. In ASCII form each label is at most 63 octets and the domain at most 255. The ASCII form is built one label at a time: an ASCII label is lowercased and a U-label becomes its A-label. `domainToASCII` on the whole domain would read a domain whose last label is a number as an IPv4 address, turning `123` into `0.0.0.123` and refusing `example.123`.
- **Address literal.** `[` IPv4 `]`, where `isIPv4` from `node:net` is true, or `[IPv6:` IPv6 `]`, where `isIPv6` is true and the text has no `%` zone. RFC 5321 also defines a general literal with a registered tag, and `IPv6` is the only tag registered, so every other tag is refused.
- **Length.** In UTF-8, the local part is at most 64 octets and the whole address at most 254: the RFC 5321 path limit of 256 octets minus its angle brackets. RFC 6531 counts these limits in octets, so `Buffer.byteLength` measures them, not the string length.

A single-label domain such as `localhost` is valid by the grammar, and so are address literals. Both are accepted, and the SMTP server decides whether it routes them.

`isCarriableAddress(address)` is false for a valid address whose quoted local part contains `<` or `>`. nodemailer replaces those characters with spaces before it writes the envelope and the header, so it would deliver to another mailbox. It is also false for a domain that `domainToASCII` reads as an IPv4 address other than the domain itself, such as `123`, `0x10`, or `192.0.2`. nodemailer converts a domain with `domainToASCII` whenever that returns a value, so it would deliver `ana@123` to `ana@0.0.0.123`. RFC 3696 rules out an all-numeric top-level domain, so no routable address is lost. A numeric label inside the domain, `example.123`, and a dotted IPv4 address such as `192.0.2.1` go through unchanged. The adapter refuses such an address with `MailRejectedError` and sends nothing. Every other valid address goes through nodemailer unchanged: it keeps a valid quoted local part as it is, punycodes a U-label domain when the local part is ASCII, and asks for SMTPUTF8 when the address has a code point from U+0080 up and the server offers it.

The auth email rule (`/^[^\s@]+@[^\s@]+\.[^\s@]+$/`) disagrees with this one in both directions. It accepts `ana,bob@example.com`, which is not an address, and refuses `"ana maria"@example.com` and `ana@localhost`, which are. The verification change has to reconcile the two before auth sends a stored email to mail.

#### The other checks

- `isValidSubject` and `isValidSenderName` share one private header-text check: 1 through 255 code points, no unpaired surrogate (`/\p{Cs}/u`), and no match of `/\p{Cc}/u`. `\p{Cc}` covers carriage return, line feed, tab, the other C0 controls, DEL, and the C1 controls, so a subject cannot add a header line.
- `isValidBody` is true for a well-formed string of at least one code point. Bodies keep their line breaks.
- `isValidId` is true for a UUID in its hyphenated form, in either letter case, the same pattern the auth user identifier uses. The identifier goes into the `Message-ID` header, so this check is also what keeps a line break out of that header.
- `asciiDomainOf` returns the domain of a valid address in ASCII form, built one label at a time as the length check builds it: A-labels for a domain name, the literal unchanged for an address literal. Both are valid as the right side of a `Message-ID`.

Each limit is a named constant in `MailService`, and each pattern is a named `RegExp`, so the code states the rule without comments.

### One command per send, and it is the public contract

| Class | Identifier | Carries |
| --- | --- | --- |
| `SendMailCommand` | `mail.mail.send` | `id`, `to`, `subject`, `text`, and an optional `html` |

`SendMailCommand` imports `reflect-metadata` and is decorated with `@Command`. Its constructor takes one `Mail`, so a sender builds it from named fields. The sender chooses `id`, the way auth input ports generate the identifiers they put in their commands.

`SendMailCommandHandler` uses `@CommandHandler` with `transports: [new SyncTransportDeclaration()]`, is `@injectable()`, constructs `MailService`, and injects `MailTransportOutputPort`. `handle` checks the identifier, the recipient with `isValidAddress`, the subject, the text body, and the HTML body when it is defined. Any false result throws `MailInvalidError` and does not call the port. Otherwise it calls `send` with a `Mail` built from the command, without an `html` key when the command has none. A port rejection propagates.

The command is the only way in, so the handler is the only place the rules run, and every sender gets the same checks.

### Another application sends the command from its input port

A sender is an input port in another application package. It imports `SendMailCommand` from `@pimiento/backend-mail-application` and sends it on the process command bus, after the commands of its own use case. With `SyncTransportDeclaration` the send runs in the same call, so the input port awaits the handler, and `MailInvalidError`, `MailRejectedError`, and `MailServerUnavailableError` reach the input port's caller unchanged. The sending package lists the mail package in `dependencies`. The mail package depends on no other application, so the graph stays acyclic.

Every service that loads the sending application also loads `EnvContainerModule`, `MailSmtpContainerModule`, and `MailContainerModule` from the mail package, and reads the `PIMIENTO_MAIL_*` variables as the environment section describes. A service that forgets them fails at the first send with no handler for `mail.mail.send`, so its container spec sends the command against a stubbed transporter.

Alternatives considered:

- An output port in the sending application, with an adapter that sends `SendMailCommand`. The docs call an output port the way out of an application, and a port would let the sender's handlers send mail. It would also be a one-method interface whose only adapter forwards to the bus, which is the 1:1 wrapper the project avoids, and the bus already decouples the sender from the handler.
- A mail input port that the sender's adapter calls. It would add a second entry with its own identifier generation for no gain, and an adapter of one application calling another application's input port is still a cross-application call, only less visible.
- A mail gRPC service. It adds a network hop, a contract, and a deployment for a call that runs in the same process today. If mail moves to its own process later, a transport other than `SyncTransportDeclaration` can carry the same command, and senders do not change.

Only input ports send another application's commands. Handlers keep calling ports, so a use case's writes stay in one handler and a handler never waits on another application.

The rule goes into the docs:

- `docs/architecture/cqrs.md` gains a section on calling another application: who may send, what may be sent, the acyclic package graph, loading the receiver's modules and environment, and failures propagating.
- `docs/architecture/hexagonal.md` says an output port reaches infrastructure or another process, and that another application in the same process is reached through its commands and queries.
- `docs/architecture/index.md` adds that edge to the flow and links the section.
- `docs/architecture/grpc.md` and `docs/architecture/http.md` say a service loads the container modules of every application its loaded applications send to.
- `AGENTS.md` states the rule in Application shape, Services, and Rules.

### SMTP is an output port

```ts
export const mailTransportOutputPortIdentifier: ServiceIdentifier<MailTransportOutputPort> =
  Symbol.for('mail.MailTransportOutputPort');

export interface MailTransportOutputPort {
  send(mail: Mail): Promise<void>;
}
```

`MailTransportNodemailerAdapter` implements the port. It injects the nodemailer `Transporter` through `mailSmtpTransporterIdentifier` and `EnvironmentService`, and is the only type that imports nodemailer besides the SMTP container module. It uses the library types directly, with no project interface around the transporter.

`send` first checks `isCarriableAddress(mail.to)`. A false result throws `MailRejectedError` and calls nothing. Otherwise it calls `transporter.sendMail` once:

```ts
{
  from: { address: fromAddress, name: fromName },
  messageId: `<${mail.id}@${mailService.asciiDomainOf(fromAddress)}>`,
  subject: mail.subject,
  text: mail.text,
  html: mail.html,
  to: { address: mail.to, name: '' },
}
```

nodemailer declares `html` as `string | undefined`, so a mail without an HTML body passes `undefined` and nodemailer builds a text-only message. The recipient goes in as an address object, so nodemailer never parses it as a header value that could hold several addresses. nodemailer builds a `multipart/alternative` message when both bodies are present, encodes a non-ASCII subject as an RFC 2047 encoded word, and takes the envelope sender from `from`.

Failures map in the adapter:

| nodemailer rejection | Error |
| --- | --- |
| `code` is `EENVELOPE` or `EMESSAGE`, `command` is not `MAIL FROM`, and nodemailer sets `permanent` to true: a 5xx reply other than 503 | `MailRejectedError` |
| any other rejection, including `ECONNECTION`, `ETIMEDOUT`, `ESOCKET`, `EDNS`, `EAUTH`, a refused sender at `MAIL FROM`, a 4xx reply, and 503 | `MailServerUnavailableError` |

Each error keeps the nodemailer error as its cause. `EAUTH` and a 5xx answer to `MAIL FROM` name the configuration and not the mail, so they map to unavailable. The handler does not catch either error.

`MailInvalidError` is the invalid-mail failure, `MailRejectedError` is the mail-rejected failure, and `MailServerUnavailableError` is the mail-server-unavailable failure. They live under `src/mails/application/models`. `EnvironmentInvalidError` is the startup failure and lives in the env feature. All four are part of the package export.

### The transporter is built once per container

`MailSmtpContainerModule` binds `mailSmtpTransporterIdentifier` (`Symbol.for('mail.SmtpTransporter')`) in singleton scope to the result of `createTransport` with:

```ts
const CONNECTION_TIMEOUT_MILLISECONDS: number = 10000;
const GREETING_TIMEOUT_MILLISECONDS: number = 10000;
const SOCKET_TIMEOUT_MILLISECONDS: number = 10000;

createTransport({
  connectionTimeout: CONNECTION_TIMEOUT_MILLISECONDS,
  greetingTimeout: GREETING_TIMEOUT_MILLISECONDS,
  socketTimeout: SOCKET_TIMEOUT_MILLISECONDS,
  url: environmentService.get().smtpUrl,
});
```

`onDeactivation` calls `transporter.close()`.

The nodemailer defaults wait 2 minutes to connect and 10 minutes on an idle socket, so a stalled server would hold a request far longer than any caller waits. Ten seconds on each phase bounds every wait the spec names.

The transporter opens one SMTP connection per send and closes it after the message. A pool would save a handshake per message, at the cost of connections that go stale behind a load balancer and are hard to reason about across instances. Verification traffic does not need it.

An `smtps` URL connects with implicit TLS. An `smtp` URL upgrades with STARTTLS when the server offers it. MailDev offers no TLS, so local development uses `smtp`.

Nothing in the module or the adapter holds state between sends. The transporter holds only configuration, built once per container, which `docs/architecture/instances.md` allows in process memory.

### Composition

`MailContainerModule` binds:

- `SendMailCommandHandler` with `.toSelf().inSingletonScope()`
- `mailTransportOutputPortIdentifier` to `MailTransportNodemailerAdapter` in singleton scope

`MailService` is not bound. The handler, the builder, and the adapter construct it.

A container that sends mail loads `EnvContainerModule`, `MailSmtpContainerModule`, and `MailContainerModule`, and provides the buses through `CqrsProvider`, as the auth gRPC container does.

`index.ts` exports `Mail`, `SendMailCommand`, the four error classes, `Environment`, `EnvironmentService`, `EnvContainerModule`, `MailSmtpContainerModule`, and `MailContainerModule`. The handler, the adapter, the output port, the transporter identifier, and `MailService` stay inside the package.

### MailDev catches local mail

Add to `packages/backend/tools/compose.yaml`:

```yaml
  dev-mail:
    container_name: pimiento-dev-mail
    healthcheck:
      interval: 2s
      retries: 30
      start_period: 5s
      test:
        - CMD
        - wget
        - -q
        - -O
        - /dev/null
        - http://127.0.0.1:1080/api/healthz
      timeout: 5s
    image: maildev/maildev:3.0.0
    ports:
      - "127.0.0.1:1025:1025"
      - "127.0.0.1:1080:1080"
```

Port 1025 is SMTP and port 1080 is the web inbox and its REST API under `/api` (`GET /api/email`, `GET /api/healthz`). Both bind to loopback, like the other dev services. There is no volume: caught mail is disposable. The image tag is pinned. MailDev 3.0.0 moved the API under `/api`, so the healthcheck reads `/api/healthz`. The image ships `wget`.

The mail application's `.env.example` points at this service, so a copied `.env` sends locally without further setup.

## Risks / Trade-offs

- [A send succeeds and the mail never arrives] → Success means the server accepted the message, and the spec says so. Bounces and delivery status are a later change.
- [A failed send is lost] → The caller gets the failure and decides whether to try again. The verification change can offer a resend. An outbox would add a table and a worker this change does not need yet.
- [A caller retries after a timeout that came after the server had already accepted the first message, so the recipient gets it twice] → Each send has its own identifier and `Message-ID`, so a duplicate is visible. Exactly-once delivery is out of scope.
- [An `smtp` URL sends in plain text when the server offers no STARTTLS] → Production uses an `smtps` URL. Local development uses `smtp` because MailDev offers no TLS.
- [A valid address with `<` or `>` in a quoted local part cannot be sent] → nodemailer would rewrite it into another mailbox, so the adapter refuses it with a mail-rejected failure. Such addresses are valid but vanishingly rare; the spec states the refusal.
- [A server without SMTPUTF8 receives an address with a code point from U+0080 up] → nodemailer sends it without the SMTPUTF8 keyword, and the server either refuses it with a 5xx, which maps to mail-rejected, or accepts it. MailDev 3.0.0 offers SMTPUTF8 and accepted `añá@example.com` with it. It received `ana@jõgeva.ee` in punycode without SMTPUTF8.
- [Some servers refuse quoted local parts] → MailDev 3.0.0 answers `RCPT TO:<"ana maria"@example.com>` with `501 Bad recipient address syntax`. The address is valid, so the application hands it over, and the refusal reaches the caller as a mail-rejected failure. Quoted local parts cannot be checked end to end against MailDev.
- [Auth and mail disagree on what a valid email is] → Auth's rule both accepts invalid addresses and refuses valid ones, and it lowercases the whole address, local part included, which RFC 5321 treats as case-sensitive. The verification change reconciles them, so a stored email and a sendable email mean the same thing.
- [No committed test exercises a real SMTP server] → The adapter spec mocks the transporter and covers each error mapping. A task checks a real send against MailDev by hand and reads it back through the MailDev REST API.
- [A service loads a sending application without the mail modules] → The send fails at runtime with no handler, not at build time. Each such service's container spec sends `SendMailCommand` against a stubbed transporter, and the docs state the loading rule.
- [A sender's own write succeeds and the mail fails] → The sync send runs after the sender's commands and is not in their transaction. The sender sees the mail failure and owns the recovery; for email verification that is a resend. The verification change designs it.
- [Any input port in the process can send mail] → That is the point of a shared bus, and every send still passes the handler's checks. Who may trigger a mail stays the sending use case's decision.
- [The MailDev image tag may change its healthcheck tooling] → The compose task verifies `up --wait` against the pinned tag.

## Migration Plan

No database and no data. Deploy the package with the first service that loads its container modules, and set the three `PIMIENTO_MAIL_*` variables there. Rollback is dropping the package from that service. The MailDev service only runs locally.

## Open Questions

- Where the single email-address rule lives once auth adopts it: auth importing it from the mail package, which auth will depend on anyway, or a small shared library both depend on. The verification change decides. This change only needs the rule inside mail.
