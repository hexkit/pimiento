import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type Amqp1Dot0Message } from '@inversifyjs/framework-cqrs-amqp/v1Dot0';
import {
  USERS_CREATED_SUBJECT,
  USERS_DELETED_SUBJECT,
} from '@pimiento/backend-auth-user-events';
import { type UserEntityRefInputPort } from '@pimiento/backend-store-application';

import { UsersCreatedMessage } from '../models/UsersCreatedMessage.js';
import { UsersDeletedMessage } from '../models/UsersDeletedMessage.js';
import { UsersCreatedAmqpHandler } from './UsersCreatedAmqpHandler.js';
import { UsersDeletedAmqpHandler } from './UsersDeletedAmqpHandler.js';

const USER_ID_FIXTURE: string = '6a920dea-cce7-4360-ab93-1dfe2b7477a2';

function buildMessage(
  subject: string | undefined,
  body: string,
): Amqp1Dot0Message {
  return {
    body: { kind: 'data', sections: [Buffer.from(body, 'utf8')] },
    properties: subject === undefined ? {} : { subject },
  } as unknown as Amqp1Dot0Message;
}

interface HandlerCase {
  inputPortMethod: 'addMany' | 'removeMany';
  messageType: typeof UsersCreatedMessage | typeof UsersDeletedMessage;
  name: string;
  otherSubject: string;
  subject: string;
  build: (
    userEntityRefInputPort: UserEntityRefInputPort,
  ) => UsersCreatedAmqpHandler | UsersDeletedAmqpHandler;
}

describe.each<[string, HandlerCase]>([
  [
    UsersCreatedAmqpHandler.name,
    {
      build: (userEntityRefInputPort: UserEntityRefInputPort) =>
        new UsersCreatedAmqpHandler(userEntityRefInputPort),
      inputPortMethod: 'addMany',
      messageType: UsersCreatedMessage,
      name: 'UsersCreatedMessage',
      otherSubject: USERS_DELETED_SUBJECT,
      subject: USERS_CREATED_SUBJECT,
    },
  ],
  [
    UsersDeletedAmqpHandler.name,
    {
      build: (userEntityRefInputPort: UserEntityRefInputPort) =>
        new UsersDeletedAmqpHandler(userEntityRefInputPort),
      inputPortMethod: 'removeMany',
      messageType: UsersDeletedMessage,
      name: 'UsersDeletedMessage',
      otherSubject: USERS_CREATED_SUBJECT,
      subject: USERS_DELETED_SUBJECT,
    },
  ],
])('%s', (_: string, handlerCase: HandlerCase) => {
  let handler: UsersCreatedAmqpHandler | UsersDeletedAmqpHandler;
  let userEntityRefInputPortMock: Mocked<
    Pick<UserEntityRefInputPort, 'addMany' | 'removeMany'>
  >;

  beforeAll(() => {
    userEntityRefInputPortMock = {
      addMany: vitest.fn(),
      removeMany: vitest.fn(),
    };

    handler = handlerCase.build(
      userEntityRefInputPortMock as Partial<
        Mocked<UserEntityRefInputPort>
      > as Mocked<UserEntityRefInputPort>,
    );
  });

  describe('.deserialize', () => {
    describe('having a message with its subject and a valid body', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = handler.deserialize(
            buildMessage(
              handlerCase.subject,
              JSON.stringify({ ids: [USER_ID_FIXTURE] }),
            ),
          );
        });

        it(`should return a ${handlerCase.name} with the ids`, () => {
          expect(result).toStrictEqual(
            new handlerCase.messageType([USER_ID_FIXTURE]),
          );
        });
      });
    });

    describe.each<[string, Amqp1Dot0Message]>([
      [
        'the other users event subject',
        buildMessage(
          handlerCase.otherSubject,
          JSON.stringify({ ids: [USER_ID_FIXTURE] }),
        ),
      ],
      [
        'an unknown subject',
        buildMessage(
          'auth.users.renamed',
          JSON.stringify({ ids: [USER_ID_FIXTURE] }),
        ),
      ],
      [
        'no subject',
        buildMessage(undefined, JSON.stringify({ ids: [USER_ID_FIXTURE] })),
      ],
      [
        'its subject and a malformed body',
        buildMessage(handlerCase.subject, '{'),
      ],
    ])('having a message with %s', (_: string, message: Amqp1Dot0Message) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = handler.deserialize(message);
        });

        it('should decline it', () => {
          expect(result).toBeUndefined();
        });
      });
    });
  });

  describe('.handle', () => {
    describe('having a message', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          userEntityRefInputPortMock[
            handlerCase.inputPortMethod
          ].mockResolvedValueOnce(undefined);

          result = await handler.handle(
            new handlerCase.messageType([USER_ID_FIXTURE]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it(`should call userEntityRefInputPort.${handlerCase.inputPortMethod}() with the ids`, () => {
          expect(
            userEntityRefInputPortMock[handlerCase.inputPortMethod],
          ).toHaveBeenCalledExactlyOnceWith([USER_ID_FIXTURE]);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe(`when called, and userEntityRefInputPort.${handlerCase.inputPortMethod}() rejects`, () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('database down');

          userEntityRefInputPortMock[
            handlerCase.inputPortMethod
          ].mockRejectedValueOnce(errorFixture);

          try {
            await handler.handle(
              new handlerCase.messageType([USER_ID_FIXTURE]),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw the error, so the transport releases the message', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });
});
