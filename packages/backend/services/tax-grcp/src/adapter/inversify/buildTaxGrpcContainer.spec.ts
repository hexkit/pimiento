import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import {
  type CommandBus,
  type EventBus,
  type QueryBus,
} from '@inversifyjs/framework-cqrs';
import { type Logger } from '@inversifyjs/logger';
import {
  commandBusIdentifier,
  eventBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { type Container } from 'inversify';

import { TaxGrpcEnvironmentService } from '../../env/application/services/TaxGrpcEnvironmentService.js';
import { TaxGrpcErrorFilter } from '../../errors/adapter/grpc/filters/TaxGrpcErrorFilter.js';
import { loggerServiceIdentifier } from '../../logger/application/ports/loggerServiceIdentifier.js';
import { TaxCalculationGrpcService } from '../../taxCalculations/adapter/grpc/services/TaxCalculationGrpcService.js';
import { TaxClassGrpcService } from '../../taxClasses/adapter/grpc/services/TaxClassGrpcService.js';
import { TaxGrpcService } from '../../taxes/adapter/grpc/services/TaxGrpcService.js';
import { TaxRequirementGrpcService } from '../../taxRequirements/adapter/grpc/services/TaxRequirementGrpcService.js';
import { TaxRuleGrpcService } from '../../taxRules/adapter/grpc/services/TaxRuleGrpcService.js';
import { TaxZoneGrpcService } from '../../taxZones/adapter/grpc/services/TaxZoneGrpcService.js';
import { buildTaxGrpcContainer } from './buildTaxGrpcContainer.js';

describe(buildTaxGrpcContainer, () => {
  describe('when called', () => {
    let container: Container;
    let loggerFixture: Logger;

    beforeAll(async () => {
      loggerFixture = Symbol() as unknown as Logger;

      container = await buildTaxGrpcContainer(loggerFixture);
    });

    afterAll(() => {
      container.unbindAll();
    });

    it('should bind TaxGrpcEnvironmentService as a singleton', () => {
      const firstBinding: TaxGrpcEnvironmentService = container.get(
        TaxGrpcEnvironmentService,
      );

      expect(firstBinding).toBeInstanceOf(TaxGrpcEnvironmentService);
      expect(container.get(TaxGrpcEnvironmentService)).toBe(firstBinding);
    });

    it('should bind the logger', () => {
      expect(container.get(loggerServiceIdentifier)).toBe(loggerFixture);
    });

    it('should bind TaxGrpcErrorFilter as a singleton', () => {
      const firstBinding: TaxGrpcErrorFilter =
        container.get(TaxGrpcErrorFilter);

      expect(firstBinding).toBeInstanceOf(TaxGrpcErrorFilter);
      expect(container.get(TaxGrpcErrorFilter)).toBe(firstBinding);
    });

    it('should bind TaxCalculationGrpcService as a singleton', () => {
      const firstBinding: TaxCalculationGrpcService = container.get(
        TaxCalculationGrpcService,
      );

      expect(firstBinding).toBeInstanceOf(TaxCalculationGrpcService);
      expect(container.get(TaxCalculationGrpcService)).toBe(firstBinding);
    });

    it('should bind TaxClassGrpcService as a singleton', () => {
      const firstBinding: TaxClassGrpcService =
        container.get(TaxClassGrpcService);

      expect(firstBinding).toBeInstanceOf(TaxClassGrpcService);
      expect(container.get(TaxClassGrpcService)).toBe(firstBinding);
    });

    it('should bind TaxGrpcService as a singleton', () => {
      const firstBinding: TaxGrpcService = container.get(TaxGrpcService);

      expect(firstBinding).toBeInstanceOf(TaxGrpcService);
      expect(container.get(TaxGrpcService)).toBe(firstBinding);
    });

    it('should bind TaxRequirementGrpcService as a singleton', () => {
      const firstBinding: TaxRequirementGrpcService = container.get(
        TaxRequirementGrpcService,
      );

      expect(firstBinding).toBeInstanceOf(TaxRequirementGrpcService);
      expect(container.get(TaxRequirementGrpcService)).toBe(firstBinding);
    });

    it('should bind TaxRuleGrpcService as a singleton', () => {
      const firstBinding: TaxRuleGrpcService =
        container.get(TaxRuleGrpcService);

      expect(firstBinding).toBeInstanceOf(TaxRuleGrpcService);
      expect(container.get(TaxRuleGrpcService)).toBe(firstBinding);
    });

    it('should bind TaxZoneGrpcService as a singleton', () => {
      const firstBinding: TaxZoneGrpcService =
        container.get(TaxZoneGrpcService);

      expect(firstBinding).toBeInstanceOf(TaxZoneGrpcService);
      expect(container.get(TaxZoneGrpcService)).toBe(firstBinding);
    });

    it('should bind the process command bus as a singleton', () => {
      const firstBinding: CommandBus = container.get(commandBusIdentifier);
      const secondBinding: CommandBus = container.get(commandBusIdentifier);

      expect(secondBinding).toBe(firstBinding);
    });

    it('should bind the process event bus as a singleton', () => {
      const firstBinding: EventBus = container.get(eventBusIdentifier);
      const secondBinding: EventBus = container.get(eventBusIdentifier);

      expect(secondBinding).toBe(firstBinding);
    });

    it('should bind the process query bus as a singleton', () => {
      const firstBinding: QueryBus = container.get(queryBusIdentifier);
      const secondBinding: QueryBus = container.get(queryBusIdentifier);

      expect(secondBinding).toBe(firstBinding);
    });
  });
});
