# gRPC

A gRPC service is a driving adapter. It calls an input port from the application package. It does not use the command bus, the query bus, or an event bus. It uses the application package for domain types, application models, and container modules. It does not own domain models or persistence.

The protobuf file is the contract. `build` generates the TypeScript. Do not commit the generated code.

The listen address comes from the environment.

`start` runs the service. `start:dev` also starts the dev dependencies declared for that service. Those dependencies live in `packages/backend/tools`. After they are up, startup runs the root `db:migrate` task.
