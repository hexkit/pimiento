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

import { ProductFixtures } from '../../../application/fixtures/ProductFixtures.js';
import { ProductsCreatedEvent } from '../../../application/models/ProductsCreatedEvent.js';
import { ProductsDeletedEvent } from '../../../application/models/ProductsDeletedEvent.js';
import { ProductsUpdatedEvent } from '../../../application/models/ProductsUpdatedEvent.js';
import { ProductEventCqrsAdapter } from './ProductEventCqrsAdapter.js';

describe(ProductEventCqrsAdapter, () => {
  let eventBusMock: Mocked<EventBus>;
  let productEventCqrsAdapter: ProductEventCqrsAdapter;

  beforeAll(() => {
    eventBusMock = {
      send: vitest.fn(),
    };

    productEventCqrsAdapter = new ProductEventCqrsAdapter(eventBusMock);
  });

  describe('.publishCreated', () => {
    describe('when called', () => {
      let productIdsFixture: string[];
      let result: unknown;

      beforeAll(async () => {
        productIdsFixture = [ProductFixtures.any.id];

        result =
          await productEventCqrsAdapter.publishCreated(productIdsFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call eventBus.send()', () => {
        expect(eventBusMock.send).toHaveBeenCalledExactlyOnceWith(
          new ProductsCreatedEvent(productIdsFixture),
        );
      });

      it('should send a copy of the product IDs', () => {
        const [event]: [ProductsCreatedEvent] = eventBusMock.send.mock
          .calls[0] as [ProductsCreatedEvent];

        expect(event.ids).not.toBe(productIdsFixture);
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });

  describe('.publishDeleted', () => {
    describe('when called', () => {
      let productIdsFixture: string[];
      let result: unknown;

      beforeAll(async () => {
        productIdsFixture = [ProductFixtures.any.id];

        result =
          await productEventCqrsAdapter.publishDeleted(productIdsFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call eventBus.send()', () => {
        expect(eventBusMock.send).toHaveBeenCalledExactlyOnceWith(
          new ProductsDeletedEvent(productIdsFixture),
        );
      });

      it('should send a copy of the product IDs', () => {
        const [event]: [ProductsDeletedEvent] = eventBusMock.send.mock
          .calls[0] as [ProductsDeletedEvent];

        expect(event.ids).not.toBe(productIdsFixture);
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });

  describe('.publishUpdated', () => {
    describe('when called', () => {
      let productIdsFixture: string[];
      let result: unknown;

      beforeAll(async () => {
        productIdsFixture = [ProductFixtures.any.id];

        result =
          await productEventCqrsAdapter.publishUpdated(productIdsFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call eventBus.send()', () => {
        expect(eventBusMock.send).toHaveBeenCalledExactlyOnceWith(
          new ProductsUpdatedEvent(productIdsFixture),
        );
      });

      it('should send a copy of the product IDs', () => {
        const [event]: [ProductsUpdatedEvent] = eventBusMock.send.mock
          .calls[0] as [ProductsUpdatedEvent];

        expect(event.ids).not.toBe(productIdsFixture);
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });
});
