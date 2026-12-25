import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { type EventBus } from '@inversifyjs/framework-cqrs';
import { eventBusIdentifier } from '@pimiento/backend-common';
import { Container } from 'inversify';

import {
  type ShippingProfileEventOutputPort,
  shippingProfileEventOutputPortIdentifier,
} from '../../../application/ports/ShippingProfileEventOutputPort.js';
import {
  type ShippingProfilePersistenceOutputPort,
  shippingProfilePersistenceOutputPortIdentifier,
} from '../../../application/ports/ShippingProfilePersistenceOutputPort.js';
import { ShippingProfileEventCqrsAdapter } from '../../cqrs/adapters/ShippingProfileEventCqrsAdapter.js';
import { ShippingProfilePersistencePrismaAdapter } from '../../prisma/adapters/ShippingProfilePersistencePrismaAdapter.js';
import { ShippingProfileRemovalContainerModule } from './ShippingProfileRemovalContainerModule.js';

const prismaClientServiceIdentifier: symbol = Symbol.for(
  '@inversifyjs/prisma/PrismaClient',
);

describe(ShippingProfileRemovalContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        const eventBus: EventBus = {
          send: (): void => undefined,
        };

        container = new Container();

        container.bind(eventBusIdentifier).toConstantValue(eventBus);
        container.bind(prismaClientServiceIdentifier).toConstantValue({});
        container.load(new ShippingProfileRemovalContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind shippingProfileEventOutputPortIdentifier to the CQRS adapter as a singleton', () => {
        const firstBinding: ShippingProfileEventOutputPort = container.get(
          shippingProfileEventOutputPortIdentifier,
        );

        expect(firstBinding).toBeInstanceOf(ShippingProfileEventCqrsAdapter);
        expect(container.get(shippingProfileEventOutputPortIdentifier)).toBe(
          firstBinding,
        );
      });

      it('should bind shippingProfilePersistenceOutputPortIdentifier to the Prisma adapter as a singleton', () => {
        const firstBinding: ShippingProfilePersistenceOutputPort =
          container.get(shippingProfilePersistenceOutputPortIdentifier);

        expect(firstBinding).toBeInstanceOf(
          ShippingProfilePersistencePrismaAdapter,
        );
        expect(
          container.get(shippingProfilePersistenceOutputPortIdentifier),
        ).toBe(firstBinding);
      });
    });
  });
});
