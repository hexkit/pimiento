import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { configServiceIdentifier } from '@inversifyjs/config';
import { TaxClassServiceClient } from '@pimiento/backend-tax-grpc';
import { Container } from 'inversify';

import {
  type TaxClassEntityRefPersistenceOutputPort,
  taxClassEntityRefPersistenceOutputPortIdentifier,
} from '../../../../taxClassEntityRefs/application/ports/TaxClassEntityRefPersistenceOutputPort.js';
import {
  type TaxClassDirectoryOutputPort,
  taxClassDirectoryOutputPortIdentifier,
} from '../../../application/ports/TaxClassDirectoryOutputPort.js';
import { TaxClassDirectoryEnvironmentService } from '../../../application/services/TaxClassDirectoryEnvironmentService.js';
import { TaxClassReferenceResolver } from '../../../application/services/TaxClassReferenceResolver.js';
import { TaxClassDirectoryGrpcAdapter } from '../../grpc/adapters/TaxClassDirectoryGrpcAdapter.js';
import { TaxClassDirectoryContainerModule } from './TaxClassDirectoryContainerModule.js';

describe(TaxClassDirectoryContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container.bind(configServiceIdentifier).toConstantValue({
          get: () => ({
            PIMIENTO_PRODUCT_TAX_GRPC_ADDRESS: 'localhost:50051',
          }),
        });
        container
          .bind(taxClassEntityRefPersistenceOutputPortIdentifier)
          .toConstantValue(
            Symbol() as unknown as TaxClassEntityRefPersistenceOutputPort,
          );
        container.load(new TaxClassDirectoryContainerModule());
      });

      afterAll(async () => {
        await container.unbindAllAsync();
      });

      it('should bind TaxClassDirectoryEnvironmentService as a singleton', () => {
        const firstBinding: TaxClassDirectoryEnvironmentService = container.get(
          TaxClassDirectoryEnvironmentService,
        );

        expect(firstBinding).toBeInstanceOf(
          TaxClassDirectoryEnvironmentService,
        );
        expect(container.get(TaxClassDirectoryEnvironmentService)).toBe(
          firstBinding,
        );
      });

      it('should bind TaxClassReferenceResolver as a singleton', () => {
        const firstBinding: TaxClassReferenceResolver = container.get(
          TaxClassReferenceResolver,
        );

        expect(firstBinding).toBeInstanceOf(TaxClassReferenceResolver);
        expect(container.get(TaxClassReferenceResolver)).toBe(firstBinding);
      });

      it('should bind a TaxClassServiceClient as a singleton', () => {
        const firstBinding: TaxClassServiceClient = container.get(
          TaxClassServiceClient,
        );

        expect(firstBinding).toBeInstanceOf(TaxClassServiceClient);
        expect(container.get(TaxClassServiceClient)).toBe(firstBinding);
      });

      it('should bind taxClassDirectoryOutputPortIdentifier to the gRPC adapter as a singleton', () => {
        const firstBinding: TaxClassDirectoryOutputPort = container.get(
          taxClassDirectoryOutputPortIdentifier,
        );

        expect(firstBinding).toBeInstanceOf(TaxClassDirectoryGrpcAdapter);
        expect(container.get(taxClassDirectoryOutputPortIdentifier)).toBe(
          firstBinding,
        );
      });
    });
  });
});
