import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { CreateManyShippingOptionCommandHandler } from '../../../application/handlers/CreateManyShippingOptionCommandHandler.js';
import { DeleteManyShippingOptionCommandHandler } from '../../../application/handlers/DeleteManyShippingOptionCommandHandler.js';
import { ShippingOptionFindQueryHandler } from '../../../application/handlers/ShippingOptionFindQueryHandler.js';
import { UpdateShippingOptionCommandHandler } from '../../../application/handlers/UpdateShippingOptionCommandHandler.js';
import { ShippingOptionManagementInputPort } from '../../../application/ports/ShippingOptionManagementInputPort.js';
import { ShippingOptionScopeService } from '../../../application/services/ShippingOptionScopeService.js';

export class ShippingOptionContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(CreateManyShippingOptionCommandHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(DeleteManyShippingOptionCommandHandler)
        .toSelf()
        .inSingletonScope();

      options.bind(ShippingOptionFindQueryHandler).toSelf().inSingletonScope();

      options
        .bind(UpdateShippingOptionCommandHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(ShippingOptionManagementInputPort)
        .toSelf()
        .inSingletonScope();

      options.bind(ShippingOptionScopeService).toSelf().inSingletonScope();
    });
  }
}
