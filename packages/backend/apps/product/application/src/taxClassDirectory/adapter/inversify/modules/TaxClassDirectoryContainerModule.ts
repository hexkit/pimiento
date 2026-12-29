import { credentials } from '@grpc/grpc-js';
import { TaxClassServiceClient } from '@pimiento/backend-tax-grpc';
import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { taxClassDirectoryOutputPortIdentifier } from '../../../application/ports/TaxClassDirectoryOutputPort.js';
import { TaxClassDirectoryEnvironmentService } from '../../../application/services/TaxClassDirectoryEnvironmentService.js';
import { TaxClassReferenceResolver } from '../../../application/services/TaxClassReferenceResolver.js';
import { TaxClassDirectoryGrpcAdapter } from '../../grpc/adapters/TaxClassDirectoryGrpcAdapter.js';

export class TaxClassDirectoryContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(TaxClassDirectoryEnvironmentService)
        .toSelf()
        .inSingletonScope();

      options
        .bind(TaxClassServiceClient)
        .toResolvedValue(
          (
            taxClassDirectoryEnvironmentService: TaxClassDirectoryEnvironmentService,
          ): TaxClassServiceClient =>
            new TaxClassServiceClient(
              taxClassDirectoryEnvironmentService.get().taxGrpcAddress,
              credentials.createInsecure(),
            ),
          [TaxClassDirectoryEnvironmentService],
        )
        .inSingletonScope()
        .onDeactivation(
          (taxClassServiceClient: TaxClassServiceClient): void => {
            taxClassServiceClient.close();
          },
        );

      options
        .bind(taxClassDirectoryOutputPortIdentifier)
        .to(TaxClassDirectoryGrpcAdapter)
        .inSingletonScope();

      options.bind(TaxClassReferenceResolver).toSelf().inSingletonScope();
    });
  }
}
