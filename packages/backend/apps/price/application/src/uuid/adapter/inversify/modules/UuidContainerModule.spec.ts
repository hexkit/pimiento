import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { Container } from 'inversify';

import { UuidV4Generator } from '../../../application/services/UuidV4Generator.js';
import { UuidContainerModule } from './UuidContainerModule.js';

describe(UuidContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container.load(new UuidContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind UuidV4Generator as a singleton', () => {
        const firstBinding: UuidV4Generator = container.get(UuidV4Generator);
        const secondBinding: UuidV4Generator = container.get(UuidV4Generator);

        expect(firstBinding).toBeInstanceOf(UuidV4Generator);
        expect(secondBinding).toBe(firstBinding);
      });
    });
  });
});
