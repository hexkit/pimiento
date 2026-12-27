import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { type Logger } from '@inversifyjs/logger';
import { Container } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';
import { TaxGrpcErrorFilter } from '../../grpc/filters/TaxGrpcErrorFilter.js';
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

      it('should bind TaxGrpcErrorFilter as a singleton', () => {
        const firstBinding: TaxGrpcErrorFilter =
          container.get(TaxGrpcErrorFilter);

        expect(firstBinding).toBeInstanceOf(TaxGrpcErrorFilter);
        expect(container.get(TaxGrpcErrorFilter)).toBe(firstBinding);
      });
    });
  });
});
