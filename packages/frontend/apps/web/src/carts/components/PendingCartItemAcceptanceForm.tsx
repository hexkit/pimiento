'use client';

import { useRouter } from 'next/navigation';

import { useIsHydrated } from '../../common/components/useIsHydrated.ts';
import { acceptPendingCartItem } from '../actions/acceptPendingCartItem.ts';
import { type CartCountryAgreement } from '../models/CartCountryAgreement.ts';

interface PendingCartItemAcceptanceFormProps {
  agreement: CartCountryAgreement;
  children: React.ReactNode;
  pendingCartItemId: string;
}

/**
 * Disabled until the page can show that it was pressed. React would keep every
 * earlier press and run them all, and the last answer would hide the others.
 */
export function PendingCartItemAcceptanceForm({
  agreement,
  children,
  pendingCartItemId,
}: PendingCartItemAcceptanceFormProps): React.JSX.Element {
  const isHydrated: boolean = useIsHydrated();
  const router: ReturnType<typeof useRouter> = useRouter();

  async function accept(formData: FormData): Promise<void> {
    router.push(await acceptPendingCartItem(formData));
  }

  return (
    <form action={accept}>
      <input name="id" type="hidden" value={pendingCartItemId} />
      <input name="agreement" type="hidden" value={agreement} />
      <fieldset disabled={!isHydrated}>{children}</fieldset>
    </form>
  );
}
