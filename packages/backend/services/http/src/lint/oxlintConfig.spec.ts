import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const PACKAGE_DIRECTORY: string = path.resolve(import.meta.dirname, '../..');
const OXLINT_PATH: string = path.join(
  PACKAGE_DIRECTORY,
  'node_modules',
  '.bin',
  'oxlint',
);
const OXLINT_CONFIG_PATH: string = path.join(
  PACKAGE_DIRECTORY,
  'oxlint.config.ts',
);
const NO_RESTRICTED_PROPERTIES_RULE: string =
  'eslint(no-restricted-properties)';

interface OxlintDiagnostic {
  code: string;
}

interface OxlintReport {
  diagnostics: OxlintDiagnostic[];
}

function buildUserServiceClientCall(method: string): string {
  return `declare const userServiceClient: Record<string, () => void>;

userServiceClient.${method}();
`;
}

async function lintUserServiceClientCall(
  directory: string,
  method: string,
): Promise<string[]> {
  const filePath: string = path.join(directory, `${method}.ts`);

  await writeFile(filePath, buildUserServiceClientCall(method));

  const result: SpawnSyncReturns<string> = spawnSync(
    OXLINT_PATH,
    ['--config', OXLINT_CONFIG_PATH, '--format', 'json', filePath],
    { encoding: 'utf8' },
  );
  const report: OxlintReport = JSON.parse(result.stdout) as OxlintReport;

  return report.diagnostics.map(
    (diagnostic: OxlintDiagnostic): string => diagnostic.code,
  );
}

describe('oxlint config', () => {
  let directory: string;

  beforeAll(async () => {
    directory = await mkdtemp(path.join(tmpdir(), 'pimiento-http-lint-'));
  });

  afterAll(async () => {
    await rm(directory, { force: true, recursive: true });
  });

  describe.each<[string]>([
    ['createWithOAuthIdentity'],
    ['createWithPassword'],
  ])('having a call to UserServiceClient.%s', (method: string) => {
    describe('when linted', () => {
      let result: string[];

      beforeAll(async () => {
        result = await lintUserServiceClientCall(directory, method);
      });

      it('should report no-restricted-properties', () => {
        expect(result).toStrictEqual([NO_RESTRICTED_PROPERTIES_RULE]);
      });
    });
  });

  describe.each<[string]>([['deleteMany'], ['search']])(
    'having a call to UserServiceClient.%s',
    (method: string) => {
      describe('when linted', () => {
        let result: string[];

        beforeAll(async () => {
          result = await lintUserServiceClientCall(directory, method);
        });

        it('should report nothing', () => {
          expect(result).toStrictEqual([]);
        });
      });
    },
  );
});
