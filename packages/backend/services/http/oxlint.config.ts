import baseConfig from '@inversifyjs/foundation-oxlint-config';
import { defineConfig } from 'oxlint';

const NO_USER_CREATION_MESSAGE: string =
  'The HTTP API never creates a user with roles it chooses, so it never creates an admin: sign up through UserSelfServiceClient, which always creates a member.';

const NO_CART_COMPLETION_MESSAGE: string =
  'The HTTP API completes no cart: completing one needs a checkout that has the agreement of the user to the amount.';

export default defineConfig({
  extends: [baseConfig],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            group: ['@pimiento/backend-*-application'],
            message:
              'The HTTP service is an API gateway: call the gRPC service of the application through the client its contract package exports.',
          },
        ],
      },
    ],
    'no-restricted-properties': [
      'error',
      {
        message: NO_CART_COMPLETION_MESSAGE,
        property: 'complete',
      },
      {
        message: NO_USER_CREATION_MESSAGE,
        property: 'createWithOAuthIdentity',
      },
      {
        message: NO_USER_CREATION_MESSAGE,
        property: 'createWithPassword',
      },
    ],
  },
});
