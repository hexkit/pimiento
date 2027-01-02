import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { type GeoOption } from '../models/GeoOption.ts';
import { GeoOptionSelect } from './GeoOptionSelect.tsx';

type OnChange = (codes: readonly string[]) => void;

const EMPTY_TEXT_FIXTURE: string = 'No country matches that name or code.';
const LABEL_FIXTURE: string = 'Country';
const NAME_FIXTURE: string = 'countryCode';

const OPTIONS_FIXTURE: readonly GeoOption[] = [
  { code: 'FR', hint: 'FR', label: 'France' },
  { code: 'PT', hint: 'PT', label: 'Portugal' },
  { code: 'ES', hint: 'ES', label: 'Spain' },
];

/** As many as the largest countries have regions. */
const MANY_OPTIONS_FIXTURE: readonly GeoOption[] = Array.from(
  { length: 250 },
  (_: unknown, index: number): GeoOption => ({
    code: index.toString(),
    hint: index.toString(),
    label: `Region ${index.toString()}`,
  }),
);

interface GeoOptionSelectFixtureProps {
  disabled?: boolean;
  multiple: boolean;
  onChange: OnChange;
  options?: readonly GeoOption[];
  value: readonly string[];
}

function renderSelect({
  disabled,
  multiple,
  onChange,
  options = OPTIONS_FIXTURE,
  value,
}: GeoOptionSelectFixtureProps): void {
  render(
    <GeoOptionSelect
      {...(disabled === undefined ? {} : { disabled })}
      emptyText={EMPTY_TEXT_FIXTURE}
      hint="Search by name or code."
      label={LABEL_FIXTURE}
      multiple={multiple}
      name={NAME_FIXTURE}
      onChange={onChange}
      options={options}
      placeholder="Search"
      value={value}
    />,
  );
}

function readOptionLabels(): (string | null)[] {
  return screen
    .getAllByRole('option')
    .map(
      (option: HTMLElement): string | null =>
        option.querySelector('span > span')?.textContent ?? null,
    );
}

function readHiddenValues(): string[] {
  return [
    ...document.body.querySelectorAll<HTMLInputElement>(
      `input[type="hidden"][name="${NAME_FIXTURE}"]`,
    ),
  ].map((input: HTMLInputElement): string => input.value);
}

