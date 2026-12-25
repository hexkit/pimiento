import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import {
  type CommandBus,
  type EventBus,
  type QueryBus,
} from '@inversifyjs/framework-cqrs';
import { type Logger } from '@inversifyjs/logger';
import {
  commandBusIdentifier,
  eventBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { type Container, type Newable } from 'inversify';

import { ProductGrpcEnvironmentService } from '../../env/application/services/ProductGrpcEnvironmentService.js';
import { ProductGrpcErrorFilter } from '../../errors/adapter/grpc/filters/ProductGrpcErrorFilter.js';
import { loggerServiceIdentifier } from '../../logger/application/ports/loggerServiceIdentifier.js';
import { ProductCategoryGrpcService } from '../../productCategories/adapter/grpc/services/ProductCategoryGrpcService.js';
import { ProductOptionGrpcService } from '../../productOptions/adapter/grpc/services/ProductOptionGrpcService.js';
import { ProductGrpcService } from '../../products/adapter/grpc/services/ProductGrpcService.js';
import { ProductTagGrpcService } from '../../productTags/adapter/grpc/services/ProductTagGrpcService.js';
import { ProductTypeGrpcService } from '../../productTypes/adapter/grpc/services/ProductTypeGrpcService.js';
import { ProductVariantGrpcService } from '../../productVariants/adapter/grpc/services/ProductVariantGrpcService.js';
import { buildProductGrpcContainer } from './buildProductGrpcContainer.js';

describe(buildProductGrpcContainer, () => {
  describe('when called', () => {
    let container: Container;
    let loggerFixture: Logger;

    beforeAll(async () => {
      loggerFixture = Symbol() as unknown as Logger;

      container = await buildProductGrpcContainer(loggerFixture);
    });

    afterAll(() => {
      container.unbindAll();
    });

    it('should bind ProductGrpcEnvironmentService as a singleton', () => {
      const firstBinding: ProductGrpcEnvironmentService = container.get(
        ProductGrpcEnvironmentService,
      );

      expect(firstBinding).toBeInstanceOf(ProductGrpcEnvironmentService);
      expect(container.get(ProductGrpcEnvironmentService)).toBe(firstBinding);
    });

    it('should bind the logger', () => {
      expect(container.get(loggerServiceIdentifier)).toBe(loggerFixture);
    });

    it.each<[string, Newable<object>]>([
      ['ProductCategoryGrpcService', ProductCategoryGrpcService],
      ['ProductOptionGrpcService', ProductOptionGrpcService],
      ['ProductGrpcErrorFilter', ProductGrpcErrorFilter],
      ['ProductGrpcService', ProductGrpcService],
      ['ProductTagGrpcService', ProductTagGrpcService],
      ['ProductTypeGrpcService', ProductTypeGrpcService],
      ['ProductVariantGrpcService', ProductVariantGrpcService],
    ])(
      'should bind %s as a singleton',
      (_: string, serviceType: Newable<object>) => {
        const firstBinding: object = container.get(serviceType);

        expect(firstBinding).toBeInstanceOf(serviceType);
        expect(container.get(serviceType)).toBe(firstBinding);
      },
    );

    it('should bind the process command bus as a singleton', () => {
      const firstBinding: CommandBus = container.get(commandBusIdentifier);
      const secondBinding: CommandBus = container.get(commandBusIdentifier);

      expect(secondBinding).toBe(firstBinding);
    });

    it('should bind the process event bus as a singleton', () => {
      const firstBinding: EventBus = container.get(eventBusIdentifier);
      const secondBinding: EventBus = container.get(eventBusIdentifier);

      expect(secondBinding).toBe(firstBinding);
    });

    it('should bind the process query bus as a singleton', () => {
      const firstBinding: QueryBus = container.get(queryBusIdentifier);
      const secondBinding: QueryBus = container.get(queryBusIdentifier);

      expect(secondBinding).toBe(firstBinding);
    });
  });
});
