import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/saveAddresses.ts'), () => ({
  saveAddresses: vitest.fn(),
}));

import {
  cleanup,
  render,
  type RenderResult,
  screen,
} from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { CartFixtures } from '../../carts/fixtures/CartFixtures.ts';
import { saveAddresses } from '../actions/saveAddresses.ts';
import { initialCheckoutFormState } from '../data/initialCheckoutFormState.ts';
import { CheckoutFixtures } from '../fixtures/CheckoutFixtures.ts';
import { AddressForm } from './AddressForm.tsx';

const BILBAO_FIELDS: Readonly<Record<string, string>> = {
  cartId: CartFixtures.any.id,
  'shipping.address1': 'Gran Vía 1',
  'shipping.address2': '3 B',
  'shipping.city': 'Bilbao',
  'shipping.company': 'Analytical Engines',
  'shipping.countryCode': 'ES',
  'shipping.firstName': 'Ada',
  'shipping.lastName': 'Lovelace',
  'shipping.phone': '+34 600 000 000',
  'shipping.postalCode': '48001',
  'shipping.provinceCode': 'BI',
};
const PARIS_FIELDS: Readonly<Record<string, string>> = {
  'billing.address1': 'Rue de Rivoli 1',
  'billing.address2': '',
  'billing.city': 'Paris',
  'billing.company': 'Analytical Engines',
  'billing.countryCode': 'FR',
  'billing.firstName': 'Ada',
  'billing.lastName': 'Lovelace',
  'billing.phone': '+34 600 000 000',
  'billing.postalCode': '75001',
  'billing.provinceCode': '75C',
};

type AddressFormProps = React.ComponentProps<typeof AddressForm>;

const EMPTY_FORM_PROPS: AddressFormProps = {
  billingAddress: null,
  canChangeCountry: true,
  cartId: CartFixtures.any.id,
  countryCode: 'ES',
  issues: [],
  shippingAddress: null,
  suggestedAddress: undefined,
};

function renderForm(props: Partial<AddressFormProps> = {}): RenderResult {
  return render(<AddressForm {...EMPTY_FORM_PROPS} {...props} />);
}

async function submit(): Promise<void> {
  await userEvent.click(
    screen.getByRole('button', { name: 'Use this address' }),
  );
}

function readFields(): unknown {
  return Object.fromEntries(
    new FormData(
      screen.getByLabelText<HTMLInputElement>('City').form ?? undefined,
    ),
  );
}

function readSentFields(): unknown {
  return Object.fromEntries(
    (saveAddresses as Mock<typeof saveAddresses>).mock.calls[0]?.[1] ?? [],
  );
}

