# gRPC

A gRPC service is a driving adapter. It calls an input port from the application package. It does not use the command bus, the query bus, or an event bus. It uses the application package for domain types, application models, and container modules. It also loads the container modules of every application that package sends commands or queries to, as [calling another application](./cqrs.md#calling-another-application) describes. It does not own domain models or persistence.

The protobuf file is the contract. Service zone messages, the service definition, and the client live in `@pimiento/backend-fulfillment-service-zone-grpc` (`packages/backend/apps/fulfillment/service-zone-grpc`). Currency messages, the service definition, and the client live in `@pimiento/backend-price-currency-grpc` (`packages/backend/apps/price/currency-grpc`). Store messages, the service definition, and the client live in `@pimiento/backend-store-store-grpc` (`packages/backend/apps/store/store-grpc`). `build` generates the TypeScript from the proto. Do not commit the generated code. The driving gRPC service imports that package to implement the server. Another service imports the same package to call the gRPC service.

The listen address comes from the environment.

## Trust boundary

gRPC services are internal. Only trusted backend processes on the private network call them. A gRPC service does not authenticate its caller, and it does not authorize a call: any process that reaches the port can run every RPC. Never expose a gRPC port to the public internet or to end users.

The calling process owns authentication and authorization. A public-facing process, such as an API gateway or a backend for a frontend, authenticates the end user, decides whether that user may run the operation, and then calls the gRPC service. For example, an RPC that sets a user's password sets it for whatever user id it receives, so the caller first checks that the end user may change that account.

A spec for a gRPC-exposed concept names the internal caller and says which checks that caller performs before each call.

`start` runs the service. `start:dev` also starts the dev dependencies declared for that service. Those dependencies live in `packages/backend/tools`. After they are up, startup runs the root `db:migrate` task.
