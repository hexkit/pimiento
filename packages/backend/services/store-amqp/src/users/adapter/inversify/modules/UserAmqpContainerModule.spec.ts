import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { UserEntityRefInputPort } from '@pimiento/backend-store-application';
import { Container, type Newable } from 'inversify';

import { UsersCreatedAmqpHandler } from '../../amqp/handlers/UsersCreatedAmqpHandler.js';
import { UsersDeletedAmqpHandler } from '../../amqp/handlers/UsersDeletedAmqpHandler.js';
import { UserAmqpContainerModule } from './UserAmqpContainerModule.js';

describe(UserAmqpContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(UserEntityRefInputPort)
          .toConstantValue(Symbol() as unknown as UserEntityRefInputPort);
        container.load(new UserAmqpContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it.each<[string, Newable<object>]>([
        ['UsersCreatedAmqpHandler', UsersCreatedAmqpHandler],
        ['UsersDeletedAmqpHandler', UsersDeletedAmqpHandler],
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
