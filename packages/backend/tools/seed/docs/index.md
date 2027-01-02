# Seeder

`@pimiento/backend-seed` fills a running system with development data: admins, store managers, shoppers, and stores with their price regions, shipping profiles, stock locations, fulfillment sets, shipping options, catalogs, and the taxes of Spain. It is a backend tool, like the end-to-end suite next to it, and it ships no code to any service.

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

A store goes last, after its products, options, categories, tags, types, fulfillment sets, shipping profiles, stock locations, price regions, taxes, tax classes, tax requirements, and tax zones. The seeder deletes those itself instead of leaving them to the listener services, so their price sets are gone when the run ends. It also means that a run that stops halfway leaves the store behind, and the next run finds what remains through it.

Before it removes anything, the seeder checks that every gRPC service and MailDev answer.

### Currencies

A currency belongs to no store and has no room for a mark, so the seeder cannot tell its own from yours. It creates `eur`, `gbp`, and `usd` when they are missing, and never changes or deletes one.

## Taxes of Spain

Every seeded store gets the same tax setup, `SPAIN_TAX_SETUP` in `src/taxes/data/spainTaxSetup.ts`. It has the taxes on goods in force on 27 December 2026:

| Tax | Applies to | Who pays it |
| --- | --- | --- |
| `IVA` | What leaves from the mainland or the Balearic Islands: 21%, 10%, and 4%, and no tax on exports and on sales to businesses of other EU countries | The buyer, to the store |
| `IVA on sales from abroad` | What arrives there from another country or from the Canary Islands, Ceuta, or Melilla, when the store charges it | The buyer, to the store |
| `Import IVA` | The same arrivals, when the store does not charge it: above €150, to a business, or alcohol and tobacco | The importer, at customs |
| `Recargo de equivalencia` | Sales to a retailer in that scheme: 5.2%, 1.4%, 0.5%, and 1.75% for tobacco | The buyer, to the store |
| `IGIC` | What leaves from the Canary Islands | The buyer, to the store |
| `Import IGIC` | What arrives there, also from the mainland | The importer, at customs |
| `Recargo minorista of the import IGIC` | Imports of a Canary retailer: a tenth of the IGIC | The importer, at customs |
| `Import IPSI of Ceuta`, `Import IPSI of Melilla` | What arrives in each city | The importer, at customs |

What the importer pays has the effect `TAX_EFFECT_REPORT`: a calculation answers it, and it changes no amount of the order.

The setup assumes a store that:

- sells less than €10,000 a year to consumers of other EU countries when it sells from Spain, so it charges them the Spanish IVA,
- charges the Spanish IVA to consumers in Spain when it sells from another EU country,
- is registered for the import one-stop shop when it sells from outside the EU, so it charges the IVA up to €150.

The limits of €150 are in euros. An order in another currency that depends on one fails with `TAX_CURRENCY_MISMATCH`.

It leaves out excise duties, the AIEM of the Canary Islands, the car registration tax, the complementary taxes on tobacco of Ceuta and Melilla, services other than digital ones, digital supplies to the Canary Islands, Ceuta, and Melilla, and the few places of other EU countries outside the EU VAT area. It is development data, not tax advice.

Some seeded categories have a tax class, and their products get it from them: `Clothing` and `Backpacks` of Harbor and Pine, and `Notebooks` of Paper Lantern. Circuit Alley has none, so its products get the general rate. A tax calculation still gets the tax class of each item from its caller.

The prices of every seeded price region include taxes, except the ones of `United States`, where Circuit Alley adds them. It sends from Reno, and no tax of Spain applies to that, so its carts have no taxes.

The rates come from these texts:

- IVA and _recargo de equivalencia_: [Ley 37/1992](https://www.boe.es/buscar/act.php?id=BOE-A-1992-28740), articles 90, 91, and 161.
- IGIC: [Decreto Legislativo 1/2025](https://noticias.juridicas.com/base_datos/CCAA/975331-decreto-legislativo-hacienda-y-relaciones-con-la-union-europea-1-2025-13.html), articles 32 to 39 and 70.
- IPSI of Ceuta: [annex 1 of its ordinance](https://oac.tributosceuta.org/textos/1/Ceuta/Anexo_1_Ordenanza_IPSI.pdf), which has no date.
- IPSI of Melilla: annex 1 of [its ordinance](https://bomemelilla.es/bome/BOME-BX-2022-4/articulo/6), of January 2022.

## Determinism

The seed data is constant: every run creates the same users, stores, handles, SKUs, and prices. The variants of a product are the combinations of its option values, in order. The services generate identifiers and timestamps, so those differ between runs. Look seeded data up by email, name, handle, or SKU, never by identifier.

## Verified emails

Password sign-in needs a verified email, and the auth service only sends the verification token by mail. The seeder reads it from MailDev and calls `VerifyEmail`, so every seeded user can sign in. It deletes the mail of its own users afterwards.

## Changing the data

- Users are in `src/users/data/seedUsers.ts`.
- Stores are in `src/stores/data`, one module per store, listed in `seedStores.ts`.
- Taxes are in `src/taxes/data`. The tax rules of a tax are in order: the first one that matches a line decides.

Entities refer to each other by name, handle, or value. `seedStores.spec.ts`, `seedUsers.spec.ts`, and `spainTaxSetup.spec.ts` check that every reference exists and that every user and store carries its mark.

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
| `PIMIENTO_SEED_TAX_GRPC_ADDRESS` | Address of the tax gRPC service. |
| `PIMIENTO_SEED_USER_PASSWORD` | Password of every seeded user, 8 to 128 characters. |
