import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { StoreEntityRefInputPort } from '@pimiento/backend-fulfillment-application';
import { Container, type Newable } from 'inversify';

import { StoresCreatedAmqpHandler } from '../../amqp/handlers/StoresCreatedAmqpHandler.js';
import { StoresDeletedAmqpHandler } from '../../amqp/handlers/StoresDeletedAmqpHandler.js';
import { StoreAmqpContainerModule } from './StoreAmqpContainerModule.js';

describe(StoreAmqpContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(StoreEntityRefInputPort)
          .toConstantValue(Symbol() as unknown as StoreEntityRefInputPort);
        container.load(new StoreAmqpContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it.each<[string, Newable<object>]>([
        ['StoresCreatedAmqpHandler', StoresCreatedAmqpHandler],
        ['StoresDeletedAmqpHandler', StoresDeletedAmqpHandler],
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
