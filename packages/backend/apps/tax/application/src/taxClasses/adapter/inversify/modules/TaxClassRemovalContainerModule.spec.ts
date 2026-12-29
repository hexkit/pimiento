import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { type EventBus } from '@inversifyjs/framework-cqrs';
import { eventBusIdentifier } from '@pimiento/backend-common';
import { Container } from 'inversify';

import {
  type TaxClassEventOutputPort,
  taxClassEventOutputPortIdentifier,
} from '../../../application/ports/TaxClassEventOutputPort.js';
import {
  type TaxClassPersistenceOutputPort,
  taxClassPersistenceOutputPortIdentifier,
} from '../../../application/ports/TaxClassPersistenceOutputPort.js';
import { TaxClassEventCqrsAdapter } from '../../cqrs/adapters/TaxClassEventCqrsAdapter.js';
import { TaxClassPersistencePrismaAdapter } from '../../prisma/adapters/TaxClassPersistencePrismaAdapter.js';
import { TaxClassRemovalContainerModule } from './TaxClassRemovalContainerModule.js';

const prismaClientServiceIdentifier: symbol = Symbol.for(
  '@inversifyjs/prisma/PrismaClient',
);

describe(TaxClassRemovalContainerModule, () => {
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
        container.load(new TaxClassRemovalContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind taxClassEventOutputPortIdentifier to the CQRS adapter as a singleton', () => {
        const firstBinding: TaxClassEventOutputPort = container.get(
          taxClassEventOutputPortIdentifier,
        );

        expect(firstBinding).toBeInstanceOf(TaxClassEventCqrsAdapter);
        expect(container.get(taxClassEventOutputPortIdentifier)).toBe(
          firstBinding,
        );
      });

      it('should bind taxClassPersistenceOutputPortIdentifier to the Prisma adapter as a singleton', () => {
        const firstBinding: TaxClassPersistenceOutputPort = container.get(
          taxClassPersistenceOutputPortIdentifier,
        );

        expect(firstBinding).toBeInstanceOf(TaxClassPersistencePrismaAdapter);
        expect(container.get(taxClassPersistenceOutputPortIdentifier)).toBe(
          firstBinding,
        );
      });
    });
  });
});
