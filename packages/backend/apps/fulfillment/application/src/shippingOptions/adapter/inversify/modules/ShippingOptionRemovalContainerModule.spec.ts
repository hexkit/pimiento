import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { Container } from 'inversify';

import { priceSetOutputPortIdentifier } from '../../../../priceSets/application/ports/PriceSetOutputPort.js';
import { ShippingOptionRemovalService } from '../../../application/services/ShippingOptionRemovalService.js';
import { ShippingOptionRemovalContainerModule } from './ShippingOptionRemovalContainerModule.js';

const prismaClientServiceIdentifier: symbol = Symbol.for(
  '@inversifyjs/prisma/PrismaClient',
);

describe(ShippingOptionRemovalContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind<unknown>(priceSetOutputPortIdentifier)
          .toConstantValue({});
        container.bind(prismaClientServiceIdentifier).toConstantValue({});
        container.load(new ShippingOptionRemovalContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind ShippingOptionRemovalService as a singleton', () => {
        const firstBinding: ShippingOptionRemovalService = container.get(
          ShippingOptionRemovalService,
        );

        expect(firstBinding).toBeInstanceOf(ShippingOptionRemovalService);
        expect(container.get(ShippingOptionRemovalService)).toBe(firstBinding);
      });
    });
  });
});
