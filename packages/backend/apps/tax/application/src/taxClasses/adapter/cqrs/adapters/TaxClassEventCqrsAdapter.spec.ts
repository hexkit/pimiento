import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type EventBus } from '@inversifyjs/framework-cqrs';

import { TaxClassFixtures } from '../../../application/fixtures/TaxClassFixtures.js';
import { TaxClassesCreatedEvent } from '../../../application/models/TaxClassesCreatedEvent.js';
import { TaxClassesDeletedEvent } from '../../../application/models/TaxClassesDeletedEvent.js';
import { TaxClassEventCqrsAdapter } from './TaxClassEventCqrsAdapter.js';

describe(TaxClassEventCqrsAdapter, () => {
  let eventBusMock: Mocked<EventBus>;
  let taxClassEventCqrsAdapter: TaxClassEventCqrsAdapter;

  beforeAll(() => {
    eventBusMock = {
      send: vitest.fn(),
    };

    taxClassEventCqrsAdapter = new TaxClassEventCqrsAdapter(eventBusMock);
  });

  describe('.publishCreated', () => {
    describe('when called', () => {
      let taxClassIdsFixture: string[];
      let result: unknown;

      beforeAll(async () => {
        taxClassIdsFixture = [TaxClassFixtures.any.id];

        result =
          await taxClassEventCqrsAdapter.publishCreated(taxClassIdsFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call eventBus.send()', () => {
        expect(eventBusMock.send).toHaveBeenCalledExactlyOnceWith(
          new TaxClassesCreatedEvent(taxClassIdsFixture),
        );
      });

      it('should send a copy of the tax class IDs', () => {
        const [event]: [TaxClassesCreatedEvent] = eventBusMock.send.mock
          .calls[0] as [TaxClassesCreatedEvent];

        expect(event.ids).not.toBe(taxClassIdsFixture);
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });

  describe('.publishDeleted', () => {
    describe('when called', () => {
      let taxClassIdsFixture: string[];
      let result: unknown;

      beforeAll(async () => {
        taxClassIdsFixture = [TaxClassFixtures.any.id];

        result =
          await taxClassEventCqrsAdapter.publishDeleted(taxClassIdsFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call eventBus.send()', () => {
        expect(eventBusMock.send).toHaveBeenCalledExactlyOnceWith(
          new TaxClassesDeletedEvent(taxClassIdsFixture),
        );
      });

      it('should send a copy of the tax class IDs', () => {
        const [event]: [TaxClassesDeletedEvent] = eventBusMock.send.mock
          .calls[0] as [TaxClassesDeletedEvent];

        expect(event.ids).not.toBe(taxClassIdsFixture);
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });
});
