import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { type Client } from '@grpc/grpc-js';

import { EnvironmentFixtures } from '../../env/fixtures/EnvironmentFixtures.js';
import { closeGrpcClients } from '../actions/closeGrpcClients.js';
import { type GrpcClients } from '../models/GrpcClients.js';
import { buildGrpcClients } from './buildGrpcClients.js';

function readTarget(client: Client): string {
  return client.getChannel().getTarget();
}

describe(buildGrpcClients, () => {
  describe('having an environment', () => {
    describe('when called', () => {
      let result: GrpcClients;

      beforeAll(() => {
        result = buildGrpcClients(EnvironmentFixtures.any);
      });

      afterAll(() => {
        closeGrpcClients(result);
      });

      it.each<[keyof GrpcClients, string]>([
        ['currency', '127.0.0.1:50052'],
        ['fulfillmentSet', '127.0.0.1:50051'],
        ['priceRegion', '127.0.0.1:50052'],
        ['product', '127.0.0.1:50055'],
        ['productCategory', '127.0.0.1:50055'],
        ['productOption', '127.0.0.1:50055'],
        ['productTag', '127.0.0.1:50055'],
        ['productType', '127.0.0.1:50055'],
        ['productVariant', '127.0.0.1:50055'],
        ['serviceZone', '127.0.0.1:50051'],
        ['shippingOption', '127.0.0.1:50051'],
        ['shippingProfile', '127.0.0.1:50051'],
        ['stockLocation', '127.0.0.1:50051'],
        ['store', '127.0.0.1:50054'],
        ['storeManager', '127.0.0.1:50054'],
        ['tax', '127.0.0.1:50056'],
        ['taxClass', '127.0.0.1:50056'],
        ['taxRequirement', '127.0.0.1:50056'],
        ['taxRule', '127.0.0.1:50056'],
        ['taxZone', '127.0.0.1:50056'],
        ['user', '127.0.0.1:50053'],
      ])(
        'should point the %s client at its service',
        (name: keyof GrpcClients, address: string) => {
          expect(readTarget(result[name])).toContain(address);
        },
      );
    });
  });
});
