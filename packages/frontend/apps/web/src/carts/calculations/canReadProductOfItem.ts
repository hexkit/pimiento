import { type CartItem, type CartItemIssue } from '@pimiento/backend-http';

const ISSUES_WITHOUT_A_PRODUCT_PAGE: readonly CartItemIssue[] = [
  'product-not-published',
  'product-variant-not-found',
];

export function canReadProductOfItem({ issues }: CartItem): boolean {
  return !issues.some((issue: CartItemIssue): boolean =>
    ISSUES_WITHOUT_A_PRODUCT_PAGE.includes(issue),
  );
}
