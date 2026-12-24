import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { configServiceIdentifier } from '@inversifyjs/config';
import { PriceSetServiceClient } from '@pimiento/backend-price-currency-grpc';
import { Container } from 'inversify';

import {
  type PriceSetOutputPort,
  priceSetOutputPortIdentifier,
} from '../../../application/ports/PriceSetOutputPort.js';
import { PriceSetEnvironmentService } from '../../../application/services/PriceSetEnvironmentService.js';
import { PriceSetGrpcAdapter } from '../../grpc/adapters/PriceSetGrpcAdapter.js';
import { PriceSetContainerModule } from './PriceSetContainerModule.js';

describe(PriceSetContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container.bind(configServiceIdentifier).toConstantValue({
          get: () => ({
            PIMIENTO_FULFILLMENT_PRICE_GRPC_ADDRESS: 'localhost:50052',
          }),
        });
        container.load(new PriceSetContainerModule());
      });

      afterAll(async () => {
        await container.unbindAllAsync();
      });

      it('should bind PriceSetEnvironmentService as a singleton', () => {
        const firstBinding: PriceSetEnvironmentService = container.get(
          PriceSetEnvironmentService,
        );

        expect(firstBinding).toBeInstanceOf(PriceSetEnvironmentService);
        expect(container.get(PriceSetEnvironmentService)).toBe(firstBinding);
      });

      it('should bind a PriceSetServiceClient as a singleton', () => {
        const firstBinding: PriceSetServiceClient = container.get(
          PriceSetServiceClient,
        );

        expect(firstBinding).toBeInstanceOf(PriceSetServiceClient);
        expect(container.get(PriceSetServiceClient)).toBe(firstBinding);
      });

      it('should bind priceSetOutputPortIdentifier to the gRPC adapter as a singleton', () => {
        const firstBinding: PriceSetOutputPort = container.get(
          priceSetOutputPortIdentifier,
        );

        expect(firstBinding).toBeInstanceOf(PriceSetGrpcAdapter);
        expect(container.get(priceSetOutputPortIdentifier)).toBe(firstBinding);
      });
    });
  });
});
