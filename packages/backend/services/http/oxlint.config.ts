import baseConfig from '@inversifyjs/foundation-oxlint-config';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [baseConfig],
  overrides: [
    {
      files: ['**/*.spec.ts', '**/fixtures/**'],
      rules: {
        'no-restricted-imports': 'off',
      },
    },
  ],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        paths: [
          {
            importNames: [
              'CreateUserWithOAuthIdentityCommand',
              'CreateUserWithPasswordCommand',
              'UserManagementContainerModule',
              'UserManagementInputPort',
              'UserRole',
            ],
            message:
              'The HTTP API never creates an admin: use UserSelfServiceInputPort.',
            name: '@pimiento/backend-auth-application',
          },
        ],
      },
    ],
  },
});
