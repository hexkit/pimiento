import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import {
  cleanup,
  render,
  type RenderResult,
  screen,
} from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { TaxListField } from './TaxListField.tsx';

function readFields(container: HTMLElement): FormData {
  const form: HTMLFormElement | null = container.querySelector('form');

  if (form === null) {
    throw new Error('Expected a form');
  }

  return new FormData(form);
}

function renderList(
  items: readonly string[],
  maximumCount: number,
): RenderResult {
  return render(
    <form>
      <TaxListField
        addLabel="Add a step"
        hint="In order."
        itemLabel="Step"
        items={items}
        label="Steps"
        maximumCount={maximumCount}
        name="steps"
        newItem=""
        renderItem={(item: string, itemPath: string): React.JSX.Element => (
          <input aria-label={itemPath} defaultValue={item} name={itemPath} />
        )}
      />
    </form>,
  );
}

describe(TaxListField, () => {
  describe('when items are added, moved and removed', () => {
    let fields: [string, FormDataEntryValue][];

    beforeAll(async () => {
      const { container }: RenderResult = renderList(['a', 'b'], 3);

      await userEvent.click(screen.getByRole('button', { name: 'Add a step' }));
      await userEvent.type(screen.getByLabelText('steps.2'), 'c');
      await userEvent.click(
        screen.getByRole('button', { name: 'Move Step 2 up' }),
      );
      await userEvent.click(
        screen.getByRole('button', { name: 'Remove Step 2' }),
      );

      fields = [...readFields(container)];
    });

    afterAll(() => {
      cleanup();
    });

    it('should submit the items in their new order', () => {
      expect(fields).toStrictEqual([
        ['steps.keys', '1'],
        ['steps.1', 'b'],
        ['steps.keys', '2'],
        ['steps.2', 'c'],
      ]);
    });
  });

  describe('having the most items', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderList(['a', 'b'], 2);
      });

      afterAll(() => {
        cleanup();
      });

      it('should not offer to add another', () => {
        expect(screen.queryByRole('button', { name: 'Add a step' })).toBeNull();
      });
    });
  });

  describe('having no items', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderList([], 2);
      });

      afterAll(() => {
        cleanup();
      });

      it('should render only the button that adds one', () => {
        expect(screen.queryByRole('list')).toBeNull();
        expect(
          screen.getByRole('button', { name: 'Add a step' }),
        ).toBeDefined();
      });
    });
  });
});
