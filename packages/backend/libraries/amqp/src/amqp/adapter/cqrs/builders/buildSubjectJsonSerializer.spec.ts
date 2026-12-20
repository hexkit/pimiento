import { beforeAll, describe, expect, it } from 'vitest';

import {
  type Amqp1Dot0Message,
  type Amqp1Dot0Serializer,
} from '@inversifyjs/framework-cqrs-amqp/v1Dot0';

import { buildSubjectJsonSerializer } from './buildSubjectJsonSerializer.js';

const SUBJECT_FIXTURE: string = 'auth.users.deleted';
const UUID_PATTERN: RegExp =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

class MessageFixture {
  constructor(public readonly ids: readonly string[]) {}
}

describe(buildSubjectJsonSerializer, () => {
  describe('having a subject', () => {
    describe('when called, and the serializer serializes a message twice', () => {
      let firstResult: Amqp1Dot0Message;
      let secondResult: Amqp1Dot0Message;

      beforeAll(() => {
        const serializer: Amqp1Dot0Serializer =
          buildSubjectJsonSerializer(SUBJECT_FIXTURE);

        firstResult = serializer.serialize(
          new MessageFixture(['6a920dea-cce7-4360-ab93-1dfe2b7477a2']),
        );
        secondResult = serializer.serialize(new MessageFixture([]));
      });

      it('should return a JSON data body', () => {
        expect(firstResult.body).toStrictEqual({
          kind: 'data',
          sections: [
            Buffer.from(
              '{"ids":["6a920dea-cce7-4360-ab93-1dfe2b7477a2"]}',
              'utf8',
            ),
          ],
        });
      });

      it('should return a durable header', () => {
        expect(firstResult.header).toStrictEqual({ durable: true });
      });

      it('should return the content type, a message id, and the subject', () => {
        expect(firstResult.properties).toStrictEqual({
          contentType: 'application/json',
          messageId: expect.stringMatching(UUID_PATTERN),
          subject: SUBJECT_FIXTURE,
        });
      });

      it('should return a new message id for each message', () => {
        expect(secondResult.properties?.messageId).not.toBe(
          firstResult.properties?.messageId,
        );
      });
    });
  });
});
