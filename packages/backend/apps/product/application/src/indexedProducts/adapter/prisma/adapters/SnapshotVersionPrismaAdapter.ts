import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import { type PrismaClient } from '../../../../generated/prisma/client.js';
import { type SnapshotVersionOutputPort } from '../../../application/ports/SnapshotVersionOutputPort.js';

interface DatabaseClockRow {
  epochMicroseconds: bigint;
}

@injectable()
export class SnapshotVersionPrismaAdapter implements SnapshotVersionOutputPort {
  readonly #prismaClient: PrismaClient;

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  public async take(): Promise<number> {
    const [{ epochMicroseconds }]: [DatabaseClockRow] = await this.#prismaClient
      .$queryRaw<
      [DatabaseClockRow]
    >`SELECT (extract(epoch FROM clock_timestamp()) * 1000000)::bigint AS "epochMicroseconds"`;

    return Number(epochMicroseconds);
  }
}
