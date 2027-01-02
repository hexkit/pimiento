import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/addGeoZones.ts'), () => ({
  addGeoZones: vitest.fn(),
}));
vitest.mock(import('../../common/components/GeoOptionSelect.tsx'), () => ({
  GeoOptionSelect: vitest.fn((): React.JSX.Element => <div />),
}));

import { act, cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { GeoOptionSelect } from '../../common/components/GeoOptionSelect.tsx';
import { countryOptions } from '../../common/data/countryOptions.ts';
import { regionOptionsByCountry } from '../../common/data/regionOptionsByCountry.ts';
import { type GeoOption } from '../../common/models/GeoOption.ts';
import { addGeoZones } from '../actions/addGeoZones.ts';
import { ServiceZoneFixtures } from '../fixtures/ServiceZoneFixtures.ts';
import { GeoZoneAdditionForm } from './GeoZoneAdditionForm.tsx';

interface GeoOptionSelectPropsFixture {
  disabled?: boolean;
  hint?: string;
  label: string;
  multiple: boolean;
  name: string;
  onChange: (codes: readonly string[]) => void;
  options: readonly GeoOption[];
  placeholder: string;
  value: readonly string[];
}

const COUNTRY_WITHOUT_REGIONS_CODE: string = 'AQ';

function readLastSelectProps(
  label: string,
): GeoOptionSelectPropsFixture | undefined {
  return (GeoOptionSelect as Mock).mock.calls
    .map(
      (call: unknown[]): GeoOptionSelectPropsFixture =>
        call[0] as GeoOptionSelectPropsFixture,
    )
    .filter(
      (props: GeoOptionSelectPropsFixture): boolean => props.label === label,
    )
    .at(-1);
}

function readRenderedSelectLabels(): string[] {
  const lastRenderCalls: unknown[][] = (GeoOptionSelect as Mock).mock.calls;
  const countryCallIndex: number = lastRenderCalls
    .map(
      (call: unknown[]): string =>
        (call[0] as GeoOptionSelectPropsFixture).label,
    )
    .lastIndexOf('Country');

  return lastRenderCalls
    .slice(countryCallIndex)
    .map(
      (call: unknown[]): string =>
        (call[0] as GeoOptionSelectPropsFixture).label,
    );
}

function renderForm(): void {
  render(<GeoZoneAdditionForm serviceZonePath={ServiceZoneFixtures.anyPath} />);
}

async function chooseCountry(countryCode: string): Promise<void> {
  await act(async (): Promise<void> => {
    readLastSelectProps('Country')?.onChange([countryCode]);
  });
}

describe(GeoZoneAdditionForm, () => {
  describe('when called', () => {
    beforeAll(() => {
      renderForm();
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should render the service zone path as hidden fields', () => {
      expect(
        [
          ...document.body.querySelectorAll<HTMLInputElement>(
            'input[type="hidden"]',
          ),
        ].map((input: HTMLInputElement): [string, string] => [
          input.name,
          input.value,
        ]),
      ).toStrictEqual([
        ['storeId', ServiceZoneFixtures.anyPath.storeId],
        ['fulfillmentSetId', ServiceZoneFixtures.anyPath.fulfillmentSetId],
        ['serviceZoneId', ServiceZoneFixtures.anyPath.serviceZoneId],
      ]);
    });

    it('should render a coverage radio per choice, with the whole country checked', () => {
      expect(
        screen
          .getAllByRole<HTMLInputElement>('radio')
          .map((radio: HTMLInputElement): [string, boolean] => [
            radio.value,
            radio.checked,
          ]),
      ).toStrictEqual([
        ['country', true],
        ['province', false],
        ['city', false],
        ['zip', false],
      ]);
      expect(
        screen.getByRole('radio', { name: 'Whole country' }),
      ).toBeDefined();
    });

    it('should render only the country select', () => {
      expect(readLastSelectProps('Country')).toStrictEqual({
        emptyText: 'No country matches that name or code.',
        label: 'Country',
        multiple: false,
        name: 'countryCode',
        onChange: expect.any(Function),
        options: countryOptions,
        placeholder: 'Search countries',
        value: [],
      });
      expect(readRenderedSelectLabels()).toStrictEqual(['Country']);
    });

    it('should render no city nor postal codes', () => {
      expect(screen.queryByLabelText('City')).toBeNull();
      expect(
        screen.queryByRole('textbox', { name: 'Postal codes' }),
      ).toBeNull();
    });

    it('should submit with "Add country"', () => {
      expect(screen.getByRole('button', { name: 'Add country' })).toBeDefined();
    });
  });

  describe('when "Regions" is chosen before a country', () => {
    beforeAll(async () => {
      renderForm();

      await userEvent.click(screen.getByRole('radio', { name: 'Regions' }));
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should render a disabled, multiple region select', () => {
      expect(readLastSelectProps('Regions')).toStrictEqual({
        disabled: true,
        emptyText: 'No region of this country matches that name or code.',
        hint: 'Choose every region to cover, up to 50 at a time.',
        label: 'Regions',
        multiple: true,
        name: 'provinceCode',
        onChange: expect.any(Function),
        options: [],
        placeholder: 'Choose a country first',
        value: [],
      });
    });

    it('should render no city nor postal codes', () => {
      expect(screen.queryByLabelText('City')).toBeNull();
      expect(
        screen.queryByRole('textbox', { name: 'Postal codes' }),
      ).toBeNull();
    });

    it('should submit with "Add areas"', () => {
      expect(screen.getByRole('button', { name: 'Add areas' })).toBeDefined();
    });
  });

  describe('when a country is chosen, and then "Regions"', () => {
    beforeAll(async () => {
      renderForm();

      await chooseCountry('ES');
      await userEvent.click(screen.getByRole('radio', { name: 'Regions' }));
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should render an enabled, multiple region select with the country regions', () => {
      expect(readLastSelectProps('Regions')).toStrictEqual(
        expect.objectContaining({
          disabled: false,
          multiple: true,
          options: regionOptionsByCountry.get('ES'),
          placeholder: 'Search regions',
        }),
      );
    });
  });

  describe('when a country is chosen, and then "A city"', () => {
    beforeAll(async () => {
      renderForm();

      await chooseCountry('ES');
      await userEvent.click(screen.getByRole('radio', { name: 'A city' }));
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should render a single region select', () => {
      const regionProps: GeoOptionSelectPropsFixture | undefined =
        readLastSelectProps('Region');

      expect(regionProps?.multiple).toBe(false);
      expect(regionProps?.hint).toBeUndefined();
      expect(regionProps?.name).toBe('provinceCode');
    });

    it('should render the city and no postal codes', () => {
      expect(screen.getByLabelText('City')).toBeDefined();
      expect(
        screen.queryByRole('textbox', { name: 'Postal codes' }),
      ).toBeNull();
    });
  });

  describe('when a country is chosen, and then "Postal codes"', () => {
    beforeAll(async () => {
      renderForm();

      await chooseCountry('ES');
      await userEvent.click(
        screen.getByRole('radio', { name: 'Postal codes' }),
      );
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should render a single region select', () => {
      expect(readLastSelectProps('Region')?.multiple).toBe(false);
      expect(readRenderedSelectLabels()).toStrictEqual(['Country', 'Region']);
    });

    it('should render the city and the postal codes', () => {
      expect(screen.getByLabelText('City')).toBeDefined();
      expect(
        screen.getByRole<HTMLTextAreaElement>('textbox', {
          name: 'Postal codes',
        }).name,
      ).toBe('zips');
    });
  });

  describe('when a country without regions is chosen, and then "Regions"', () => {
    beforeAll(async () => {
      renderForm();

      await chooseCountry(COUNTRY_WITHOUT_REGIONS_CODE);
      await userEvent.click(screen.getByRole('radio', { name: 'Regions' }));
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should explain the country has no regions instead of a region select', () => {
      expect(readRenderedSelectLabels()).toStrictEqual(['Country']);
      expect(screen.getByRole('status').textContent).toBe(
        'ISO 3166-2 lists no regions for this country, so cover the whole country instead.',
      );
    });
  });

  describe('when submitted, and addGeoZones() resolves a failure', () => {
    beforeAll(async () => {
      (addGeoZones as Mock<typeof addGeoZones>).mockResolvedValueOnce({
        addedCount: undefined,
        failureCode: 'invalid-request',
      });

      renderForm();

      await userEvent.click(
        screen.getByRole('button', { name: 'Add country' }),
      );
      await screen.findByRole('alert');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should call addGeoZones() with the service zone path and the coverage', () => {
      const formData: FormData | undefined = (
        addGeoZones as Mock<typeof addGeoZones>
      ).mock.calls[0]?.[1];

      expect(formData?.get('storeId')).toBe(
        ServiceZoneFixtures.anyPath.storeId,
      );
      expect(formData?.get('fulfillmentSetId')).toBe(
        ServiceZoneFixtures.anyPath.fulfillmentSetId,
      );
      expect(formData?.get('serviceZoneId')).toBe(
        ServiceZoneFixtures.anyPath.serviceZoneId,
      );
      expect(formData?.get('coverage')).toBe('country');
    });

    it('should render the failure', () => {
      expect(screen.getByRole('alert').textContent).toBe(
        'Choose a country, at least one region when the area needs one, a city of 1 to 128 characters and postal codes of up to 16 characters, at most 50 areas at a time.',
      );
    });
  });

  describe.each<[string, number, string]>([
    ['one area', 1, 'Added 1 area.'],
    ['several areas', 3, 'Added 3 areas.'],
  ])(
    'when submitted, and addGeoZones() resolves a success with %s',
    (_: string, addedCountFixture: number, expectedText: string) => {
      beforeAll(async () => {
        (addGeoZones as Mock<typeof addGeoZones>).mockResolvedValueOnce({
          addedCount: addedCountFixture,
          failureCode: undefined,
        });

        renderForm();

        await userEvent.click(
          screen.getByRole('button', { name: 'Add country' }),
        );
        await screen.findByRole('status');
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should confirm the addition', () => {
        expect(screen.getByRole('status').textContent).toBe(expectedText);
      });
    },
  );
});
