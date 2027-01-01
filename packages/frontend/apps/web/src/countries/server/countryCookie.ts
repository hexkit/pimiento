import 'server-only';

import { cookies } from 'next/headers';

import { isCountryCode } from '../calculations/isCountryCode.ts';

const COUNTRY_COOKIE_NAME: string = 'pimiento_country';
const ONE_YEAR_SECONDS: number = 31_536_000;

export async function readCountryCookie(): Promise<string | undefined> {
  const value: string | undefined = (await cookies()).get(
    COUNTRY_COOKIE_NAME,
  )?.value;

  return value !== undefined && isCountryCode(value) ? value : undefined;
}

export async function writeCountryCookie(countryCode: string): Promise<void> {
  (await cookies()).set(COUNTRY_COOKIE_NAME, countryCode, {
    httpOnly: true,
    maxAge: ONE_YEAR_SECONDS,
    path: '/',
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
}
