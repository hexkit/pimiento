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

import { UserFixtures } from '../../../application/fixtures/UserFixtures.js';
import { UsersCreatedEvent } from '../../../application/models/UsersCreatedEvent.js';
import { UsersDeletedEvent } from '../../../application/models/UsersDeletedEvent.js';
import { UserEventCqrsAdapter } from './UserEventCqrsAdapter.js';

describe(UserEventCqrsAdapter, () => {
  let eventBusMock: Mocked<EventBus>;
  let userEventCqrsAdapter: UserEventCqrsAdapter;

  beforeAll(() => {
    eventBusMock = {
      send: vitest.fn(),
    };

    userEventCqrsAdapter = new UserEventCqrsAdapter(eventBusMock);
  });

  describe('.publishCreated', () => {
    describe('when called', () => {
      let userIdsFixture: string[];
      let result: unknown;

      beforeAll(async () => {
        userIdsFixture = [UserFixtures.any.id];

        result = await userEventCqrsAdapter.publishCreated(userIdsFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call eventBus.send()', () => {
        expect(eventBusMock.send).toHaveBeenCalledExactlyOnceWith(
          new UsersCreatedEvent(userIdsFixture),
        );
      });

      it('should send a copy of the user IDs', () => {
        const [event]: [UsersCreatedEvent] = eventBusMock.send.mock
          .calls[0] as [UsersCreatedEvent];

        expect(event.ids).not.toBe(userIdsFixture);
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });

  describe('.publishDeleted', () => {
    describe('when called', () => {
      let userIdsFixture: string[];
      let result: unknown;

      beforeAll(async () => {
        userIdsFixture = [UserFixtures.any.id];

        result = await userEventCqrsAdapter.publishDeleted(userIdsFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call eventBus.send()', () => {
        expect(eventBusMock.send).toHaveBeenCalledExactlyOnceWith(
          new UsersDeletedEvent(userIdsFixture),
        );
      });

      it('should send a copy of the user IDs', () => {
        const [event]: [UsersDeletedEvent] = eventBusMock.send.mock
          .calls[0] as [UsersDeletedEvent];

        expect(event.ids).not.toBe(userIdsFixture);
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });
});
