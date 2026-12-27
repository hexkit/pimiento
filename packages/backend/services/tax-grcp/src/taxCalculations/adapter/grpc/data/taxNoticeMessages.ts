import { TaxNotice } from '@pimiento/backend-tax-application';
import { TaxNotice as TaxNoticeMessage } from '@pimiento/backend-tax-grpc';

export const TAX_NOTICE_MESSAGES: Readonly<
  Record<TaxNotice, TaxNoticeMessage>
> = {
  [TaxNotice.noExactNetAmount]: TaxNoticeMessage.TAX_NOTICE_NO_EXACT_NET_AMOUNT,
};
