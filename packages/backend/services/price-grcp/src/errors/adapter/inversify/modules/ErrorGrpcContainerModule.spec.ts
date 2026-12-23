import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { type Logger } from '@inversifyjs/logger';
import { Container } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';
import { PriceGrpcErrorFilter } from '../../grpc/filters/PriceGrpcErrorFilter.js';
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

      it('should bind PriceGrpcErrorFilter as a singleton', () => {
        const firstBinding: PriceGrpcErrorFilter =
          container.get(PriceGrpcErrorFilter);

        expect(firstBinding).toBeInstanceOf(PriceGrpcErrorFilter);
        expect(container.get(PriceGrpcErrorFilter)).toBe(firstBinding);
      });
    });
  });
});
