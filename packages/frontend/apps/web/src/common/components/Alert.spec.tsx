import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { type AlertTone } from '../models/AlertTone.ts';
import { Alert } from './Alert.tsx';

describe(Alert, () => {
  describe.each<[AlertTone, string]>([
    ['error', 'alert'],
    ['info', 'status'],
    ['success', 'status'],
  ])('having tone "%s"', (tone: AlertTone, role: string) => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <Alert tone={tone}>
            <p>Message</p>
          </Alert>,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it(`should render the children with role "${role}"`, () => {
        expect(screen.getByRole(role).textContent).toBe('Message');
      });
    });
  });
});
