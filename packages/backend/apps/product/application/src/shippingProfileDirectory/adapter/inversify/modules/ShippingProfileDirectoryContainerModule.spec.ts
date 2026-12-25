import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { configServiceIdentifier } from '@inversifyjs/config';
import { ShippingProfileServiceClient } from '@pimiento/backend-fulfillment-grpc';
import { Container } from 'inversify';

import {
  type ShippingProfileEntityRefPersistenceOutputPort,
  shippingProfileEntityRefPersistenceOutputPortIdentifier,
} from '../../../../shippingProfileEntityRefs/application/ports/ShippingProfileEntityRefPersistenceOutputPort.js';
import {
  type ShippingProfileDirectoryOutputPort,
  shippingProfileDirectoryOutputPortIdentifier,
} from '../../../application/ports/ShippingProfileDirectoryOutputPort.js';
import { ShippingProfileDirectoryEnvironmentService } from '../../../application/services/ShippingProfileDirectoryEnvironmentService.js';
import { ShippingProfileReferenceResolver } from '../../../application/services/ShippingProfileReferenceResolver.js';
import { ShippingProfileDirectoryGrpcAdapter } from '../../grpc/adapters/ShippingProfileDirectoryGrpcAdapter.js';
import { ShippingProfileDirectoryContainerModule } from './ShippingProfileDirectoryContainerModule.js';

describe(ShippingProfileDirectoryContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container.bind(configServiceIdentifier).toConstantValue({
          get: () => ({
            PIMIENTO_PRODUCT_FULFILLMENT_GRPC_ADDRESS: 'localhost:50051',
          }),
        });
        container
          .bind(shippingProfileEntityRefPersistenceOutputPortIdentifier)
          .toConstantValue(
            Symbol() as unknown as ShippingProfileEntityRefPersistenceOutputPort,
          );
        container.load(new ShippingProfileDirectoryContainerModule());
      });

      afterAll(async () => {
        await container.unbindAllAsync();
      });

      it('should bind ShippingProfileDirectoryEnvironmentService as a singleton', () => {
        const firstBinding: ShippingProfileDirectoryEnvironmentService =
          container.get(ShippingProfileDirectoryEnvironmentService);

        expect(firstBinding).toBeInstanceOf(
          ShippingProfileDirectoryEnvironmentService,
        );
        expect(container.get(ShippingProfileDirectoryEnvironmentService)).toBe(
          firstBinding,
        );
      });

      it('should bind ShippingProfileReferenceResolver as a singleton', () => {
        const firstBinding: ShippingProfileReferenceResolver = container.get(
          ShippingProfileReferenceResolver,
        );

        expect(firstBinding).toBeInstanceOf(ShippingProfileReferenceResolver);
        expect(container.get(ShippingProfileReferenceResolver)).toBe(
          firstBinding,
        );
      });

      it('should bind a ShippingProfileServiceClient as a singleton', () => {
        const firstBinding: ShippingProfileServiceClient = container.get(
          ShippingProfileServiceClient,
        );

        expect(firstBinding).toBeInstanceOf(ShippingProfileServiceClient);
        expect(container.get(ShippingProfileServiceClient)).toBe(firstBinding);
      });

      it('should bind shippingProfileDirectoryOutputPortIdentifier to the gRPC adapter as a singleton', () => {
        const firstBinding: ShippingProfileDirectoryOutputPort = container.get(
          shippingProfileDirectoryOutputPortIdentifier,
        );

        expect(firstBinding).toBeInstanceOf(
          ShippingProfileDirectoryGrpcAdapter,
        );
        expect(
          container.get(shippingProfileDirectoryOutputPortIdentifier),
        ).toBe(firstBinding);
      });
    });
  });
});
