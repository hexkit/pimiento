import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import {
  type ServiceZoneServiceClient,
  type ShippingOptionServiceClient,
} from '@pimiento/backend-fulfillment-grpc';

import { FulfillmentServiceUnavailableError } from '../../../application/models/FulfillmentServiceUnavailableError.js';
import { FulfillmentDirectoryGrpcAdapter } from './FulfillmentDirectoryGrpcAdapter.js';

const DEADLINE_FIXTURE: Date = new Date('2026-12-31T10:00:04.000Z');

const IDS_FIXTURE: string[] = Array.from(
  { length: 501 },
  (_: unknown, index: number): string => String(index),
);

type UnaryCallback = (error: Error | null, response?: unknown) => void;

function answer(
  error: Error | null,
  response?: unknown,
): (
  request: unknown,
  metadata: unknown,
  options: unknown,
  callback: UnaryCallback,
) => object {
  return (
    _request: unknown,
    _metadata: unknown,
    _options: unknown,
    callback: UnaryCallback,
  ): object => {
    callback(error, response);

    return {};
  };
}

function readRequests(findManyMock: ReturnType<typeof vitest.fn>): unknown[] {
  return findManyMock.mock.calls.map(
    ([request]: unknown[]): unknown => request,
  );
}

describe(FulfillmentDirectoryGrpcAdapter, () => {
  let serviceZoneServiceClientFindManyMock: ReturnType<typeof vitest.fn>;
  let shippingOptionServiceClientFindManyMock: ReturnType<typeof vitest.fn>;
  let fulfillmentDirectoryGrpcAdapter: FulfillmentDirectoryGrpcAdapter;

  beforeAll(() => {
    vitest.useFakeTimers({ now: new Date('2026-12-31T10:00:00.000Z') });

    serviceZoneServiceClientFindManyMock = vitest.fn();
    shippingOptionServiceClientFindManyMock = vitest.fn();
    fulfillmentDirectoryGrpcAdapter = new FulfillmentDirectoryGrpcAdapter(
      {
        findMany: serviceZoneServiceClientFindManyMock,
      } as unknown as ServiceZoneServiceClient,
      {
        findMany: shippingOptionServiceClientFindManyMock,
      } as unknown as ShippingOptionServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.findCoveringServiceZoneIds', () => {
    describe('having an address', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          serviceZoneServiceClientFindManyMock.mockImplementationOnce(
            answer(null, {
              serviceZones: [
                { fulfillmentSetId: 'set', id: 'zone', name: 'Spain' },
              ],
            }),
          );
          result =
            await fulfillmentDirectoryGrpcAdapter.findCoveringServiceZoneIds(
              'store',
              {
                city: 'Madrid',
                countryCode: 'ES',
                postalCode: '28013',
                provinceCode: 'M',
              },
              DEADLINE_FIXTURE,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the expected requests', () => {
          expect(
            readRequests(serviceZoneServiceClientFindManyMock),
          ).toStrictEqual([
            {
              filters: {
                fulfillmentSetIds: [],
                ids: [],
                includeGeoZones: {
                  filter: {
                    $case: 'zip',
                    zip: {
                      city: 'Madrid',
                      countryCode: 'ES',
                      provinceCode: 'M',
                      zip: '28013',
                    },
                  },
                },
                storeIds: ['store'],
              },
            },
          ]);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(['zone']);
        });
      });
    });

    describe('having a call that fails', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          serviceZoneServiceClientFindManyMock.mockImplementationOnce(
            answer(new Error('failed')),
          );
          try {
            await fulfillmentDirectoryGrpcAdapter.findCoveringServiceZoneIds(
              'store',
              {
                city: 'Madrid',
                countryCode: 'ES',
                postalCode: '28013',
                provinceCode: 'M',
              },
              DEADLINE_FIXTURE,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a FulfillmentServiceUnavailableError', () => {
          expect(FulfillmentServiceUnavailableError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.findDeliveringShippingOptions', () => {
    describe('having no service zones', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result =
            await fulfillmentDirectoryGrpcAdapter.findDeliveringShippingOptions(
              {
                ids: undefined,
                serviceZoneIds: [],
                shippingProfileIds: ['profile'],
                storeId: 'store',
              },
              DEADLINE_FIXTURE,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call the service', () => {
          expect(
            readRequests(shippingOptionServiceClientFindManyMock),
          ).toStrictEqual([]);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having no shipping profiles', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result =
            await fulfillmentDirectoryGrpcAdapter.findDeliveringShippingOptions(
              {
                ids: undefined,
                serviceZoneIds: ['zone'],
                shippingProfileIds: [],
                storeId: 'store',
              },
              DEADLINE_FIXTURE,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call the service', () => {
          expect(
            readRequests(shippingOptionServiceClientFindManyMock),
          ).toStrictEqual([]);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having an empty list of ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result =
            await fulfillmentDirectoryGrpcAdapter.findDeliveringShippingOptions(
              {
                ids: [],
                serviceZoneIds: ['zone'],
                shippingProfileIds: ['profile'],
                storeId: 'store',
              },
              DEADLINE_FIXTURE,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call the service', () => {
          expect(
            readRequests(shippingOptionServiceClientFindManyMock),
          ).toStrictEqual([]);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          shippingOptionServiceClientFindManyMock.mockImplementationOnce(
            answer(null, {
              shippingOptions: [
                {
                  id: '1',
                  name: 'Standard',
                  priceSetId: 'set',
                  serviceZoneId: 'zone',
                  shippingProfileId: 'profile',
                  storeId: 'store',
                },
              ],
            }),
          );
          result =
            await fulfillmentDirectoryGrpcAdapter.findDeliveringShippingOptions(
              {
                ids: ['1'],
                serviceZoneIds: ['zone'],
                shippingProfileIds: ['profile'],
                storeId: 'store',
              },
              DEADLINE_FIXTURE,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the expected requests', () => {
          expect(
            readRequests(shippingOptionServiceClientFindManyMock),
          ).toStrictEqual([
            {
              filters: {
                fulfillmentSetIds: [],
                ids: ['1'],
                serviceZoneIds: ['zone'],
                shippingProfileIds: ['profile'],
                storeIds: ['store'],
              },
            },
          ]);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual([
            {
              id: '1',
              name: 'Standard',
              priceSetId: 'set',
              serviceZoneId: 'zone',
              shippingProfileId: 'profile',
              storeId: 'store',
            },
          ]);
        });
      });
    });

    describe('having more service zones than one call takes and no ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          shippingOptionServiceClientFindManyMock
            .mockImplementationOnce(
              answer(null, {
                shippingOptions: [
                  {
                    id: '1',
                    name: 'Standard',
                    priceSetId: 'set',
                    serviceZoneId: 'zone',
                    shippingProfileId: 'profile',
                    storeId: 'store',
                  },
                ],
              }),
            )
            .mockImplementationOnce(answer(null, { shippingOptions: [] }));
          result =
            await fulfillmentDirectoryGrpcAdapter.findDeliveringShippingOptions(
              {
                ids: undefined,
                serviceZoneIds: IDS_FIXTURE,
                shippingProfileIds: ['profile'],
                storeId: 'store',
              },
              DEADLINE_FIXTURE,
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the expected requests', () => {
          expect(
            readRequests(shippingOptionServiceClientFindManyMock),
          ).toStrictEqual([
            {
              filters: {
                fulfillmentSetIds: [],
                ids: [],
                serviceZoneIds: IDS_FIXTURE.slice(0, 500),
                shippingProfileIds: ['profile'],
                storeIds: ['store'],
              },
            },
            {
              filters: {
                fulfillmentSetIds: [],
                ids: [],
                serviceZoneIds: ['500'],
                shippingProfileIds: ['profile'],
                storeIds: ['store'],
              },
            },
          ]);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual([
            {
              id: '1',
              name: 'Standard',
              priceSetId: 'set',
              serviceZoneId: 'zone',
              shippingProfileId: 'profile',
              storeId: 'store',
            },
          ]);
        });
      });
    });

    describe('having a call that fails', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          shippingOptionServiceClientFindManyMock.mockImplementationOnce(
            answer(new Error('failed')),
          );
          try {
            await fulfillmentDirectoryGrpcAdapter.findDeliveringShippingOptions(
              {
                ids: undefined,
                serviceZoneIds: ['zone'],
                shippingProfileIds: ['profile'],
                storeId: 'store',
              },
              DEADLINE_FIXTURE,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a FulfillmentServiceUnavailableError', () => {
          expect(FulfillmentServiceUnavailableError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.findShippingOptions', () => {
    describe('having no ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await fulfillmentDirectoryGrpcAdapter.findShippingOptions(
            [],
            ['store'],
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call the service', () => {
          expect(
            readRequests(shippingOptionServiceClientFindManyMock),
          ).toStrictEqual([]);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having no store ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await fulfillmentDirectoryGrpcAdapter.findShippingOptions(
            ['1'],
            [],
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call the service', () => {
          expect(
            readRequests(shippingOptionServiceClientFindManyMock),
          ).toStrictEqual([]);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having more ids than one call takes', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          shippingOptionServiceClientFindManyMock
            .mockImplementationOnce(
              answer(null, {
                shippingOptions: [
                  {
                    id: '1',
                    name: 'Standard',
                    priceSetId: 'set',
                    serviceZoneId: 'zone',
                    shippingProfileId: 'profile',
                    storeId: 'store',
                  },
                ],
              }),
            )
            .mockImplementationOnce(answer(null, { shippingOptions: [] }));
          result = await fulfillmentDirectoryGrpcAdapter.findShippingOptions(
            IDS_FIXTURE,
            ['store'],
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the expected requests', () => {
          expect(
            readRequests(shippingOptionServiceClientFindManyMock),
          ).toStrictEqual([
            {
              filters: {
                fulfillmentSetIds: [],
                ids: IDS_FIXTURE.slice(0, 500),
                serviceZoneIds: [],
                shippingProfileIds: [],
                storeIds: ['store'],
              },
            },
            {
              filters: {
                fulfillmentSetIds: [],
                ids: ['500'],
                serviceZoneIds: [],
                shippingProfileIds: [],
                storeIds: ['store'],
              },
            },
          ]);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual([
            {
              id: '1',
              name: 'Standard',
              priceSetId: 'set',
              serviceZoneId: 'zone',
              shippingProfileId: 'profile',
              storeId: 'store',
            },
          ]);
        });
      });
    });

    describe('having a call that fails', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          shippingOptionServiceClientFindManyMock.mockImplementationOnce(
            answer(new Error('failed')),
          );
          try {
            await fulfillmentDirectoryGrpcAdapter.findShippingOptions(
              ['1'],
              ['store'],
              DEADLINE_FIXTURE,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a FulfillmentServiceUnavailableError', () => {
          expect(FulfillmentServiceUnavailableError.is(thrown)).toBe(true);
        });
      });
    });
  });
});
