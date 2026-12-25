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

import { ShippingProfileFixtures } from '../../../application/fixtures/ShippingProfileFixtures.js';
import { ShippingProfilesCreatedEvent } from '../../../application/models/ShippingProfilesCreatedEvent.js';
import { ShippingProfilesDeletedEvent } from '../../../application/models/ShippingProfilesDeletedEvent.js';
import { ShippingProfileEventCqrsAdapter } from './ShippingProfileEventCqrsAdapter.js';

describe(ShippingProfileEventCqrsAdapter, () => {
  let eventBusMock: Mocked<EventBus>;
  let shippingProfileEventCqrsAdapter: ShippingProfileEventCqrsAdapter;

  beforeAll(() => {
    eventBusMock = {
      send: vitest.fn(),
    };

    shippingProfileEventCqrsAdapter = new ShippingProfileEventCqrsAdapter(
      eventBusMock,
    );
  });

  describe('.publishCreated', () => {
    describe('when called', () => {
      let shippingProfileIdsFixture: string[];
      let result: unknown;

      beforeAll(async () => {
        shippingProfileIdsFixture = [ShippingProfileFixtures.any.id];

        result = await shippingProfileEventCqrsAdapter.publishCreated(
          shippingProfileIdsFixture,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call eventBus.send()', () => {
        expect(eventBusMock.send).toHaveBeenCalledExactlyOnceWith(
          new ShippingProfilesCreatedEvent(shippingProfileIdsFixture),
        );
      });

      it('should send a copy of the shipping profile IDs', () => {
        const [event]: [ShippingProfilesCreatedEvent] = eventBusMock.send.mock
          .calls[0] as [ShippingProfilesCreatedEvent];

        expect(event.ids).not.toBe(shippingProfileIdsFixture);
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });

  describe('.publishDeleted', () => {
    describe('when called', () => {
      let shippingProfileIdsFixture: string[];
      let result: unknown;

      beforeAll(async () => {
        shippingProfileIdsFixture = [ShippingProfileFixtures.any.id];

        result = await shippingProfileEventCqrsAdapter.publishDeleted(
          shippingProfileIdsFixture,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call eventBus.send()', () => {
        expect(eventBusMock.send).toHaveBeenCalledExactlyOnceWith(
          new ShippingProfilesDeletedEvent(shippingProfileIdsFixture),
        );
      });

      it('should send a copy of the shipping profile IDs', () => {
        const [event]: [ShippingProfilesDeletedEvent] = eventBusMock.send.mock
          .calls[0] as [ShippingProfilesDeletedEvent];

        expect(event.ids).not.toBe(shippingProfileIdsFixture);
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });
});