describe(AddressForm, () => {
  beforeAll(() => {
    (saveAddresses as Mock<typeof saveAddresses>).mockResolvedValue(
      initialCheckoutFormState,
    );
  });

  describe('having no address', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderForm();
      });

      afterAll(() => {
        cleanup();
      });

      it('should show the country of the cart, and where it can change', () => {
        expect(screen.queryByRole('combobox', { name: 'Country' })).toBeNull();
        expect(screen.getByText('Country:').parentElement?.textContent).toBe(
          'Country: Spain. Change it in your cart',
        );
        expect(
          screen
            .getByRole('link', { name: 'Change it in your cart' })
            .getAttribute('href'),
        ).toBe('/cart');
      });
    });

    describe('when the region is searched', () => {
      beforeAll(async () => {
        renderForm();

        await userEvent.type(
          screen.getByRole('combobox', { name: 'Region' }),
          'Madrid',
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should offer the province, and not the community that contains it', () => {
        expect(
          screen
            .getAllByRole('option')
            .map(({ textContent }: HTMLElement): string => textContent),
        ).toStrictEqual(['MadridES-M · Madrid, Comunidad de']);
      });
    });

    describe('when filled in and submitted', () => {
      beforeAll(async () => {
        renderForm();

        await userEvent.type(
          screen.getByRole('combobox', { name: 'Region' }),
          'Bizkaia{Enter}',
        );

        for (const [label, text] of [
          ['First name', 'Ada'],
          ['Last name', 'Lovelace'],
          ['Address', 'Gran Vía 1'],
          ['Address, second line (optional)', '3 B'],
          ['Postal code', '48001'],
          ['City', 'Bilbao'],
          ['Company (optional)', 'Analytical Engines'],
          ['Phone (optional)', '+34 600 000 000'],
        ] as const) {
          await userEvent.type(screen.getByLabelText(label), text);
        }

        await submit();
      });

      afterAll(() => {
        cleanup();
        (saveAddresses as Mock).mockClear();
      });

      it('should send one address', () => {
        expect(readSentFields()).toStrictEqual({
          ...BILBAO_FIELDS,
          isBilledToShippingAddress: 'true',
        });
      });
    });
  });

  describe('having a store that serves only the country of the cart', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderForm({ canChangeCountry: false });
      });

      afterAll(() => {
        cleanup();
      });

      it('should show the country alone', () => {
        expect(screen.getByText('Country:').parentElement?.textContent).toBe(
          'Country: Spain',
        );
        expect(screen.queryByRole('link')).toBeNull();
      });
    });
  });

  describe('having a suggested address', () => {
    describe('when submitted', () => {
      beforeAll(async () => {
        renderForm({ suggestedAddress: CheckoutFixtures.bilbaoAddress });

        await submit();
      });

      afterAll(() => {
        cleanup();
        (saveAddresses as Mock).mockClear();
      });

      it('should say where it comes from', () => {
        expect(screen.getByRole('status').textContent).toBe(
          'This is the last address you used in Spain. Check it before you go on.',
        );
      });

      it('should send it', () => {
        expect(readSentFields()).toStrictEqual({
          ...BILBAO_FIELDS,
          isBilledToShippingAddress: 'true',
        });
      });
    });
  });

  describe('having a country without regions', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderForm({ countryCode: 'PR' });
      });

      afterAll(() => {
        cleanup();
      });

      it('should have no field for a region', () => {
        expect(screen.queryByRole('combobox', { name: 'Region' })).toBeNull();
      });
    });
  });

  describe('having both addresses', () => {
    describe('when submitted', () => {
      beforeAll(async () => {
        renderForm({
          billingAddress: CheckoutFixtures.parisAddress,
          shippingAddress: CheckoutFixtures.bilbaoAddress,
        });

        await submit();
      });

      afterAll(() => {
        cleanup();
        (saveAddresses as Mock).mockClear();
      });

      it('should send both as they were', () => {
        expect(readSentFields()).toStrictEqual({
          ...BILBAO_FIELDS,
          ...PARIS_FIELDS,
        });
      });
    });

    describe('when submitted after the shopper says that they are the same', () => {
      beforeAll(async () => {
        renderForm({
          billingAddress: CheckoutFixtures.parisAddress,
          shippingAddress: CheckoutFixtures.bilbaoAddress,
        });

        await userEvent.click(
          screen.getByLabelText('The billing address is the same'),
        );
        await submit();
      });

      afterAll(() => {
        cleanup();
        (saveAddresses as Mock).mockClear();
      });

      it('should send one address', () => {
        expect(readSentFields()).toStrictEqual({
          ...BILBAO_FIELDS,
          isBilledToShippingAddress: 'true',
        });
      });
    });
  });

  describe('having one address', () => {
    describe('when the shopper says that the billing address is another one', () => {
      beforeAll(async () => {
        renderForm({ shippingAddress: CheckoutFixtures.bilbaoAddress });

        await userEvent.click(
          screen.getByLabelText('The billing address is the same'),
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should ask for it, in any country', () => {
        const billingFields: HTMLElement = screen.getByRole('group', {
          name: 'Billing address',
        });

        expect(
          billingFields.querySelector<HTMLInputElement>(
            'input[name="billing.firstName"]',
          )?.value,
        ).toBe('');
        expect(
          screen.getByRole<HTMLInputElement>('combobox', { name: 'Country' })
            .value,
        ).toBe('Spain');
      });
    });
  });

  describe('having an address that is not enough', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderForm({
          issues: [CheckoutFixtures.incompleteAddressIssue],
          shippingAddress: CheckoutFixtures.bilbaoAddress,
        });
      });

      afterAll(() => {
        cleanup();
      });

      it('should say why right above the button', () => {
        expect(
          screen.getByRole('button', { name: 'Use this address' })
            .previousElementSibling,
        ).toBe(screen.getByRole('alert'));
        expect(screen.getByRole('alert').textContent).toBe(
          CheckoutFixtures.incompleteAddressIssue.message,
        );
      });
    });

    describe('when submitted, and saveAddresses() resolves a failure', () => {
      beforeAll(async () => {
        (saveAddresses as Mock<typeof saveAddresses>).mockResolvedValueOnce({
          failureCode: 'shipping-postal-code-missing',
        });
        renderForm({
          issues: [CheckoutFixtures.incompleteAddressIssue],
          shippingAddress: CheckoutFixtures.bilbaoAddress,
        });

        await submit();
        await screen.findByText(/^Enter the postal code/);
      });

      afterAll(() => {
        cleanup();
        (saveAddresses as Mock).mockClear();
      });

      it('should say only what failed', () => {
        expect(screen.getByRole('alert').textContent).toBe(
          'Enter the postal code of the shipping address, or say that it has none.',
        );
      });
    });
  });

  describe('when submitted, and saveAddresses() resolves a failure', () => {
    beforeAll(async () => {
      (saveAddresses as Mock<typeof saveAddresses>).mockResolvedValueOnce({
        failureCode: 'shipping-region-missing',
      });
      renderForm({
        shippingAddress: {
          ...CheckoutFixtures.bilbaoAddress,
          provinceCode: null,
        },
      });

      await userEvent.clear(screen.getByLabelText('City'));
      await userEvent.type(screen.getByLabelText('City'), 'Getxo');
      await submit();
      await screen.findByRole('alert');
    });

    afterAll(() => {
      cleanup();
      (saveAddresses as Mock).mockClear();
    });

    it('should say what is missing, and keep what was typed', () => {
      expect(screen.getByRole('alert').textContent).toBe(
        'Choose the region of the shipping address.',
      );
      expect(screen.getByLabelText<HTMLInputElement>('City').value).toBe(
        'Getxo',
      );
    });
  });

  describe('when another address is known after the shopper typed a name', () => {
    beforeAll(async () => {
      const { rerender }: RenderResult = renderForm();

      await userEvent.type(screen.getByLabelText('First name'), 'Grace');
      rerender(
        <AddressForm
          {...EMPTY_FORM_PROPS}
          billingAddress={CheckoutFixtures.parisAddress}
          suggestedAddress={CheckoutFixtures.bilbaoAddress}
        />,
      );
    });

    afterAll(() => {
      cleanup();
    });

    it('should have only what the shopper typed', () => {
      expect(readFields()).toStrictEqual({
        cartId: CartFixtures.any.id,
        isBilledToShippingAddress: 'true',
        'shipping.address1': '',
        'shipping.address2': '',
        'shipping.city': '',
        'shipping.company': '',
        'shipping.countryCode': 'ES',
        'shipping.firstName': 'Grace',
        'shipping.lastName': '',
        'shipping.phone': '',
        'shipping.postalCode': '',
      });
    });

    it('should not say that it is an address of another cart', () => {
      expect(screen.queryByRole('status')).toBeNull();
    });
  });

  describe('when the cart changes its country', () => {
    beforeAll(() => {
      const { rerender }: RenderResult = renderForm({
        shippingAddress: {
          ...CheckoutFixtures.bilbaoAddress,
          provinceCode: 'AL',
        },
      });

      rerender(<AddressForm {...EMPTY_FORM_PROPS} countryCode="BR" />);
    });

    afterAll(() => {
      cleanup();
    });

    it('should ask for a region of the new one, although it has one with the same code', () => {
      expect(
        screen.getByRole<HTMLInputElement>('combobox', { name: 'Region' })
          .value,
      ).toBe('');
      expect(screen.getByText('Country:').parentElement?.textContent).toBe(
        'Country: Brazil. Change it in your cart',
      );
    });
  });
});
