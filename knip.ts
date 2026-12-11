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
    "packages/backend/services/fulfillment-grcp": {
      ignoreDependencies: [
        // Imported by ts-proto output in gitignored src/generated.
        "@bufbuild/protobuf",
        // protoc plugin for generate:proto. Its binary is protoc-gen-ts_proto.
        "ts-proto",
      ],
    },
    "packages/backend/services/price-grcp": {
      ignoreDependencies: [
        // Imported by ts-proto output in gitignored src/generated.
        "@bufbuild/protobuf",
        // protoc plugin for generate:proto. Its binary is protoc-gen-ts_proto.
        "ts-proto",
      ],
    },
  }
} satisfies KnipConfig;
