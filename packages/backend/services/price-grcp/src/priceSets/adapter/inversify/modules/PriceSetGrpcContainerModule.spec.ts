import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import {
  PriceManagementInputPort,
  PriceSetManagementInputPort,
} from '@pimiento/backend-price-application';
import { Container } from 'inversify';

import { PriceGrpcService } from '../../grpc/services/PriceGrpcService.js';
import { PriceSetGrpcService } from '../../grpc/services/PriceSetGrpcService.js';
import { PriceSetGrpcContainerModule } from './PriceSetGrpcContainerModule.js';

describe(PriceSetGrpcContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(PriceManagementInputPort)
          .toConstantValue(Symbol() as unknown as PriceManagementInputPort);
        container
          .bind(PriceSetManagementInputPort)
          .toConstantValue(Symbol() as unknown as PriceSetManagementInputPort);
        container.load(new PriceSetGrpcContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind PriceGrpcService as a singleton', () => {
        const firstBinding: PriceGrpcService = container.get(PriceGrpcService);

        expect(firstBinding).toBeInstanceOf(PriceGrpcService);
        expect(container.get(PriceGrpcService)).toBe(firstBinding);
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
