import { type PublishedProductVariant } from '@pimiento/backend-http';
import Link from 'next/link';

import { Alert } from '../../common/components/Alert.tsx';
import { FormButton } from '../../common/components/FormButton.tsx';
import { dismissPendingCartItems } from '../actions/dismissPendingCartItems.ts';
import { buildCartCountryAgreement } from '../calculations/buildCartCountryAgreement.ts';
import { describeCartAdditionFailure } from '../calculations/describeCartAdditionFailure.ts';
import { describeCartCountryQuestion } from '../calculations/describeCartCountryQuestion.ts';
import { CART_PATH } from '../data/cartPath.ts';
import { type CartAdditionFailureCode } from '../models/CartAdditionFailureCode.ts';
import { type PendingCartItemReview } from '../models/PendingCartItemReview.ts';
import { PendingCartItemAcceptanceForm } from './PendingCartItemAcceptanceForm.tsx';

interface PendingCartItemNoticeProps {
  /** The one that the failures are about. */
  chosenVariantId: string | undefined;
  failureCodes: readonly CartAdditionFailureCode[];
  review: PendingCartItemReview | undefined;
  variants: readonly PublishedProductVariant[];
}

/** What became of an item that was chosen before the sign-in. */
export function PendingCartItemNotice({
  chosenVariantId,
  failureCodes,
  review,
  variants,
}: PendingCartItemNoticeProps): React.JSX.Element | null {
  if (failureCodes.length === 0 && review === undefined) {
    return null;
  }

  const chosenVariantTitle: string | undefined = findVariantTitle(
    variants,
    chosenVariantId,
  );
  const itemName: string =
    chosenVariantTitle === undefined
      ? 'the variant you chose'
      : `“${chosenVariantTitle}”`;

  return (
    <div className="mx-auto max-w-6xl space-y-4 px-4 pt-10 sm:px-6">
      {failureCodes.map((code: CartAdditionFailureCode): React.JSX.Element => (
        <Alert key={code} tone="error">
          <p>
            {describeCartAdditionFailure(code, itemName)}{' '}
            <Link className="font-semibold underline" href={CART_PATH}>
              See your cart
            </Link>
          </p>
        </Alert>
      ))}
      {review === undefined ? null : (
        <PendingCartItemQuestion review={review} variants={variants} />
      )}
    </div>
  );
}

interface PendingCartItemQuestionProps {
  review: PendingCartItemReview;
  variants: readonly PublishedProductVariant[];
}

function PendingCartItemQuestion({
  review: { item, question },
  variants,
}: PendingCartItemQuestionProps): React.JSX.Element {
  const variantTitle: string =
    findVariantTitle(variants, item.productVariantId) ??
    'a variant that is no longer sold';

  return (
    <section
      aria-label="Item you chose"
      className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-stone-200"
    >
      <p className="font-semibold wrap-anywhere">
        {`You chose ${item.quantity.toString()} × ${variantTitle}. It is not in your cart yet.`}
      </p>
      {question === undefined ? null : (
        <p className="text-sm text-stone-700">
          {describeCartCountryQuestion(question, item.countryCode)}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <PendingCartItemAcceptanceForm
          agreement={buildCartCountryAgreement(question)}
          pendingCartItemId={item.id}
        >
          <FormButton variant="primary">
            {question === undefined
              ? 'Add to cart'
              : 'Change the country and add'}
          </FormButton>
        </PendingCartItemAcceptanceForm>
        <form action={dismissPendingCartItems}>
          <input name="id" type="hidden" value={item.id} />
          <FormButton variant="secondary">
            {question === undefined
              ? 'Do not add it'
              : 'Keep the country and add nothing'}
          </FormButton>
        </form>
      </div>
    </section>
  );
}

function findVariantTitle(
  variants: readonly PublishedProductVariant[],
  variantId: string | undefined,
): string | undefined {
  return variants.find(
    ({ id }: PublishedProductVariant): boolean => id === variantId,
  )?.title;
}
