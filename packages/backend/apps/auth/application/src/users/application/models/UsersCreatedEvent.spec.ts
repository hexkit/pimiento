import { beforeAll, describe, expect, it } from 'vitest';

import { UsersCreatedEvent } from './UsersCreatedEvent.js';

const USER_ID_FIXTURE: string = '6a920dea-cce7-4360-ab93-1dfe2b7477a2';

describe(UsersCreatedEvent, () => {
  describe('having a user ID list', () => {
    describe('when serialized as JSON', () => {
      let result: unknown;

      beforeAll(() => {
        result = JSON.stringify(new UsersCreatedEvent([USER_ID_FIXTURE]));
      });

      it('should return the ids body', () => {
        expect(result).toBe(`{"ids":["${USER_ID_FIXTURE}"]}`);
      });
    });
  });
});
