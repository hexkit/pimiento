import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { type Logger } from '@inversifyjs/logger';
import { Container } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';
import { CartGrpcErrorFilter } from '../../grpc/filters/CartGrpcErrorFilter.js';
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

      it('should bind CartGrpcErrorFilter as a singleton', () => {
        const firstBinding: CartGrpcErrorFilter =
          container.get(CartGrpcErrorFilter);

        expect(firstBinding).toBeInstanceOf(CartGrpcErrorFilter);
        expect(container.get(CartGrpcErrorFilter)).toBe(firstBinding);
      });
    });
  });
});
