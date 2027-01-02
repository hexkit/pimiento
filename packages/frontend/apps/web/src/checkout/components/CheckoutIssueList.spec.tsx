import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { type CheckoutIssue } from '../models/CheckoutIssue.ts';
import { CheckoutIssueList } from './CheckoutIssueList.tsx';

const ISSUE_FIXTURE: CheckoutIssue = {
  message: 'This is no longer sold.',
  place: 'cart',
  subject: 'shirt M',
};

describe(CheckoutIssueList, () => {
  describe('having the same issue twice, and another one', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <CheckoutIssueList
            issues={[
              ISSUE_FIXTURE,
              ISSUE_FIXTURE,
              { ...ISSUE_FIXTURE, subject: undefined },
            ]}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should say each once', () => {
        expect(
          screen
            .getAllByRole('listitem')
            .map(({ textContent }: HTMLElement): string => textContent),
        ).toStrictEqual([
          '“shirt M”: This is no longer sold.',
          'This is no longer sold.',
        ]);
      });
    });
  });

  describe('having no issue', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(<CheckoutIssueList issues={[]} />);
      });

      afterAll(() => {
        cleanup();
      });

      it('should render nothing', () => {
        expect(screen.queryByRole('alert')).toBeNull();
      });
    });
  });
});
