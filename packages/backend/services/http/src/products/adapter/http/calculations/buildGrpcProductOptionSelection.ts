import { type ProductOptionSelectionCreation } from '@pimiento/backend-http';
import { type SetProductOptionSelection } from '@pimiento/backend-product-grpc';

export function buildGrpcProductOptionSelection(
  optionSelection: ProductOptionSelectionCreation,
): SetProductOptionSelection {
  if ('optionId' in optionSelection) {
    return {
      selection: {
        $case: 'existing',
        existing: {
          optionId: optionSelection.optionId,
          valueIds: optionSelection.valueIds,
        },
      },
    };
  }

  return {
    selection: {
      $case: 'exclusive',
      exclusive: {
        title: optionSelection.title,
        values: optionSelection.values,
      },
    },
  };
}
