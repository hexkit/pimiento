import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { type Logger } from '@inversifyjs/logger';
import {
  PublishedProductInputPort,
  PublishedProductVariantInputPort,
} from '@pimiento/backend-product-application';
import { Container, type Newable } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';
import { PublishedProductGrpcService } from '../../grpc/services/PublishedProductGrpcService.js';
import { PublishedProductVariantGrpcService } from '../../grpc/services/PublishedProductVariantGrpcService.js';
import { PublishedProductGrpcContainerModule } from './PublishedProductGrpcContainerModule.js';

describe(PublishedProductGrpcContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(loggerServiceIdentifier)
          .toConstantValue(Symbol() as unknown as Logger);
        container
          .bind(PublishedProductInputPort)
          .toConstantValue(Symbol() as unknown as PublishedProductInputPort);
        container
          .bind(PublishedProductVariantInputPort)
          .toConstantValue(
            Symbol() as unknown as PublishedProductVariantInputPort,
          );
        container.load(new PublishedProductGrpcContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it.each<[string, Newable<object>]>([
        ['PublishedProductGrpcService', PublishedProductGrpcService],
        [
          'PublishedProductVariantGrpcService',
          PublishedProductVariantGrpcService,
        ],
      ])(
        'should bind %s as a singleton',
        (_: string, serviceType: Newable<object>) => {
          const firstBinding: object = container.get(serviceType);

          expect(firstBinding).toBeInstanceOf(serviceType);
          expect(container.get(serviceType)).toBe(firstBinding);
        },
      );
    });
  });
});
