import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('next/navigation'), () => ({
  useRouter: vitest.fn(),
}));
vitest.mock(import('../api/suggestProducts.ts'), () => ({
  suggestProducts: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';
import { type UserEvent, userEvent } from '@testing-library/user-event';
import { useRouter } from 'next/navigation';

import { WebEnvironmentFixtures } from '../../environment/fixtures/WebEnvironmentFixtures.ts';
import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { suggestProducts } from '../api/suggestProducts.ts';
import { SearchFixtures } from '../fixtures/SearchFixtures.ts';
import { SearchCombobox } from './SearchCombobox.tsx';

const HTTP_API_URL_FIXTURE: string =
  WebEnvironmentFixtures.any.publicHttpApiUrl;

interface RenderedCombobox {
  pushMock: Mock;
  user: UserEvent;
}

function renderCombobox(): RenderedCombobox {
  const pushMock: Mock = vitest.fn();

  (useRouter as Mock).mockReturnValue({ push: pushMock });
  (suggestProducts as Mock<typeof suggestProducts>).mockResolvedValue({
    isSuccess: true,
    value: [
      SearchFixtures.anyProduct,
      SearchFixtures.withRequiredFieldsOnlyProduct,
    ],
  });
  render(<SearchCombobox httpApiUrl={HTTP_API_URL_FIXTURE} initialText="" />);

  return { pushMock, user: userEvent.setup() };
}

async function typeText(user: UserEvent, text: string): Promise<void> {
  await user.type(screen.getByRole('combobox'), text);
  await screen.findAllByRole('option');
}

describe(SearchCombobox, () => {
  describe('when a text is typed', () => {
    beforeAll(async () => {
      const { user }: RenderedCombobox = renderCombobox();

      await typeText(user, 'shirt');
    });

    afterAll(() => {
      cleanup();
      vitest.resetAllMocks();
    });

    it('should call suggestProducts() with the text', () => {
      expect(suggestProducts).toHaveBeenCalledExactlyOnceWith(
        HTTP_API_URL_FIXTURE,
        'shirt',
      );
    });

    it('should render the suggestions with their store and price', () => {
      expect(
        screen
          .getAllByRole('option')
          .map((option: HTMLElement): string | null => option.textContent),
      ).toStrictEqual([
        'Linen shirtPimiento Market€19.99',
        'Gift boxPimiento Market',
      ]);
      expect(screen.getByRole('combobox').getAttribute('aria-expanded')).toBe(
        'true',
      );
    });
  });

  describe('when a text is typed, and suggestProducts() resolves a failure', () => {
    let pushMock: Mock;

    beforeAll(async () => {
      const rendered: RenderedCombobox = renderCombobox();

      ({ pushMock } = rendered);
      (suggestProducts as Mock<typeof suggestProducts>).mockResolvedValue(
        HttpApiResultFixtures.anyFailure,
      );

      await rendered.user.type(screen.getByRole('combobox'), 'shirt');
      await vitest.waitUntil(
        (): boolean => (suggestProducts as Mock).mock.calls.length === 1,
      );
      await rendered.user.keyboard('{Enter}');
    });

    afterAll(() => {
      cleanup();
      vitest.resetAllMocks();
    });

    it('should render no suggestions', () => {
      expect(screen.queryAllByRole('option')).toStrictEqual([]);
    });

    it('should still go to the results', () => {
      expect(pushMock).toHaveBeenCalledExactlyOnceWith('/search?q=shirt');
    });
  });

  describe.each<[string, string, string]>([
    ['Enter is pressed', '{Enter}', '/search?q=shirt'],
    [
      'the second suggestion is chosen with the keyboard',
      '{ArrowDown}{ArrowDown}{ArrowDown}{Enter}',
      '/search?q=Gift+box',
    ],
    [
      'the keyboard goes back to the text',
      '{ArrowDown}{ArrowUp}{ArrowUp}{Enter}',
      '/search?q=shirt',
    ],
  ])(
    'when a text is typed, and %s',
    (_: string, keys: string, expected: string) => {
      let pushMock: Mock;

      beforeAll(async () => {
        const rendered: RenderedCombobox = renderCombobox();

        ({ pushMock } = rendered);
        await typeText(rendered.user, 'shirt');
        await rendered.user.keyboard(keys);
      });

      afterAll(() => {
        cleanup();
        vitest.resetAllMocks();
      });

      it('should go to the results', () => {
        expect(pushMock).toHaveBeenCalledExactlyOnceWith(expected);
      });

      it('should hide the suggestions', () => {
        expect(screen.queryAllByRole('option')).toStrictEqual([]);
      });
    },
  );

  describe('when the text changes, and Enter is pressed after ArrowDown before the new suggestions arrive', () => {
    let activeDescendant: string | null;
    let pushMock: Mock;

    beforeAll(async () => {
      const rendered: RenderedCombobox = renderCombobox();

      ({ pushMock } = rendered);
      await typeText(rendered.user, 'shirt');
      await rendered.user.keyboard(' blue{ArrowDown}');

      activeDescendant = screen
        .getByRole('combobox')
        .getAttribute('aria-activedescendant');

      await rendered.user.keyboard('{Enter}');
    });

    afterAll(() => {
      cleanup();
      vitest.resetAllMocks();
    });

    it('should not highlight a suggestion of the former text', () => {
      expect(activeDescendant).toBeNull();
    });

    it('should go to the results of the typed text', () => {
      expect(pushMock).toHaveBeenCalledExactlyOnceWith('/search?q=shirt+blue');
    });
  });

  describe('when a text is typed, and a suggestion is clicked', () => {
    let pushMock: Mock;

    beforeAll(async () => {
      const rendered: RenderedCombobox = renderCombobox();

      ({ pushMock } = rendered);
      await typeText(rendered.user, 'shirt');
      await rendered.user.click(
        screen.getByRole('option', { name: /Linen shirt/ }),
      );
    });

    afterAll(() => {
      cleanup();
      vitest.resetAllMocks();
    });

    it('should go to the results of its title', () => {
      expect(pushMock).toHaveBeenCalledExactlyOnceWith('/search?q=Linen+shirt');
    });
  });

  describe.each<[string, string]>([
    ['Escape is pressed', '{Escape}'],
    ['the focus leaves', '{Tab}'],
  ])('when a text is typed, and %s', (_: string, keys: string) => {
    beforeAll(async () => {
      const { user }: RenderedCombobox = renderCombobox();

      await typeText(user, 'shirt');
      await user.keyboard(keys);
    });

    afterAll(() => {
      cleanup();
      vitest.resetAllMocks();
    });

    it('should hide the suggestions', () => {
      expect(screen.queryAllByRole('option')).toStrictEqual([]);
      expect(screen.getByRole('combobox').getAttribute('aria-expanded')).toBe(
        'false',
      );
    });
  });
});
