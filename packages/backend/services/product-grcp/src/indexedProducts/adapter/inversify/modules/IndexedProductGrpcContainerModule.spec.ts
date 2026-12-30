import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { type Logger } from '@inversifyjs/logger';
import { IndexedProductInputPort } from '@pimiento/backend-product-application';
import { Container } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';
import { IndexedProductGrpcService } from '../../grpc/services/IndexedProductGrpcService.js';
import { IndexedProductGrpcContainerModule } from './IndexedProductGrpcContainerModule.js';

describe(IndexedProductGrpcContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(loggerServiceIdentifier)
          .toConstantValue(Symbol() as unknown as Logger);
        container
          .bind(IndexedProductInputPort)
          .toConstantValue(Symbol() as unknown as IndexedProductInputPort);
        container.load(new IndexedProductGrpcContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind IndexedProductGrpcService as a singleton', () => {
        const firstBinding: IndexedProductGrpcService = container.get(
          IndexedProductGrpcService,
        );

        expect(firstBinding).toBeInstanceOf(IndexedProductGrpcService);
        expect(container.get(IndexedProductGrpcService)).toBe(firstBinding);
      });
    });
  });
});
