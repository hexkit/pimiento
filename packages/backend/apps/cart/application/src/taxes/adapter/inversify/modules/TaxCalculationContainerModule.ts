import { credentials } from '@grpc/grpc-js';
import { type Logger } from '@inversifyjs/logger';
import { TaxCalculationServiceClient } from '@pimiento/backend-tax-grpc';
import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import {
  type TaxCalculationOutputPort,
  taxCalculationOutputPortIdentifier,
} from '../../../application/ports/TaxCalculationOutputPort.js';
import { TaxCalculationEnvironmentService } from '../../../application/services/TaxCalculationEnvironmentService.js';
import { TaxCalculationGrpcAdapter } from '../../grpc/adapters/TaxCalculationGrpcAdapter.js';

export class TaxCalculationContainerModule extends ContainerModule {
  constructor(logger: Logger) {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(TaxCalculationEnvironmentService)
        .toSelf()
        .inSingletonScope();

      options
        .bind(TaxCalculationServiceClient)
        .toResolvedValue(
          (
            taxCalculationEnvironmentService: TaxCalculationEnvironmentService,
          ): TaxCalculationServiceClient =>
            new TaxCalculationServiceClient(
              taxCalculationEnvironmentService.get().taxGrpcAddress,
              credentials.createInsecure(),
            ),
          [TaxCalculationEnvironmentService],
        )
        .inSingletonScope()
        .onDeactivation(
          (taxCalculationServiceClient: TaxCalculationServiceClient): void => {
            taxCalculationServiceClient.close();
          },
        );

      options
        .bind(taxCalculationOutputPortIdentifier)
        .toResolvedValue(
          (
            taxCalculationServiceClient: TaxCalculationServiceClient,
          ): TaxCalculationOutputPort =>
            new TaxCalculationGrpcAdapter(taxCalculationServiceClient, logger),
          [TaxCalculationServiceClient],
        )
        .inSingletonScope();
    });
  }
}
