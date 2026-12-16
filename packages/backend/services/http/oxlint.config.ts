import baseConfig from '@inversifyjs/foundation-oxlint-config';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [baseConfig],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        paths: [
          {
            importNames: ['UserServiceClient', 'UserServiceService'],
            message:
              'The HTTP API never creates an admin: call UserSelfServiceClient, never the user management service.',
            name: '@pimiento/backend-auth-user-grpc',
          },
        ],
        patterns: [
          {
            group: ['@pimiento/backend-*-application'],
            message:
              'The HTTP service is an API gateway: call the gRPC service of the application through the client its contract package exports.',
          },
        ],
      },
    ],
  },
});
