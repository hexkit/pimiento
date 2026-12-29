import { beforeAll, describe, expect, it } from 'vitest';

import {
  type Amqp1Dot0Message,
  type Amqp1Dot0MessageBody,
} from '@inversifyjs/framework-cqrs-amqp/v1Dot0';

import { type TaxClassesEventBody } from '../models/TaxClassesEventBody.js';
import { parseTaxClassesEventBody } from './parseTaxClassesEventBody.js';

const TAX_CLASS_ID_FIXTURE: string = '6a920dea-cce7-4360-ab93-1dfe2b7477a2';

function buildDataBody(...texts: string[]): Amqp1Dot0MessageBody {
  return {
    kind: 'data',
    sections: texts.map((text: string): Uint8Array =>
      Buffer.from(text, 'utf8'),
    ),
  };
}

describe(parseTaxClassesEventBody, () => {
  describe.each<
    [string, Amqp1Dot0MessageBody, TaxClassesEventBody | undefined]
  >([
    [
      'a JSON body with identifiers',
      buildDataBody(`{"ids":["${TAX_CLASS_ID_FIXTURE}"]}`),
      { ids: [TAX_CLASS_ID_FIXTURE] },
    ],
    [
      'a JSON body split over two data sections',
      buildDataBody('{"ids":', `["${TAX_CLASS_ID_FIXTURE}"]}`),
      { ids: [TAX_CLASS_ID_FIXTURE] },
    ],
    [
      'a JSON body with no identifiers',
      buildDataBody('{"ids":[]}'),
      { ids: [] },
    ],
    ['a JSON body without ids', buildDataBody('{}'), undefined],
    [
      'a JSON body with an extra property',
      buildDataBody(`{"ids":["${TAX_CLASS_ID_FIXTURE}"],"extra":true}`),
      undefined,
    ],
    [
      'a JSON body with a non-string entry',
      buildDataBody('{"ids":[1]}'),
      undefined,
    ],
    ['a JSON array', buildDataBody('[]'), undefined],
    ['a body that is not JSON', buildDataBody('ids'), undefined],
    [
      'a body that is not UTF-8',
      { kind: 'data', sections: [new Uint8Array([0xff, 0xfe])] },
      undefined,
    ],
    [
      'a value body',
      { kind: 'value', value: `{"ids":["${TAX_CLASS_ID_FIXTURE}"]}` },
      undefined,
    ],
  ])(
    'having %s',
    (
      _: string,
      bodyFixture: Amqp1Dot0MessageBody,
      expected: TaxClassesEventBody | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          const messageFixture: Amqp1Dot0Message = { body: bodyFixture };

          result = parseTaxClassesEventBody(messageFixture);
        });

        it('should return the body', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
