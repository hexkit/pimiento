import { beforeAll, describe, expect, it } from 'vitest';

import { ScenarioResources } from './ScenarioResources.js';

interface ResourceMapFixture {
  shopper: { email: string };
  shopperMail: { id: string };
}

describe(ScenarioResources, () => {
  describe('.find', () => {
    describe('having a recorded resource', () => {
      let scenarioResources: ScenarioResources<ResourceMapFixture>;

      beforeAll(() => {
        scenarioResources = new ScenarioResources();

        scenarioResources.record('shopper', 'Alice', {
          email: 'alice@e2e.pimiento.test',
        });
      });

      describe('when called with its kind and alias', () => {
        let result: unknown;

        beforeAll(() => {
          result = scenarioResources.find('shopper', 'Alice');
        });

        it('should return the resource', () => {
          expect(result).toStrictEqual({ email: 'alice@e2e.pimiento.test' });
        });
      });

      describe('when called with another alias', () => {
        let result: unknown;

        beforeAll(() => {
          result = scenarioResources.find('shopper', 'Bob');
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });
  });

  describe('.list', () => {
    describe('having resources of several kinds', () => {
      let scenarioResources: ScenarioResources<ResourceMapFixture>;

      beforeAll(() => {
        scenarioResources = new ScenarioResources();

        scenarioResources.record('shopper', 'Alice', {
          email: 'alice@e2e.pimiento.test',
        });
        scenarioResources.record('shopperMail', 'Alice', { id: 'mail-id' });
        scenarioResources.record('shopper', 'Bob', {
          email: 'bob@e2e.pimiento.test',
        });
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = scenarioResources.list('shopper');
        });

        it('should return the resources of that kind', () => {
          expect(result).toStrictEqual([
            { email: 'alice@e2e.pimiento.test' },
            { email: 'bob@e2e.pimiento.test' },
          ]);
        });
      });
    });
  });

  describe('.require', () => {
    describe('having a recorded resource', () => {
      let scenarioResources: ScenarioResources<ResourceMapFixture>;

      beforeAll(() => {
        scenarioResources = new ScenarioResources();

        scenarioResources.record('shopper', 'Alice', {
          email: 'alice@e2e.pimiento.test',
        });
      });

      describe('when called with its kind and alias', () => {
        let result: unknown;

        beforeAll(() => {
          result = scenarioResources.require('shopper', 'Alice');
        });

        it('should return the resource', () => {
          expect(result).toStrictEqual({ email: 'alice@e2e.pimiento.test' });
        });
      });

      describe('when called with another alias', () => {
        let result: unknown;

        beforeAll(() => {
          try {
            scenarioResources.require('shopper', 'Bob');
          } catch (error: unknown) {
            result = error;
          }
        });

        it('should throw an Error', () => {
          const expected: Partial<Error> = {
            message: 'No shopper was recorded for "Bob"',
          };

          expect(result).toBeInstanceOf(Error);
          expect(result).toStrictEqual(expect.objectContaining(expected));
        });
      });
    });
  });

  describe('.toJSON', () => {
    describe('having a recorded resource', () => {
      let scenarioResources: ScenarioResources<ResourceMapFixture>;

      beforeAll(() => {
        scenarioResources = new ScenarioResources();

        scenarioResources.record('shopper', 'Alice', {
          email: 'alice@e2e.pimiento.test',
        });
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = scenarioResources.toJSON();
        });

        it('should return the resources by key', () => {
          expect(result).toStrictEqual({
            'shopper Alice': { email: 'alice@e2e.pimiento.test' },
          });
        });
      });
    });
  });
});
