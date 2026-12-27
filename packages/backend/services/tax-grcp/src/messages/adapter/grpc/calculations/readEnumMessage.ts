import { requireField } from './requireField.js';

export function readEnumMessage<TValue extends string, TMessage>(
  messages: Readonly<Record<TValue, TMessage>>,
  message: TMessage,
): TValue {
  return requireField(
    (Object.keys(messages) as TValue[]).find(
      (value: TValue): boolean => messages[value] === message,
    ),
  );
}
