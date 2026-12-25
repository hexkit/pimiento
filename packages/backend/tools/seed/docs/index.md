# Seeder

`@pimiento/backend-seed` fills a running system with development data: admins, store managers, shoppers, and stores with their price regions, shipping profiles, fulfillment sets, shipping options, and catalogs. It is a backend tool, like the end-to-end suite next to it, and it ships no code to any service.

It writes only through the gRPC services, with the clients of their contract packages. It never reads a database and never loads an application package.

## Running it

1. Copy `.env.example` to `.env` in this package.
2. Set `PIMIENTO_SEED_USER_PASSWORD`. Every seeded user gets this password. It has no default, because the seeder creates admins.
3. Start the system from the repository root with `pnpm start:dev`.
4. Run the seeder from the repository root:

```bash
pnpm seed
```

Run it again whenever you want the data back as it was. Do not run two seeders at once: they would remove each other's data.

The seeder is for development systems. It needs MailDev, creates admins, and gives every user one password, so never point it at production.

## Scope

A run first removes what earlier runs seeded, then seeds again. It recognizes seeded data by two reserved marks:

| Entity | Mark |
| --- | --- |
| User | The email ends with `@seed.pimiento.test`. |
| Store | The name ends with ` [seed]`. |

Everything else it seeds belongs to a seeded store, so it is found through the store. The marks, not the current seed data, define the scope: a store that was dropped from the seed data is still removed by the next run. Anything you add to a seeded store, and any user or store you create with a mark, is removed too.

A store goes last, after its products, options, categories, tags, types, fulfillment sets, shipping profiles, and price regions. The seeder deletes those itself instead of leaving them to the listener services, so their price sets are gone when the run ends. It also means that a run that stops halfway leaves the store behind, and the next run finds what remains through it.

Before it removes anything, the seeder checks that every gRPC service and MailDev answer.

### Currencies

A currency belongs to no store and has no room for a mark, so the seeder cannot tell its own from yours. It creates `eur`, `gbp`, and `usd` when they are missing, and never changes or deletes one.

## Determinism

The seed data is constant: every run creates the same users, stores, handles, SKUs, and prices. The variants of a product are the combinations of its option values, in order. The services generate identifiers and timestamps, so those differ between runs. Look seeded data up by email, name, handle, or SKU, never by identifier.

## Verified emails

Password sign-in needs a verified email, and the auth service only sends the verification token by mail. The seeder reads it from MailDev and calls `VerifyEmail`, so every seeded user can sign in. It deletes the mail of its own users afterwards.

## Changing the data

- Users are in `src/users/data/seedUsers.ts`.
- Stores are in `src/stores/data`, one module per store, listed in `seedStores.ts`.

Entities refer to each other by name, handle, or value. `seedStores.spec.ts` and `seedUsers.spec.ts` check that every reference exists and that every user and store carries its mark.

## Environment

The environment is validated with a zod schema in `src/env` and parsed with `parseEnvironment` from `@pimiento/backend-env`.

| Variable | Meaning |
| --- | --- |
| `PIMIENTO_SEED_AUTH_GRPC_ADDRESS` | Address of the auth gRPC service, such as `127.0.0.1:50053`. |
| `PIMIENTO_SEED_FULFILLMENT_GRPC_ADDRESS` | Address of the fulfillment gRPC service. |
| `PIMIENTO_SEED_MAILDEV_URL` | Origin of the MailDev web API, such as `http://127.0.0.1:1080`. |
| `PIMIENTO_SEED_PRICE_GRPC_ADDRESS` | Address of the price gRPC service. |
| `PIMIENTO_SEED_PRODUCT_GRPC_ADDRESS` | Address of the product gRPC service. |
| `PIMIENTO_SEED_STORE_GRPC_ADDRESS` | Address of the store gRPC service. |
| `PIMIENTO_SEED_USER_PASSWORD` | Password of every seeded user, 8 to 128 characters. |