describe(GeoOptionSelect, () => {
  let onChangeMock: Mock<OnChange>;

  beforeAll(() => {
    onChangeMock = vitest.fn<OnChange>();
  });

  describe('having single mode and no value', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderSelect({ multiple: false, onChange: onChangeMock, value: [] });
      });

      afterAll(() => {
        cleanup();
      });

      it('should label a closed combobox', () => {
        const combobox: HTMLElement = screen.getByRole('combobox', {
          name: LABEL_FIXTURE,
        });

        expect(combobox.getAttribute('aria-expanded')).toBe('false');
        expect(screen.queryByRole('listbox')).toBeNull();
      });

      it('should render no hidden input', () => {
        expect(readHiddenValues()).toStrictEqual([]);
      });
    });

    describe('when text is typed', () => {
      beforeAll(async () => {
        renderSelect({ multiple: false, onChange: onChangeMock, value: [] });

        await userEvent.type(
          screen.getByRole('combobox', { name: LABEL_FIXTURE }),
          'port',
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should list only the matching options', () => {
        expect(
          screen
            .getByRole('combobox', { name: LABEL_FIXTURE })
            .getAttribute('aria-expanded'),
        ).toBe('true');
        expect(readOptionLabels()).toStrictEqual(['Portugal']);
      });
    });

    describe('when text matching no option is typed', () => {
      beforeAll(async () => {
        renderSelect({ multiple: false, onChange: onChangeMock, value: [] });

        await userEvent.type(
          screen.getByRole('combobox', { name: LABEL_FIXTURE }),
          'Atlantis',
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should render the empty text', () => {
        expect(screen.queryAllByRole('option')).toStrictEqual([]);
        expect(screen.getByText(EMPTY_TEXT_FIXTURE)).toBeDefined();
      });
    });

    describe('when an option is clicked', () => {
      beforeAll(async () => {
        renderSelect({ multiple: false, onChange: onChangeMock, value: [] });

        await userEvent.click(
          screen.getByRole('combobox', { name: LABEL_FIXTURE }),
        );
        await userEvent.click(screen.getByRole('option', { name: /Spain/ }));
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should call onChange() with the option code', () => {
        expect(onChangeMock).toHaveBeenCalledExactlyOnceWith(['ES']);
      });

      it('should close the options', () => {
        expect(screen.queryByRole('listbox')).toBeNull();
      });
    });

    describe('when ArrowDown and Enter are pressed', () => {
      beforeAll(async () => {
        renderSelect({ multiple: false, onChange: onChangeMock, value: [] });

        await userEvent.click(
          screen.getByRole('combobox', { name: LABEL_FIXTURE }),
        );
        await userEvent.keyboard('{ArrowDown}{Enter}');
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should call onChange() with the second option code', () => {
        expect(onChangeMock).toHaveBeenCalledExactlyOnceWith(['PT']);
      });
    });

    describe('when Escape is pressed', () => {
      beforeAll(async () => {
        renderSelect({ multiple: false, onChange: onChangeMock, value: [] });

        await userEvent.type(
          screen.getByRole('combobox', { name: LABEL_FIXTURE }),
          'Sp',
        );
        await userEvent.keyboard('{Escape}');
      });

      afterAll(() => {
        cleanup();
      });

      it('should close the options and clear the text', () => {
        const combobox: HTMLInputElement = screen.getByRole<HTMLInputElement>(
          'combobox',
          { name: LABEL_FIXTURE },
        );

        expect(screen.queryByRole('listbox')).toBeNull();
        expect(combobox.getAttribute('aria-expanded')).toBe('false');
        expect(combobox.value).toBe('');
        expect(onChangeMock).not.toHaveBeenCalled();
      });
    });
  });

  describe('having many options', () => {
    describe('when the combobox is clicked', () => {
      beforeAll(async () => {
        renderSelect({
          multiple: false,
          onChange: onChangeMock,
          options: MANY_OPTIONS_FIXTURE,
          value: [],
        });

        await userEvent.click(
          screen.getByRole('combobox', { name: LABEL_FIXTURE }),
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should list every option', () => {
        expect(readOptionLabels()).toStrictEqual(
          MANY_OPTIONS_FIXTURE.map(({ label }: GeoOption): string => label),
        );
      });
    });
  });

  describe('having single mode and a value', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderSelect({
          multiple: false,
          onChange: onChangeMock,
          value: ['ES'],
        });
      });

      afterAll(() => {
        cleanup();
      });

      it('should show the chosen option label', () => {
        expect(
          screen.getByRole<HTMLInputElement>('combobox', {
            name: LABEL_FIXTURE,
          }).value,
        ).toBe('Spain');
      });

      it('should render a hidden input with the value', () => {
        expect(readHiddenValues()).toStrictEqual(['ES']);
      });
    });
  });

  describe('having multiple mode and values', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderSelect({
          multiple: true,
          onChange: onChangeMock,
          value: ['FR', 'ES'],
        });
      });

      afterAll(() => {
        cleanup();
      });

      it('should render a chip per chosen option', () => {
        expect(
          screen.getByRole('list', { name: 'Chosen country' }),
        ).toBeDefined();
        expect(
          screen.getByRole('button', { name: 'Remove France' }),
        ).toBeDefined();
        expect(
          screen.getByRole('button', { name: 'Remove Spain' }),
        ).toBeDefined();
      });

      it('should render a hidden input per value', () => {
        expect(readHiddenValues()).toStrictEqual(['FR', 'ES']);
      });

      it('should keep the combobox text empty', () => {
        expect(
          screen.getByRole<HTMLInputElement>('combobox', {
            name: LABEL_FIXTURE,
          }).value,
        ).toBe('');
      });
    });

    describe('when an unchosen option is clicked', () => {
      beforeAll(async () => {
        renderSelect({
          multiple: true,
          onChange: onChangeMock,
          value: ['FR', 'ES'],
        });

        await userEvent.click(
          screen.getByRole('combobox', { name: LABEL_FIXTURE }),
        );
        await userEvent.click(screen.getByRole('option', { name: /Portugal/ }));
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should call onChange() with the code added', () => {
        expect(onChangeMock).toHaveBeenCalledExactlyOnceWith([
          'FR',
          'ES',
          'PT',
        ]);
      });

      it('should keep the options open and mark the chosen ones', () => {
        expect(
          screen
            .getByRole('listbox', { name: LABEL_FIXTURE })
            .getAttribute('aria-multiselectable'),
        ).toBe('true');
        expect(screen.getAllByRole('option', { selected: true })).toHaveLength(
          2,
        );
      });
    });

    describe('when a chosen option is clicked', () => {
      beforeAll(async () => {
        renderSelect({
          multiple: true,
          onChange: onChangeMock,
          value: ['FR', 'ES'],
        });

        await userEvent.click(
          screen.getByRole('combobox', { name: LABEL_FIXTURE }),
        );
        await userEvent.click(screen.getByRole('option', { name: /France/ }));
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should call onChange() with the code removed', () => {
        expect(onChangeMock).toHaveBeenCalledExactlyOnceWith(['ES']);
      });
    });

    describe('when "Remove Spain" is clicked', () => {
      beforeAll(async () => {
        renderSelect({
          multiple: true,
          onChange: onChangeMock,
          value: ['FR', 'ES'],
        });

        await userEvent.click(
          screen.getByRole('button', { name: 'Remove Spain' }),
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should call onChange() without its code', () => {
        expect(onChangeMock).toHaveBeenCalledExactlyOnceWith(['FR']);
      });
    });
  });

  describe('having disabled', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderSelect({
          disabled: true,
          multiple: false,
          onChange: onChangeMock,
          value: [],
        });
      });

      afterAll(() => {
        cleanup();
      });

      it('should disable the combobox', () => {
        expect(
          screen.getByRole<HTMLInputElement>('combobox', {
            name: LABEL_FIXTURE,
          }).disabled,
        ).toBe(true);
      });
    });
  });
});
