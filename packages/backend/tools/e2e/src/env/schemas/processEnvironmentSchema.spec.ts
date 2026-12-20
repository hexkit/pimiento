import { beforeAll, describe, expect, it } from 'vitest';

import { type Environment } from '../models/Environment.js';
import { processEnvironmentSchema } from './processEnvironmentSchema.js';

describe('the process environment schema', () => {
  describe('.safeParse', () => {
    describe('having a valid process environment', () => {
      let processEnvironmentFixture: Record<string, string>;

      beforeAll(() => {
        processEnvironmentFixture = {
          PIMIENTO_E2E_AUTH_GRPC_ADDRESS: '127.0.0.1:50053',
          PIMIENTO_E2E_HTTP_API_URL: 'http://127.0.0.1:20021',
          PIMIENTO_E2E_HTTP_FORWARDING_SECRET:
            'e2e-forwarding-secret-with-32-characters',
          PIMIENTO_E2E_MAILDEV_URL: 'http://127.0.0.1:1080',
        };
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = processEnvironmentSchema.safeParse(
            processEnvironmentFixture,
          );
        });

        it('should return the environment', () => {
          const expected: Environment = {
            authGrpcAddress: '127.0.0.1:50053',
            forwardingSecret: 'e2e-forwarding-secret-with-32-characters',
            httpApiUrl: 'http://127.0.0.1:20021',
            maildevUrl: 'http://127.0.0.1:1080',
          };

          expect(result).toStrictEqual({ data: expected, success: true });
        });
      });
    });

    describe.each<[string, Record<string, string>]>([
      [
        'without a forwarding secret',
        {
          PIMIENTO_E2E_AUTH_GRPC_ADDRESS: '127.0.0.1:50053',
          PIMIENTO_E2E_HTTP_API_URL: 'http://127.0.0.1:20021',
          PIMIENTO_E2E_MAILDEV_URL: 'http://127.0.0.1:1080',
        },
      ],
      [
        'with a blank forwarding secret',
        {
          PIMIENTO_E2E_AUTH_GRPC_ADDRESS: '127.0.0.1:50053',
          PIMIENTO_E2E_HTTP_API_URL: 'http://127.0.0.1:20021',
          PIMIENTO_E2E_HTTP_FORWARDING_SECRET: ' ',
          PIMIENTO_E2E_MAILDEV_URL: 'http://127.0.0.1:1080',
        },
      ],
    ])(
      'having a process environment %s',
      (_: string, processEnvironmentFixture: Record<string, string>) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = processEnvironmentSchema.safeParse(
              processEnvironmentFixture,
            );
          });

          it('should return the environment without a forwarding secret', () => {
            const expected: Environment = {
              authGrpcAddress: '127.0.0.1:50053',
              forwardingSecret: undefined,
              httpApiUrl: 'http://127.0.0.1:20021',
              maildevUrl: 'http://127.0.0.1:1080',
            };

            expect(result).toStrictEqual({ data: expected, success: true });
          });
        });
      },
    );

    describe('having a process environment with a non http API URL', () => {
      let processEnvironmentFixture: Record<string, string>;

      beforeAll(() => {
        processEnvironmentFixture = {
          PIMIENTO_E2E_AUTH_GRPC_ADDRESS: '127.0.0.1:50053',
          PIMIENTO_E2E_HTTP_API_URL: 'ftp://127.0.0.1:20021',
          PIMIENTO_E2E_HTTP_FORWARDING_SECRET:
            'e2e-forwarding-secret-with-32-characters',
          PIMIENTO_E2E_MAILDEV_URL: 'http://127.0.0.1:1080',
        };
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = processEnvironmentSchema.safeParse(
            processEnvironmentFixture,
          );
        });

        it('should return a failure', () => {
          expect(result).toStrictEqual(
            expect.objectContaining({ success: false }),
          );
        });
      });
    });

    describe('having a process environment with a short forwarding secret', () => {
      let processEnvironmentFixture: Record<string, string>;

      beforeAll(() => {
        processEnvironmentFixture = {
          PIMIENTO_E2E_AUTH_GRPC_ADDRESS: '127.0.0.1:50053',
          PIMIENTO_E2E_HTTP_API_URL: 'http://127.0.0.1:20021',
          PIMIENTO_E2E_HTTP_FORWARDING_SECRET: 'too-short',
          PIMIENTO_E2E_MAILDEV_URL: 'http://127.0.0.1:1080',
        };
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = processEnvironmentSchema.safeParse(
            processEnvironmentFixture,
          );
        });

        it('should return a failure', () => {
          expect(result).toStrictEqual(
            expect.objectContaining({ success: false }),
          );
        });
      });
    });

    describe('having a process environment with a forwarding secret with a comma', () => {
      let processEnvironmentFixture: Record<string, string>;

      beforeAll(() => {
        processEnvironmentFixture = {
          PIMIENTO_E2E_AUTH_GRPC_ADDRESS: '127.0.0.1:50053',
          PIMIENTO_E2E_HTTP_API_URL: 'http://127.0.0.1:20021',
          PIMIENTO_E2E_HTTP_FORWARDING_SECRET:
            'e2e-forwarding-secret,with-32-characters',
          PIMIENTO_E2E_MAILDEV_URL: 'http://127.0.0.1:1080',
        };
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = processEnvironmentSchema.safeParse(
            processEnvironmentFixture,
          );
        });

        it('should return a failure', () => {
          expect(result).toStrictEqual(
            expect.objectContaining({ success: false }),
          );
        });
      });
    });

    describe('having a process environment without an auth gRPC address', () => {
      let processEnvironmentFixture: Record<string, string>;

      beforeAll(() => {
        processEnvironmentFixture = {
          PIMIENTO_E2E_HTTP_API_URL: 'http://127.0.0.1:20021',
          PIMIENTO_E2E_MAILDEV_URL: 'http://127.0.0.1:1080',
        };
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = processEnvironmentSchema.safeParse(
            processEnvironmentFixture,
          );
        });

        it('should return a failure', () => {
          expect(result).toStrictEqual(
            expect.objectContaining({ success: false }),
          );
        });
      });
    });

    describe('having a process environment without a MailDev URL', () => {
      let processEnvironmentFixture: Record<string, string>;

      beforeAll(() => {
        processEnvironmentFixture = {
          PIMIENTO_E2E_AUTH_GRPC_ADDRESS: '127.0.0.1:50053',
          PIMIENTO_E2E_HTTP_API_URL: 'http://127.0.0.1:20021',
          PIMIENTO_E2E_HTTP_FORWARDING_SECRET:
            'e2e-forwarding-secret-with-32-characters',
        };
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = processEnvironmentSchema.safeParse(
            processEnvironmentFixture,
          );
        });

        it('should return a failure', () => {
          expect(result).toStrictEqual(
            expect.objectContaining({ success: false }),
          );
        });
      });
    });
  });
});
