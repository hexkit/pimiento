import { type KnipConfig, type WorkspaceProjectConfig } from "knip";

const defaultWorkspaceProjectConfig: WorkspaceProjectConfig & {
  entry: string[];
  ignoreDependencies: string[];
  project: string[];
} = {
  entry: ["**/?(*.)+(spec|spec-d).[jt]s?(x)"],
  ignoreDependencies: [],
  project: ["**/*.{js,cjs,mjs,jsx,ts,cts,mts,tsx}!", "!**/__mocks__"],
};

export default {
  commitlint: {
    config: "config/commitlint/commitlint.config.js",
  },
  docusaurus: false,
  pnpm: {
    config: ["package.json"],
    entry: [".pnpmfile.{cjs,mjs}"],
  },
  workspaces: {
    ".": {
      entry: [],
      ignoreDependencies: [
        // OpenSpec CLI for agents. Renovate bumps it and regenerates .agents/skills.
        "@fission-ai/openspec",
      ],
      project: [],
    },
    "packages/backend/apps/auth/user-grpc": {
      ignoreDependencies: [
        // protoc plugin for generate:proto. Its binary is protoc-gen-ts_proto.
        "ts-proto",
      ],
    },
    "packages/backend/apps/cart/cart-grpc": {
      ignoreDependencies: [
        // protoc plugin for generate:proto. Its binary is protoc-gen-ts_proto.
        "ts-proto",
      ],
    },
    "packages/backend/apps/fulfillment/fulfillment-grpc": {
      ignoreDependencies: [
        // protoc plugin for generate:proto. Its binary is protoc-gen-ts_proto.
        "ts-proto",
      ],
    },
    "packages/backend/apps/price/currency-grpc": {
      ignoreDependencies: [
        // protoc plugin for generate:proto. Its binary is protoc-gen-ts_proto.
        "ts-proto",
      ],
    },
    "packages/backend/apps/product/product-grpc": {
      ignoreDependencies: [
        // protoc plugin for generate:proto. Its binary is protoc-gen-ts_proto.
        "ts-proto",
      ],
    },
    "packages/backend/apps/store/store-grpc": {
      ignoreDependencies: [
        // protoc plugin for generate:proto. Its binary is protoc-gen-ts_proto.
        "ts-proto",
      ],
    },
    "packages/backend/apps/tax/tax-grpc": {
      ignoreDependencies: [
        // protoc plugin for generate:proto. Its binary is protoc-gen-ts_proto.
        "ts-proto",
      ],
    },
    "packages/backend/libraries/grpc": {
      ignoreDependencies: [
        // Runtime of the ts-proto output in the gitignored src/generated, which knip does not read.
        "@bufbuild/protobuf",
        // protoc plugin for generate:proto. Its binary is protoc-gen-ts_proto.
        "ts-proto",
      ],
    },
    "packages/backend/tools/e2e": {
      entry: [
        ...defaultWorkspaceProjectConfig.entry,
        // Cucumber loads the compiled steps and hooks by the globs in cucumber.js.
        "src/**/{hooks,steps}/*.ts",
      ],
    },
  },
} satisfies KnipConfig;
