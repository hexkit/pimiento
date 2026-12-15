import 'server-only';

import { connection } from 'next/server';

import { buildWebEnvironment } from '../calculations/buildWebEnvironment.ts';
import { type WebEnvironment } from '../models/WebEnvironment.ts';

export async function readWebEnvironment(): Promise<WebEnvironment> {
  await connection();

  return buildWebEnvironment(process.env);
}
