import 'reflect-metadata';

import { randomUUID } from 'node:crypto';

import { injectable } from 'inversify';

@injectable()
export class UuidV4Generator {
  public generate(): string {
    return randomUUID();
  }
}
