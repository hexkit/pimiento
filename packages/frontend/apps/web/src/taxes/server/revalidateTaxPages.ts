import 'server-only';

import { revalidatePath } from 'next/cache';

export function revalidateTaxPages(): void {
  revalidatePath('/admin/stores/[storeId]/taxes', 'layout');
}
