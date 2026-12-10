import { beforeAll, describe, expect, it } from 'vitest';

import { CurrencyService } from './CurrencyService.js';

describe(CurrencyService, () => {
  let currencyService: CurrencyService;

  beforeAll(() => {
    currencyService = new CurrencyService();
  });

  describe('.isValidCode', () => {
    describe('having a code of one lowercase letter', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = currencyService.isValidCode('a');
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });

    describe('having a lowercase code', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = currencyService.isValidCode('usd');
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });

    describe('having a code of 32 lowercase letters', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = currencyService.isValidCode('a'.repeat(32));
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });

    describe('having an empty code', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = currencyService.isValidCode('');
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a space', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = currencyService.isValidCode(' ');
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a code with a space', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = currencyService.isValidCode('us d');
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having an uppercase letter', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = currencyService.isValidCode('A');
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having an uppercase code', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = currencyService.isValidCode('USD');
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a digit', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = currencyService.isValidCode('1');
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a code with a digit', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = currencyService.isValidCode('usd1');
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having another non-letter', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = currencyService.isValidCode('-');
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a code with another non-letter', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = currencyService.isValidCode('us-d');
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a code of 2693 lowercase letters', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = currencyService.isValidCode('a'.repeat(2693));
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });
  });

  describe('.isValidDecimalDigits', () => {
    describe('having zero decimal digits', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = currencyService.isValidDecimalDigits(0);
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });

    describe('having the maximum decimal digit count', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = currencyService.isValidDecimalDigits(8);
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });

    describe('having a decimal digit count above the maximum', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = currencyService.isValidDecimalDigits(9);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a negative decimal digit count', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = currencyService.isValidDecimalDigits(-1);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a fractional decimal digit count', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = currencyService.isValidDecimalDigits(1.5);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });
  });
});
