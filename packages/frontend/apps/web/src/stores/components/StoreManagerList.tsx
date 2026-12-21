import { UserRound } from 'lucide-react';

import { removeStoreManager } from '../actions/removeStoreManager.ts';
import { type StoreManagerProfile } from '../models/StoreManagerProfile.ts';
import { StoreChangeButton } from './StoreChangeButton.tsx';

interface StoreManagerListProps {
  managers: readonly StoreManagerProfile[];
  storeId: string;
}

const DELETED_USER_LABEL: string = 'Deleted user';

export function StoreManagerList({
  managers,
  storeId,
}: StoreManagerListProps): React.JSX.Element {
  if (managers.length === 0) {
    return (
      <p className="text-sm text-stone-600">
        This store has no managers yet. Find a user by email to add one.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-stone-200">
      {managers.map((manager: StoreManagerProfile): React.JSX.Element => (
        <li
          className="flex items-start justify-between gap-4 py-3"
          key={manager.userId}
        >
          <div className="flex min-w-0 items-start gap-3">
            <UserRound
              aria-hidden
              className="mt-0.5 size-5 shrink-0 text-purple-700"
            />
            <div className="min-w-0">
              <p className="font-medium break-all">
                {manager.email ?? DELETED_USER_LABEL}
              </p>
              <p className="text-xs break-all text-stone-500">
                {manager.userId}
              </p>
            </div>
          </div>
          <StoreChangeButton
            accessibleLabel={`Remove ${manager.email ?? manager.userId} as manager`}
            action={removeStoreManager}
            label="Remove"
            pendingLabel="Removing…"
            storeId={storeId}
            userId={manager.userId}
          />
        </li>
      ))}
    </ul>
  );
}
