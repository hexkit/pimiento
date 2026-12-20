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

import { StoreFixtures } from '../../../application/fixtures/StoreFixtures.js';
import { StoresCreatedEvent } from '../../../application/models/StoresCreatedEvent.js';
import { StoresDeletedEvent } from '../../../application/models/StoresDeletedEvent.js';
import { StoreEventCqrsAdapter } from './StoreEventCqrsAdapter.js';

describe(StoreEventCqrsAdapter, () => {
  let eventBusMock: Mocked<EventBus>;
  let storeEventCqrsAdapter: StoreEventCqrsAdapter;

  beforeAll(() => {
    eventBusMock = {
      send: vitest.fn(),
    };

    storeEventCqrsAdapter = new StoreEventCqrsAdapter(eventBusMock);
  });

  describe('.publishCreated', () => {
    describe('when called', () => {
      let storeIdsFixture: string[];
      let result: unknown;

      beforeAll(async () => {
        storeIdsFixture = [StoreFixtures.any.id];

        result = await storeEventCqrsAdapter.publishCreated(storeIdsFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call eventBus.send()', () => {
        expect(eventBusMock.send).toHaveBeenCalledExactlyOnceWith(
          new StoresCreatedEvent(storeIdsFixture),
        );
      });

      it('should send a copy of the store IDs', () => {
        const [event]: [StoresCreatedEvent] = eventBusMock.send.mock
          .calls[0] as [StoresCreatedEvent];

        expect(event.ids).not.toBe(storeIdsFixture);
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });

  describe('.publishDeleted', () => {
    describe('when called', () => {
      let storeIdsFixture: string[];
      let result: unknown;

      beforeAll(async () => {
        storeIdsFixture = [StoreFixtures.any.id];

        result = await storeEventCqrsAdapter.publishDeleted(storeIdsFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call eventBus.send()', () => {
        expect(eventBusMock.send).toHaveBeenCalledExactlyOnceWith(
          new StoresDeletedEvent(storeIdsFixture),
        );
      });

      it('should send a copy of the store IDs', () => {
        const [event]: [StoresDeletedEvent] = eventBusMock.send.mock
          .calls[0] as [StoresDeletedEvent];

        expect(event.ids).not.toBe(storeIdsFixture);
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });
});
