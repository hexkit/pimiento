import { FormButton } from '../../common/components/FormButton.tsx';
import { dismissPendingCartItems } from '../actions/dismissPendingCartItems.ts';
import { type PendingCartItem } from '../models/PendingCartItem.ts';
import { PendingCartItemAcceptanceForm } from './PendingCartItemAcceptanceForm.tsx';

interface WaitingCartItemsNoticeProps {
  items: readonly PendingCartItem[];
}

/** What the shopper chose before the sign-in and is not settled yet. */
export function WaitingCartItemsNotice({
  items,
}: WaitingCartItemsNoticeProps): React.JSX.Element | null {
  const [firstItem] = items;

  if (firstItem === undefined) {
    return null;
  }

  const isOnlyOne: boolean = items.length === 1;

  return (
    <section
      aria-label="Items you chose"
      className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-stone-200"
    >
      <p className="font-semibold">
        {isOnlyOne
          ? '1 more item you chose is not in your cart yet.'
          : `${items.length.toString()} more items you chose are not in your cart yet.`}
      </p>
      <div className="flex flex-wrap gap-2">
        <PendingCartItemAcceptanceForm
          agreement="none"
          pendingCartItemId={firstItem.id}
        >
          <FormButton variant="primary">
            {isOnlyOne ? 'Add it' : 'Add them'}
          </FormButton>
        </PendingCartItemAcceptanceForm>
        <form action={dismissPendingCartItems}>
          {items.map(({ id }: PendingCartItem): React.JSX.Element => (
            <input key={id} name="id" type="hidden" value={id} />
          ))}
          <FormButton variant="secondary">
            {isOnlyOne ? 'Do not add it' : 'Do not add them'}
          </FormButton>
        </form>
      </div>
    </section>
  );
}
