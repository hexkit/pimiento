import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { CheckoutFixtures } from '../fixtures/CheckoutFixtures.ts';
import { type DeliveryGroup } from '../models/DeliveryGroup.ts';
import { DeliveryGroupField } from './DeliveryGroupField.tsx';

const CART_ID_FIXTURE: string = CheckoutFixtures.cartWithAddress.id;

function renderField(group: DeliveryGroup, title?: string): void {
  render(
    <DeliveryGroupField
      cartId={CART_ID_FIXTURE}
      group={group}
      hasPostalCode
      title={title}
    />,
  );
}

function readCheckedValues(): string[] {
  return screen
    .queryAllByRole<HTMLInputElement>('radio', { checked: true })
    .map(({ value }: HTMLInputElement): string => value);
}

describe(DeliveryGroupField, () => {
  describe.each<[string, string | undefined, string]>([
    ['no title', undefined, 'Delivery'],
    ['a title', 'Delivery 1 of 2', 'Delivery 1 of 2'],
  ])(
    'having %s',
    (_: string, titleFixture: string | undefined, expectedName: string) => {
      describe('when called', () => {
        beforeAll(() => {
          renderField(CheckoutFixtures.group, titleFixture);
        });

        afterAll(() => {
          cleanup();
        });

        it('should name the group', () => {
          expect(
            screen.getByRole('group', { name: expectedName }),
          ).toBeDefined();
        });
      });
    },
  );

  describe.each<[string, DeliveryGroup, string[]]>([
    ['several options and none stored', CheckoutFixtures.group, []],
    [
      'several options and one stored',
      {
        ...CheckoutFixtures.group,
        storedOptionId: CheckoutFixtures.expressShippingOption.id,
      },
      [CheckoutFixtures.expressShippingOption.id],
    ],
    [
      'one option',
      CheckoutFixtures.groupWithOneOption,
      [CheckoutFixtures.chairShippingOption.id],
    ],
    ['no option', { ...CheckoutFixtures.group, options: [] }, []],
  ])(
    'having %s',
    (_: string, groupFixture: DeliveryGroup, expectedValues: string[]) => {
      describe('when called', () => {
        beforeAll(() => {
          renderField(groupFixture);
        });

        afterAll(() => {
          cleanup();
        });

        it('should choose the one that is clear', () => {
          expect(readCheckedValues()).toStrictEqual(expectedValues);
        });

        it('should show as many options as it has', () => {
          expect(screen.queryAllByRole('radio')).toHaveLength(
            groupFixture.options.length,
          );
        });
      });
    },
  );
});
