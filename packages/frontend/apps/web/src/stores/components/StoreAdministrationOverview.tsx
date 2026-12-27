import { ShieldAlert, UserPlus, UsersRound } from 'lucide-react';

import { type StoreAdministration } from '../models/StoreAdministration.ts';
import { type StoreManagerProfile } from '../models/StoreManagerProfile.ts';
import { ManagerCandidateSearch } from './ManagerCandidateSearch.tsx';
import { StoreDeletionForm } from './StoreDeletionForm.tsx';
import { StoreManagerList } from './StoreManagerList.tsx';

interface StoreAdministrationOverviewProps {
  administration: StoreAdministration;
}

export function StoreAdministrationOverview({
  administration: { managers, store },
}: StoreAdministrationOverviewProps): React.JSX.Element {
  return (
    <div className="space-y-6">
      {managers === undefined ? null : (
        <div className="grid gap-6 lg:grid-cols-2">
          <section
            aria-labelledby="managers-heading"
            className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-stone-200"
          >
            <div className="flex items-center gap-2">
              <UsersRound aria-hidden className="size-5 text-pepper-600" />
              <h2
                className="font-display text-xl font-bold"
                id="managers-heading"
              >
                Managers
              </h2>
            </div>
            <StoreManagerList managers={managers} storeId={store.id} />
          </section>
          <section
            aria-labelledby="add-manager-heading"
            className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-stone-200"
          >
            <div className="flex items-center gap-2">
              <UserPlus aria-hidden className="size-5 text-pepper-600" />
              <h2
                className="font-display text-xl font-bold"
                id="add-manager-heading"
              >
                Add a manager
              </h2>
            </div>
            <ManagerCandidateSearch
              managerUserIds={managers.map(
                (manager: StoreManagerProfile): string => manager.userId,
              )}
              storeId={store.id}
            />
          </section>
        </div>
      )}
      <section
        aria-labelledby="delete-store-heading"
        className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-pepper-200"
      >
        <div className="flex items-center gap-2">
          <ShieldAlert aria-hidden className="size-5 text-pepper-600" />
          <h2
            className="font-display text-xl font-bold"
            id="delete-store-heading"
          >
            Delete store
          </h2>
        </div>
        <p className="text-sm text-stone-600">
          Deleting a store also removes every manager from it.
        </p>
        <StoreDeletionForm storeId={store.id} storeName={store.name} />
      </section>
    </div>
  );
}
