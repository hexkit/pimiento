import {
  type TaxAttributeValue,
  TaxAttributeValueType,
  type TaxAttributes,
} from '@pimiento/backend-tax-application';
import { type TaxAttributeValue as TaxAttributeValueMessage } from '@pimiento/backend-tax-grpc';

import { requireField } from '../../../../messages/adapter/grpc/calculations/requireField.js';

function readTaxAttributeValue(
  message: TaxAttributeValueMessage,
): TaxAttributeValue {
  const value: NonNullable<TaxAttributeValueMessage['value']> = requireField(
    message.value,
  );

  switch (value.$case) {
    case 'flag':
      return { type: TaxAttributeValueType.flag, value: value.flag };
    case 'number':
      return { type: TaxAttributeValueType.number, value: value.number };
    case 'text':
      return { type: TaxAttributeValueType.text, value: value.text };
  }
}

export function readTaxAttributes(
  messageByKey: Readonly<Record<string, TaxAttributeValueMessage>>,
): TaxAttributes {
  return new Map<string, TaxAttributeValue>(
    Object.entries(messageByKey).map(
      ([key, message]: [string, TaxAttributeValueMessage]): [
        string,
        TaxAttributeValue,
      ] => [key, readTaxAttributeValue(message)],
    ),
  );
}
