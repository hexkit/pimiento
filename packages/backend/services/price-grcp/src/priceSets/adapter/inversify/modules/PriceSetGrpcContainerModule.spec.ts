import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { PriceSetManagementInputPort } from '@pimiento/backend-price-application';
import { Container } from 'inversify';

import { PriceSetGrpcService } from '../../grpc/services/PriceSetGrpcService.js';
import { PriceSetGrpcContainerModule } from './PriceSetGrpcContainerModule.js';

describe(PriceSetGrpcContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(PriceSetManagementInputPort)
          .toConstantValue(Symbol() as unknown as PriceSetManagementInputPort);
        container.load(new PriceSetGrpcContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind PriceSetGrpcService as a singleton', () => {
        const firstBinding: PriceSetGrpcService =
          container.get(PriceSetGrpcService);

        expect(firstBinding).toBeInstanceOf(PriceSetGrpcService);
        expect(container.get(PriceSetGrpcService)).toBe(firstBinding);
      });
    });
  });
});
