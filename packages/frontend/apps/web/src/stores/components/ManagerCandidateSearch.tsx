'use client';

import { type User } from '@pimiento/backend-http';
import { BadgeCheck } from 'lucide-react';
import { useActionState } from 'react';

import { Alert } from '../../common/components/Alert.tsx';
import { SubmitButton } from '../../common/components/SubmitButton.tsx';
import { TextField } from '../../common/components/TextField.tsx';
import { addStoreManager } from '../actions/addStoreManager.ts';
import { searchManagerCandidates } from '../actions/searchManagerCandidates.ts';
import { describeStoreAdministrationFailure } from '../calculations/describeStoreAdministrationFailure.ts';
import { type ManagerCandidateSearchState } from '../models/ManagerCandidateSearchState.ts';
import { MINIMUM_EMAIL_LIKE_LENGTH } from '../models/storeAdministrationLimits.ts';
import { StoreChangeButton } from './StoreChangeButton.tsx';

interface ManagerCandidateSearchProps {
  managerUserIds: readonly string[];
  storeId: string;
}

const INITIAL_MANAGER_CANDIDATE_SEARCH_STATE: ManagerCandidateSearchState = {
  emailLike: '',
  failureCode: undefined,
  users: undefined,
};

const MAXIMUM_EMAIL_LENGTH: number = 254;

export function ManagerCandidateSearch({
  managerUserIds,
  storeId,
}: ManagerCandidateSearchProps): React.JSX.Element {
  const [state, formAction, isPending] = useActionState(
    searchManagerCandidates,
    INITIAL_MANAGER_CANDIDATE_SEARCH_STATE,
  );
  const managerUserIdSet: ReadonlySet<string> = new Set(managerUserIds);

  return (
    <div className="space-y-4">
      <form action={formAction} className="space-y-4">
        {state.failureCode === undefined ? null : (
          <Alert tone="error">
            <p>{describeStoreAdministrationFailure(state.failureCode)}</p>
          </Alert>
        )}
        <TextField
          autoComplete="off"
          defaultValue={state.emailLike}
          hint="At least 3 characters of the user's email."
          label="Email"
          maxLength={MAXIMUM_EMAIL_LENGTH}
          minLength={MINIMUM_EMAIL_LIKE_LENGTH}
          name="emailLike"
          type="search"
        />
        <SubmitButton
          isPending={isPending}
          pendingLabel="Searching…"
          variant="secondary"
        >
          Find users
        </SubmitButton>
      </form>
      {state.users === undefined ? null : state.users.length === 0 ? (
        <p className="text-sm text-stone-600" role="status">
          No user has an email containing “{state.emailLike}”.
        </p>
      ) : (
        <ul aria-label="Matching users" className="divide-y divide-stone-200">
          {state.users.map((user: User): React.JSX.Element => (
            <li
              className="flex items-start justify-between gap-4 py-3"
              key={user.id}
            >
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
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
