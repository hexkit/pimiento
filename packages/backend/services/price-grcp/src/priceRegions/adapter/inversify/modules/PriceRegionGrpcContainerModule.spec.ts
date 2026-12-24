import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import {
  PriceRegionCountryManagementInputPort,
  PriceRegionManagementInputPort,
} from '@pimiento/backend-price-application';
import { Container } from 'inversify';

import { PriceRegionCountryGrpcService } from '../../grpc/services/PriceRegionCountryGrpcService.js';
import { PriceRegionGrpcService } from '../../grpc/services/PriceRegionGrpcService.js';
import { PriceRegionGrpcContainerModule } from './PriceRegionGrpcContainerModule.js';

describe(PriceRegionGrpcContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(PriceRegionCountryManagementInputPort)
          .toConstantValue(
            Symbol() as unknown as PriceRegionCountryManagementInputPort,
          );
        container
          .bind(PriceRegionManagementInputPort)
          .toConstantValue(
            Symbol() as unknown as PriceRegionManagementInputPort,
          );
        container.load(new PriceRegionGrpcContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind PriceRegionCountryGrpcService as a singleton', () => {
        const firstBinding: PriceRegionCountryGrpcService = container.get(
          PriceRegionCountryGrpcService,
        );

        expect(firstBinding).toBeInstanceOf(PriceRegionCountryGrpcService);
        expect(container.get(PriceRegionCountryGrpcService)).toBe(firstBinding);
      });

      it('should bind PriceRegionGrpcService as a singleton', () => {
        const firstBinding: PriceRegionGrpcService = container.get(
          PriceRegionGrpcService,
        );

        expect(firstBinding).toBeInstanceOf(PriceRegionGrpcService);
        expect(container.get(PriceRegionGrpcService)).toBe(firstBinding);
      });
    });
  });
});
