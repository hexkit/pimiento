import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { AccessTokenInputPort } from '@pimiento/backend-auth-application';
import { StoreManagementInputPort } from '@pimiento/backend-store-application';
import { Container } from 'inversify';

import { StoreHttpController } from '../../http/controllers/StoreHttpController.js';
import { StoreHttpContainerModule } from './StoreHttpContainerModule.js';

describe(StoreHttpContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(AccessTokenInputPort)
          .toConstantValue(Symbol() as unknown as AccessTokenInputPort);
        container
          .bind(StoreManagementInputPort)
          .toConstantValue(Symbol() as unknown as StoreManagementInputPort);
        container.load(new StoreHttpContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind StoreHttpController as a singleton', () => {
        const firstBinding: StoreHttpController =
          container.get(StoreHttpController);

        expect(firstBinding).toBeInstanceOf(StoreHttpController);
        expect(container.get(StoreHttpController)).toBe(firstBinding);
      });
    });
  });
});
