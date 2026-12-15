import { beforeAll, describe, expect, it } from 'vitest';

import { escapeHtml } from './escapeHtml.js';

describe(escapeHtml, () => {
  describe.each<[string, string, string]>([
    ['a double quote', 'a"b', 'a&quot;b'],
    ['an ampersand', 'a&b', 'a&amp;b'],
    ['a single quote', "a'b", 'a&#39;b'],
    ['a less-than sign', 'a<b', 'a&lt;b'],
    ['a greater-than sign', 'a>b', 'a&gt;b'],
    [
      'every special character',
      `<a href="x">'&'</a>`,
      '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;',
    ],
    [
      'no special character',
      'https://app.example.com/reset',
      'https://app.example.com/reset',
    ],
  ])(
    'having a value with %s',
    (_: string, valueFixture: string, expected: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = escapeHtml(valueFixture);
        });

        it('should return the escaped value', () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
