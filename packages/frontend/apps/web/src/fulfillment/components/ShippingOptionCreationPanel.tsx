import { type Currency, type ShippingProfile } from '@pimiento/backend-http';
import Link from 'next/link';

import { Alert } from '../../common/components/Alert.tsx';
import { buildStoreSectionHref } from '../../stores/calculations/buildStoreSectionHref.ts';
import { type ServiceZoneChoice } from '../models/ServiceZoneChoice.ts';
import { ShippingOptionForm } from './ShippingOptionForm.tsx';

interface ShippingOptionCreationPanelProps {
  currencies: readonly Currency[];
  serviceZoneChoices: readonly ServiceZoneChoice[];
  shippingProfile: ShippingProfile;
}

export function ShippingOptionCreationPanel({
  currencies,
  serviceZoneChoices,
  shippingProfile,
}: ShippingOptionCreationPanelProps): React.JSX.Element {
  if (currencies.length === 0) {
    return (
      <Alert tone="info">
        <p>
          A shipping option needs a price, and there are no currencies yet. An
          admin can add one in{' '}
          <Link className="font-semibold underline" href="/admin/currencies">
            Currencies
          </Link>
          .
        </p>
      </Alert>
    );
  }

  if (serviceZoneChoices.length === 0) {
    return (
      <Alert tone="info">
        <p>
          A shipping option delivers to a service zone.{' '}
          <Link
            className="font-semibold underline"
            href={buildStoreSectionHref(
              shippingProfile.storeId,
              'fulfillment-sets',
            )}
          >
            Add one to a fulfillment set
          </Link>{' '}
          first.
        </p>
      </Alert>
    );
  }

  return (
    <ShippingOptionForm
      currencies={currencies}
      serviceZoneChoices={serviceZoneChoices}
      shippingProfile={shippingProfile}
    />
  );
}
