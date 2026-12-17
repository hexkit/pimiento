import { beforeAll, describe, expect, it } from 'vitest';

import { buildScenarioEmail } from './buildScenarioEmail.js';

describe(buildScenarioEmail, () => {
  describe('having a name with letters and spaces', () => {
    let nameFixture: string;

    beforeAll(() => {
      nameFixture = ' Alice Smith ';
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildScenarioEmail(nameFixture);
      });

      it('should return an email with the name and a unique suffix', () => {
        expect(result).toMatch(
          /^alice-smith-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}@e2e\.pimiento\.test$/,
        );
      });
    });
  });

  describe('having a name longer than 20 characters once normalized', () => {
    let nameFixture: string;

    beforeAll(() => {
      nameFixture = 'Alexandria Ocasio Jones Smith';
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildScenarioEmail(nameFixture);
      });

      it('should return an email with the prefix cut to 20 characters without a trailing hyphen', () => {
        expect(result).toMatch(
          /^alexandria-ocasio-jo-[0-9a-f-]{36}@e2e\.pimiento\.test$/,
        );
      });
    });
  });

  describe('having a name whose cut ends on a hyphen', () => {
    let nameFixture: string;

    beforeAll(() => {
      nameFixture = 'Maria Jose Fernande Lopez';
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildScenarioEmail(nameFixture);
      });

      it('should return an email with the trailing hyphen of the prefix removed', () => {
        expect(result).toMatch(
          /^maria-jose-fernande-[0-9a-f-]{36}@e2e\.pimiento\.test$/,
        );
      });
    });
  });

  describe('having a name without letters or digits', () => {
    let nameFixture: string;

    beforeAll(() => {
      nameFixture = '¡?';
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildScenarioEmail(nameFixture);
      });

      it('should return an email with the fallback prefix', () => {
        expect(result).toMatch(/^shopper-[0-9a-f-]{36}@e2e\.pimiento\.test$/);
      });
    });
  });
});
