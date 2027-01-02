import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { type CartAdditionOutcome } from './CartAdditionOutcome.ts';
import { type PendingCartItem } from './PendingCartItem.ts';

export interface PendingCartItemSettlement {
  /** The item, while it still waits. */
  keptItem: PendingCartItem | undefined;
  result: HttpApiResult<CartAdditionOutcome>;
}
