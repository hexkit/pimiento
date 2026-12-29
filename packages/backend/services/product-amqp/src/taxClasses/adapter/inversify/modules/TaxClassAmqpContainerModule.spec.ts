import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { TaxClassEntityRefInputPort } from '@pimiento/backend-product-application';
import { Container, type Newable } from 'inversify';

import { TaxClassesCreatedAmqpHandler } from '../../amqp/handlers/TaxClassesCreatedAmqpHandler.js';
import { TaxClassesDeletedAmqpHandler } from '../../amqp/handlers/TaxClassesDeletedAmqpHandler.js';
import { TaxClassAmqpContainerModule } from './TaxClassAmqpContainerModule.js';

describe(TaxClassAmqpContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(TaxClassEntityRefInputPort)
          .toConstantValue(Symbol() as unknown as TaxClassEntityRefInputPort);
        container.load(new TaxClassAmqpContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it.each<[string, Newable<object>]>([
        ['TaxClassesCreatedAmqpHandler', TaxClassesCreatedAmqpHandler],
        ['TaxClassesDeletedAmqpHandler', TaxClassesDeletedAmqpHandler],
      ])(
        'should bind %s as a singleton',
        (_: string, serviceIdentifier: Newable<object>) => {
          const firstBinding: object = container.get(serviceIdentifier);

          expect(firstBinding).toBeInstanceOf(serviceIdentifier);
          expect(container.get(serviceIdentifier)).toBe(firstBinding);
        },
      );
    });
  });
});
