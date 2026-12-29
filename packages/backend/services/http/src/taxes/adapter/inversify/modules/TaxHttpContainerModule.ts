import { type ChannelCredentials, credentials } from '@grpc/grpc-js';
import {
  TaxClassServiceClient,
  TaxRequirementServiceClient,
  TaxRuleServiceClient,
  TaxServiceClient,
  TaxZoneServiceClient,
} from '@pimiento/backend-tax-grpc';
import {
  ContainerModule,
  type ContainerModuleLoadOptions,
  type Newable,
} from 'inversify';

import { HttpEnvironmentService } from '../../../../env/application/services/HttpEnvironmentService.js';
import { TaxClassHttpController } from '../../http/controllers/TaxClassHttpController.js';
import { TaxHttpController } from '../../http/controllers/TaxHttpController.js';
import { TaxRequirementHttpController } from '../../http/controllers/TaxRequirementHttpController.js';
import { TaxRuleHttpController } from '../../http/controllers/TaxRuleHttpController.js';
import { TaxZoneHttpController } from '../../http/controllers/TaxZoneHttpController.js';

function bindTaxServiceClient<TClient extends object>(
  options: ContainerModuleLoadOptions,
  serviceClient: Newable<
    TClient,
    [address: string, credentials: ChannelCredentials]
  >,
): void {
  options
    .bind(serviceClient)
    .toResolvedValue(
      (httpEnvironmentService: HttpEnvironmentService): TClient =>
        new serviceClient(
          httpEnvironmentService.get().taxGrpcAddress,
          credentials.createInsecure(),
        ),
      [HttpEnvironmentService],
    )
    .inSingletonScope();
}

export class TaxHttpContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      bindTaxServiceClient(options, TaxClassServiceClient);
      bindTaxServiceClient(options, TaxRequirementServiceClient);
      bindTaxServiceClient(options, TaxRuleServiceClient);
      bindTaxServiceClient(options, TaxServiceClient);
      bindTaxServiceClient(options, TaxZoneServiceClient);

      options.bind(TaxClassHttpController).toSelf().inSingletonScope();
      options.bind(TaxRequirementHttpController).toSelf().inSingletonScope();
      options.bind(TaxRuleHttpController).toSelf().inSingletonScope();
      options.bind(TaxHttpController).toSelf().inSingletonScope();
      options.bind(TaxZoneHttpController).toSelf().inSingletonScope();
    });
  }
}
