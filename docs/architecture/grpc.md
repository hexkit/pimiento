# gRPC

A gRPC service is a driving adapter. It uses the application package for types, commands, queries, input ports, and container modules. It does not own domain models or persistence.

The protobuf file is the contract. `build` generates the TypeScript. Do not commit the generated code.

The listen address comes from the environment.

`start` runs the service. `start:dev` also starts the dev dependencies declared for that service. Those dependencies live in `packages/backend/tools`.
