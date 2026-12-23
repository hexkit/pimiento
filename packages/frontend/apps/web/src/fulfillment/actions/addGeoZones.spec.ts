import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { type GeoZoneList } from '@pimiento/backend-http';

vitest.mock(import('next/cache'), () => ({
  revalidatePath: vitest.fn(),
}));
vitest.mock(import('../../sessions/server/runWithSessionToken.ts'), () => ({
  runWithSessionToken: vitest.fn(),
}));
vitest.mock(import('../server/geoZoneHttpApi.ts'), () => ({
  addGeoZones: vitest.fn(),
}));

import { revalidatePath } from 'next/cache';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { GeoZoneFixtures } from '../fixtures/GeoZoneFixtures.ts';
import { ServiceZoneFixtures } from '../fixtures/ServiceZoneFixtures.ts';
import { type GeoZoneAdditionState } from '../models/GeoZoneAdditionState.ts';
import { addGeoZones as addGeoZonesInHttpApi } from '../server/geoZoneHttpApi.ts';
import { addGeoZones } from './addGeoZones.ts';

const PREVIOUS_STATE_FIXTURE: GeoZoneAdditionState = {
  addedCount: undefined,
  failureCode: undefined,
};
const MAXIMUM_GEO_ZONES_PER_ADDITION_FIXTURE: number = 50;

function buildFormData(draft: Readonly<Record<string, string>>): FormData {
  const formData: FormData = new FormData();

  formData.set('storeId', ServiceZoneFixtures.anyPath.storeId);
  formData.set(
    'fulfillmentSetId',
    ServiceZoneFixtures.anyPath.fulfillmentSetId,
  );
  formData.set('serviceZoneId', ServiceZoneFixtures.anyPath.serviceZoneId);

  for (const [name, value] of Object.entries(draft)) {
    formData.append(name, value);
  }

  return formData;
}

function buildZips(count: number): string {
  return Array.from({ length: count }, (_: unknown, index: number): string =>
    String(10000 + index),
  ).join(' ');
}

describe(addGeoZones, () => {
  describe('having a draft that builds no geo zones', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await addGeoZones(
          PREVIOUS_STATE_FIXTURE,
          buildFormData({ countryCode: 'ES', coverage: 'province' }),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call runWithSessionToken()', () => {
        expect(runWithSessionToken).not.toHaveBeenCalled();
      });

      it('should not call revalidatePath()', () => {
        expect(revalidatePath).not.toHaveBeenCalled();
      });

      it('should return an "invalid-request" failure', () => {
        const expected: GeoZoneAdditionState = {
          addedCount: undefined,
          failureCode: 'invalid-request',
        };

        expect(result).toStrictEqual(expected);
      });
    });
  });

  describe('having a draft that builds more geo zones than allowed', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await addGeoZones(
          PREVIOUS_STATE_FIXTURE,
          buildFormData({
            city: 'Madrid',
            countryCode: 'ES',
            coverage: 'zip',
            provinceCode: 'M',
            zips: buildZips(MAXIMUM_GEO_ZONES_PER_ADDITION_FIXTURE + 1),
          }),
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call runWithSessionToken()', () => {
        expect(runWithSessionToken).not.toHaveBeenCalled();
      });

      it('should return an "invalid-request" failure', () => {
        const expected: GeoZoneAdditionState = {
          addedCount: undefined,
          failureCode: 'invalid-request',
        };

        expect(result).toStrictEqual(expected);
      });
    });
  });

  describe('having a draft that builds geo zones', () => {
    let formDataFixture: FormData;

    beforeAll(() => {
      formDataFixture = buildFormData({
        city: ' Madrid ',
        countryCode: 'ES',
        coverage: 'zip',
        provinceCode: 'M',
        zips: '28013, 28014',
      });
    });

    describe('when called, and runWithSessionToken() resolves a failure', () => {
      let result: unknown;

      beforeAll(async () => {
        (
          runWithSessionToken as Mock<typeof runWithSessionToken>
        ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

        result = await addGeoZones(PREVIOUS_STATE_FIXTURE, formDataFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call revalidatePath()', () => {
        expect(revalidatePath).not.toHaveBeenCalled();
      });

      it('should return the failure', () => {
        const expected: GeoZoneAdditionState = {
          addedCount: undefined,
          failureCode: HttpApiResultFixtures.anyFailure.code,
        };

        expect(result).toStrictEqual(expected);
      });
    });

    describe('when called, and runWithSessionToken() resolves a success', () => {
      let geoZoneListFixture: GeoZoneList;

      let result: unknown;

      beforeAll(async () => {
        geoZoneListFixture = {
          geoZones: [
            GeoZoneFixtures.withTypeZip,
            {
              ...GeoZoneFixtures.withTypeZip,
              id: '2a3b4c5d-6e7f-4a8b-9c0d-1e2f3a4b5c05',
            },
          ],
        };

        (
          runWithSessionToken as Mock<typeof runWithSessionToken>
        ).mockImplementationOnce(async (call) =>
          call(SessionFixtures.any.accessToken),
        );
        (
          addGeoZonesInHttpApi as Mock<typeof addGeoZonesInHttpApi>
        ).mockResolvedValueOnce({ isSuccess: true, value: geoZoneListFixture });

        result = await addGeoZones(PREVIOUS_STATE_FIXTURE, formDataFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call addGeoZones() in the HTTP API with the session token, the service zone path and the geo zones', () => {
        expect(addGeoZonesInHttpApi).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          ServiceZoneFixtures.anyPath,
          {
            geoZones: [
              {
                city: 'Madrid',
                countryCode: 'ES',
                provinceCode: 'M',
                type: 'zip',
                zip: '28013',
              },
              {
                city: 'Madrid',
                countryCode: 'ES',
                provinceCode: 'M',
                type: 'zip',
                zip: '28014',
              },
            ],
          },
        );
      });

      it('should call revalidatePath() for the service zone page', () => {
        expect(revalidatePath).toHaveBeenCalledExactlyOnceWith(
          '/admin/stores/[storeId]/fulfillment-sets/[fulfillmentSetId]/service-zones/[serviceZoneId]',
          'page',
        );
      });

      it('should return the added count', () => {
        const expected: GeoZoneAdditionState = {
          addedCount: 2,
          failureCode: undefined,
        };

        expect(result).toStrictEqual(expected);
      });
    });
  });
});
