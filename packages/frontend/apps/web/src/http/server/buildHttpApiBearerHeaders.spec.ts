import { beforeAll, describe, expect, it } from 'vitest';

import { buildHttpApiBearerHeaders } from './buildHttpApiBearerHeaders.ts';

describe(buildHttpApiBearerHeaders, () => {
  describe('having an access token', () => {
    let accessTokenFixture: string;

    beforeAll(() => {
      accessTokenFixture = 'Xt4Lq9Wm2Zr7Bn0Kc5Vy8Hd3Fs6Gj1Pa-Ue_Io4Np7R';
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpApiBearerHeaders(accessTokenFixture);
      });

      it('should return an Authorization Bearer header', () => {
        expect(result).toStrictEqual({
          Authorization: `Bearer ${accessTokenFixture}`,
        });
      });
    });
  });
});
