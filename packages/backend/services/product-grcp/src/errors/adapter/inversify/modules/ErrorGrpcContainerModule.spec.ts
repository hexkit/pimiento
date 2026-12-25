import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { type Logger } from '@inversifyjs/logger';
import { Container } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';
import { ProductGrpcErrorFilter } from '../../grpc/filters/ProductGrpcErrorFilter.js';
import { ErrorGrpcContainerModule } from './ErrorGrpcContainerModule.js';

describe(ErrorGrpcContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(loggerServiceIdentifier)
          .toConstantValue(Symbol() as unknown as Logger);
        container.load(new ErrorGrpcContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind ProductGrpcErrorFilter as a singleton', () => {
        const firstBinding: ProductGrpcErrorFilter = container.get(
          ProductGrpcErrorFilter,
        );

        expect(firstBinding).toBeInstanceOf(ProductGrpcErrorFilter);
        expect(container.get(ProductGrpcErrorFilter)).toBe(firstBinding);
      });
    });
  });
});
