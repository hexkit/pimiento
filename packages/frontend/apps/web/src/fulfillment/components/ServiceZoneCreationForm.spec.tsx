import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/createServiceZone.ts'), () => ({
  createServiceZone: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { createServiceZone } from '../actions/createServiceZone.ts';
import { FulfillmentSetFixtures } from '../fixtures/FulfillmentSetFixtures.ts';
import { ServiceZoneFixtures } from '../fixtures/ServiceZoneFixtures.ts';
import { ServiceZoneCreationForm } from './ServiceZoneCreationForm.tsx';

const NAME_LABEL: string = 'Service zone name';

async function submitName(name: string): Promise<void> {
  render(
    <ServiceZoneCreationForm
      fulfillmentSetId={FulfillmentSetFixtures.any.id}
      storeId={FulfillmentSetFixtures.any.storeId}
    />,
  );

  await userEvent.type(screen.getByLabelText(NAME_LABEL), name);
  await userEvent.click(
    screen.getByRole('button', { name: 'Create service zone' }),
  );
}

describe(ServiceZoneCreationForm, () => {
  describe('when submitted, and createServiceZone() resolves a failure', () => {
    beforeAll(async () => {
      (
        createServiceZone as Mock<typeof createServiceZone>
      ).mockResolvedValueOnce({
        createdName: undefined,
        failureCode: 'invalid-request',
        name: ServiceZoneFixtures.any.name,
      });

      await submitName(ServiceZoneFixtures.any.name);
      await screen.findByRole('alert');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should call createServiceZone() with the store id, the fulfillment set id and the name', () => {
      const formData: FormData | undefined = (
        createServiceZone as Mock<typeof createServiceZone>
      ).mock.calls[0]?.[1];

      expect(formData?.get('storeId')).toBe(FulfillmentSetFixtures.any.storeId);
      expect(formData?.get('fulfillmentSetId')).toBe(
        FulfillmentSetFixtures.any.id,
      );
      expect(formData?.get('name')).toBe(ServiceZoneFixtures.any.name);
    });

    it('should render the failure and keep the name', () => {
      expect(screen.getByRole('alert').textContent).toBe(
        'Use a name of 1 to 128 characters.',
      );
      expect(screen.getByLabelText<HTMLInputElement>(NAME_LABEL).value).toBe(
        ServiceZoneFixtures.any.name,
      );
    });
  });

  describe('when submitted, and createServiceZone() resolves a success', () => {
    beforeAll(async () => {
      (
        createServiceZone as Mock<typeof createServiceZone>
      ).mockResolvedValueOnce({
        createdName: ServiceZoneFixtures.any.name,
        failureCode: undefined,
        name: '',
      });

      await submitName(ServiceZoneFixtures.any.name);
      await screen.findByRole('status');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should confirm the creation and clear the name', () => {
      expect(screen.getByRole('status').textContent).toBe(
        `Created “${ServiceZoneFixtures.any.name}”. Open it to add the areas it covers.`,
      );
      expect(screen.getByLabelText<HTMLInputElement>(NAME_LABEL).value).toBe(
        '',
      );
    });
  });
});
