'use client';

import { type User } from '@pimiento/backend-http';
import { BadgeCheck } from 'lucide-react';

import { LiveSearchField } from '../../common/components/LiveSearchField.tsx';
import { addStoreManager } from '../actions/addStoreManager.ts';
import { searchManagerCandidates } from '../actions/searchManagerCandidates.ts';
import { describeStoreAdministrationFailure } from '../calculations/describeStoreAdministrationFailure.ts';
import { StoreChangeButton } from './StoreChangeButton.tsx';

interface ManagerCandidateSearchProps {
  managerUserIds: readonly string[];
  storeId: string;
}

const MAXIMUM_EMAIL_LENGTH: number = 254;

export function ManagerCandidateSearch({
  managerUserIds,
  storeId,
}: ManagerCandidateSearchProps): React.JSX.Element {
  const managerUserIdSet: ReadonlySet<string> = new Set(managerUserIds);

  return (
    <LiveSearchField
      describeFailure={describeStoreAdministrationFailure}
      describeNoMatch={(text: string): string =>
        `No user has an email containing “${text}”.`
      }
      hint="Type at least 3 characters of the user's email to see the first 5 matches."
      label="Email"
      listLabel="Matching users"
      maxLength={MAXIMUM_EMAIL_LENGTH}
      readItemKey={(user: User): string => user.id}
      renderItem={(user: User): React.JSX.Element => (
        <div className="flex items-start justify-between gap-4 py-3">
          <span className="min-w-0 pt-2 text-sm font-medium break-all">
            {user.email}
          </span>
          {managerUserIdSet.has(user.id) ? (
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-lime-100 px-2.5 py-1 text-xs font-semibold text-lime-800">
              <BadgeCheck aria-hidden className="size-3.5" />
              Manager
            </span>
          ) : (
            <StoreChangeButton
              accessibleLabel={`Add ${user.email} as manager`}
              action={addStoreManager}
              label="Add"
              pendingLabel="Adding…"
              storeId={storeId}
              userId={user.id}
            />
          )}
        </div>
      )}
      search={searchManagerCandidates}
    />
  );
}
