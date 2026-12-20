import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { configServiceIdentifier } from '@inversifyjs/config';
import { StoreServiceClient } from '@pimiento/backend-store-store-grpc';
import { Container } from 'inversify';

import {
  type StoreDirectoryOutputPort,
  storeDirectoryOutputPortIdentifier,
} from '../../../application/ports/StoreDirectoryOutputPort.js';
import { StoreDirectoryEnvironmentService } from '../../../application/services/StoreDirectoryEnvironmentService.js';
import { StoreDirectoryGrpcAdapter } from '../../grpc/adapters/StoreDirectoryGrpcAdapter.js';
import { StoreDirectoryContainerModule } from './StoreDirectoryContainerModule.js';

describe(StoreDirectoryContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container.bind(configServiceIdentifier).toConstantValue({
          get: () => ({
            PIMIENTO_FULFILLMENT_STORE_GRPC_ADDRESS: 'localhost:50054',
          }),
        });
        container.load(new StoreDirectoryContainerModule());
      });

      afterAll(async () => {
        await container.unbindAllAsync();
      });

      it('should bind StoreDirectoryEnvironmentService as a singleton', () => {
        const firstBinding: StoreDirectoryEnvironmentService = container.get(
          StoreDirectoryEnvironmentService,
        );

        expect(firstBinding).toBeInstanceOf(StoreDirectoryEnvironmentService);
        expect(container.get(StoreDirectoryEnvironmentService)).toBe(
          firstBinding,
        );
      });

      it('should bind a StoreServiceClient as a singleton', () => {
        const firstBinding: StoreServiceClient =
          container.get(StoreServiceClient);

        expect(firstBinding).toBeInstanceOf(StoreServiceClient);
        expect(container.get(StoreServiceClient)).toBe(firstBinding);
      });

      it('should bind storeDirectoryOutputPortIdentifier to the gRPC adapter as a singleton', () => {
        const firstBinding: StoreDirectoryOutputPort = container.get(
          storeDirectoryOutputPortIdentifier,
        );

        expect(firstBinding).toBeInstanceOf(StoreDirectoryGrpcAdapter);
        expect(container.get(storeDirectoryOutputPortIdentifier)).toBe(
          firstBinding,
        );
      });
    });
  });
});
