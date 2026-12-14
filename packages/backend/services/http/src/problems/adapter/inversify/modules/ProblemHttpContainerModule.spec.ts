import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import 'reflect-metadata';

import { type Logger } from '@inversifyjs/logger';
import { Container } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';
import { ProblemHttpErrorFilter } from '../../http/filters/ProblemHttpErrorFilter.js';
import { ProblemHttpContainerModule } from './ProblemHttpContainerModule.js';

describe(ProblemHttpContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        const loggerStub: Pick<Logger, 'error'> = {
          error: vitest.fn(),
        };

        container = new Container();

        container
          .bind(loggerServiceIdentifier)
          .toConstantValue(loggerStub as unknown as Logger);
        container.load(new ProblemHttpContainerModule());
      });

      afterAll(async () => {
        await container.unbindAllAsync();
      });

      it('should bind ProblemHttpErrorFilter as a singleton', () => {
        const firstBinding: ProblemHttpErrorFilter = container.get(
          ProblemHttpErrorFilter,
        );

        expect(firstBinding).toBeInstanceOf(ProblemHttpErrorFilter);
        expect(container.get(ProblemHttpErrorFilter)).toBe(firstBinding);
      });
    });
  });
});
