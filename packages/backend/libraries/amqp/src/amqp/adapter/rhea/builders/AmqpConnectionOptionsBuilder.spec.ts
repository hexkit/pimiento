import { beforeAll, describe, expect, it } from 'vitest';

import { EnvironmentFixtures } from '../../../../env/application/fixtures/EnvironmentFixtures.js';
import { type AmqpUrl } from '../../../../env/application/models/AmqpUrl.js';
import { AmqpConnectionOptionsBuilder } from './AmqpConnectionOptionsBuilder.js';

describe(AmqpConnectionOptionsBuilder, () => {
  let amqpConnectionOptionsBuilder: AmqpConnectionOptionsBuilder;

  beforeAll(() => {
    amqpConnectionOptionsBuilder = new AmqpConnectionOptionsBuilder();
  });

  describe('.build', () => {
    describe('having an amqp URL', () => {
      let amqpUrlFixture: AmqpUrl;

      beforeAll(() => {
        amqpUrlFixture = EnvironmentFixtures.any.url;
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = amqpConnectionOptionsBuilder.build(amqpUrlFixture);
        });

        it('should return connection options without TLS', () => {
          expect(result).toStrictEqual({
            host: amqpUrlFixture.host,
            port: amqpUrlFixture.port,
            sasl: {
              mechanism: 'plain',
              password: amqpUrlFixture.password,
              username: amqpUrlFixture.username,
            },
            virtualHost: 'vhost:pimiento',
          });
        });
      });
    });

    describe('having an amqps URL', () => {
      let amqpUrlFixture: AmqpUrl;

      beforeAll(() => {
        amqpUrlFixture = EnvironmentFixtures.withTls.url;
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = amqpConnectionOptionsBuilder.build(amqpUrlFixture);
        });

        it('should return connection options with TLS', () => {
          expect(result).toStrictEqual({
            host: amqpUrlFixture.host,
            port: amqpUrlFixture.port,
            sasl: {
              mechanism: 'plain',
              password: amqpUrlFixture.password,
              username: amqpUrlFixture.username,
            },
            tls: {},
            virtualHost: 'vhost:pimiento',
          });
        });
      });
    });
  });
});
