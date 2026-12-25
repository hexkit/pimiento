import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { TextAreaField } from './TextAreaField.tsx';

describe(TextAreaField, () => {
  describe('when called', () => {
    let textArea: HTMLTextAreaElement;

    beforeAll(() => {
      render(
        <TextAreaField
          defaultValue="A warm sweater."
          hint="Optional."
          label="Description"
          maxLength={2000}
          name="description"
        />,
      );

      textArea = screen.getByLabelText('Description');
    });

    afterAll(() => {
      cleanup();
    });

    it('should render an optional text area with its default value', () => {
      expect(textArea.name).toBe('description');
      expect(textArea.value).toBe('A warm sweater.');
      expect(textArea.maxLength).toBe(2000);
      expect(textArea.required).toBe(false);
    });

    it('should describe the text area with the hint', () => {
      expect(textArea.getAttribute('aria-describedby')).toBe(
        screen.getByText('Optional.').id,
      );
    });
  });
});
