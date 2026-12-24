import { describe, expect, it } from 'vitest';

import { type SelectChoice } from '../../common/models/SelectChoice.ts';
import { currencyDecimalDigitChoices } from './currencyDecimalDigitChoices.ts';

describe('currency decimal digit choices', () => {
  it('should offer 0 to 8 decimal digits', () => {
    expect(
      currencyDecimalDigitChoices.map(
        (choice: SelectChoice): string => choice.value,
      ),
    ).toStrictEqual(['0', '1', '2', '3', '4', '5', '6', '7', '8']);
  });
});
