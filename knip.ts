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
      ignoreDependencies: defaultWorkspaceProjectConfig.ignoreDependencies,
      project: [],
    },
  }
} satisfies KnipConfig;
