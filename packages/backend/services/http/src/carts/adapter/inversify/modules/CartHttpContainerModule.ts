import { credentials } from '@grpc/grpc-js';
import {
  CartServiceClient,
  CartShippingOptionServiceClient,
} from '@pimiento/backend-cart-grpc';
import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { HttpEnvironmentService } from '../../../../env/application/services/HttpEnvironmentService.js';
import { cartGrpcClientOptions } from '../../grpc/data/cartGrpcClientOptions.js';
import { CartHttpController } from '../../http/controllers/CartHttpController.js';
import { CartItemHttpController } from '../../http/controllers/CartItemHttpController.js';
import { CartShippingMethodHttpController } from '../../http/controllers/CartShippingMethodHttpController.js';
import { CartShippingOptionHttpController } from '../../http/controllers/CartShippingOptionHttpController.js';

export class CartHttpContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions): void => {
      options
        .bind(CartServiceClient)
        .toResolvedValue(
          (httpEnvironmentService: HttpEnvironmentService): CartServiceClient =>
            new CartServiceClient(
              httpEnvironmentService.get().cartGrpcAddress,
              credentials.createInsecure(),
              cartGrpcClientOptions,
            ),
          [HttpEnvironmentService],
        )
        .inSingletonScope();

      options
        .bind(CartShippingOptionServiceClient)
        .toResolvedValue(
          (
            httpEnvironmentService: HttpEnvironmentService,
          ): CartShippingOptionServiceClient =>
            new CartShippingOptionServiceClient(
              httpEnvironmentService.get().cartGrpcAddress,
              credentials.createInsecure(),
              cartGrpcClientOptions,
            ),
          [HttpEnvironmentService],
        )
        .inSingletonScope();

      options.bind(CartHttpController).toSelf().inSingletonScope();
      options.bind(CartItemHttpController).toSelf().inSingletonScope();
      options
        .bind(CartShippingMethodHttpController)
        .toSelf()
        .inSingletonScope();
      options
        .bind(CartShippingOptionHttpController)
        .toSelf()
        .inSingletonScope();
    });
  }
}
