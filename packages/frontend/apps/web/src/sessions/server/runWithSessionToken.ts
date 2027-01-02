import 'server-only';

import { redirect } from 'next/navigation';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { buildReturnHref } from '../calculations/buildReturnHref.ts';
import { callWithSessionToken } from './callWithSessionToken.ts';

const SESSION_ENDED_PATH: string = '/session-ended';

export async function runWithSessionToken<TValue>(
  call: (accessToken: string) => Promise<HttpApiResult<TValue>>,
  returnPath?: string,
): Promise<HttpApiResult<TValue>> {
  const result: HttpApiResult<TValue> = await callWithSessionToken(call);

  if (!result.isSuccess && result.code === 'authentication-required') {
    redirect(buildReturnHref(SESSION_ENDED_PATH, returnPath));
  }

  return result;
}
