import { beforeAll, describe, expect, it } from 'vitest';

import { UuidV4Generator } from './UuidV4Generator.js';

describe(UuidV4Generator, () => {
  let uuidV4Generator: UuidV4Generator;

  beforeAll(() => {
    uuidV4Generator = new UuidV4Generator();
  });

  describe('.generate', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = uuidV4Generator.generate();
      });

      it('should return a uuid v4', () => {
        expect(result).toMatch(
          /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
        );
      });
    });
  });
});
