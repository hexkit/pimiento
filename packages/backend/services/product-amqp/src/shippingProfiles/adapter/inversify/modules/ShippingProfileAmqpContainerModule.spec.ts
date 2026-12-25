import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { ShippingProfileEntityRefInputPort } from '@pimiento/backend-product-application';
import { Container, type Newable } from 'inversify';

import { ShippingProfilesCreatedAmqpHandler } from '../../amqp/handlers/ShippingProfilesCreatedAmqpHandler.js';
import { ShippingProfilesDeletedAmqpHandler } from '../../amqp/handlers/ShippingProfilesDeletedAmqpHandler.js';
import { ShippingProfileAmqpContainerModule } from './ShippingProfileAmqpContainerModule.js';

describe(ShippingProfileAmqpContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(ShippingProfileEntityRefInputPort)
          .toConstantValue(
            Symbol() as unknown as ShippingProfileEntityRefInputPort,
          );
        container.load(new ShippingProfileAmqpContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it.each<[string, Newable<object>]>([
        [
          'ShippingProfilesCreatedAmqpHandler',
          ShippingProfilesCreatedAmqpHandler,
        ],
        [
          'ShippingProfilesDeletedAmqpHandler',
          ShippingProfilesDeletedAmqpHandler,
        ],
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
