import 'reflect-metadata';

import {
  randomBytes,
  scrypt,
  type ScryptOptions,
  timingSafeEqual,
} from 'node:crypto';

import { injectable } from 'inversify';

import { type PasswordHasherOutputPort } from '../../../application/ports/PasswordHasherOutputPort.js';

const ALGORITHM: string = 'scrypt';
const COST: number = 16384;
const BLOCK_SIZE: number = 8;
const PARALLELIZATION: number = 1;
const KEY_LENGTH: number = 64;
const SALT_LENGTH: number = 16;
const SEPARATOR: string = '$';
const HASH_SEGMENTS: number = 6;

// A hash of a random password no caller knows, with the same parameters, so a
// missing credential still pays for one scrypt.
const DUMMY_HASH: string =
  'scrypt$16384$8$1$i1oszQAIMl2ubQHUBnR8Cw$rvSTzZukArGR8OwSVtjHcWKfjZu94ObduHBJRPwVub8Bj41l8cS46dRho76V8TtwSu3McMd92LLp5nDzX_K3Fw';

const SCRYPT_OPTIONS: ScryptOptions = {
  N: COST,
  p: PARALLELIZATION,
  r: BLOCK_SIZE,
};

interface ParsedHash {
  key: Buffer;
  salt: Buffer;
}

@injectable()
export class PasswordHasherNodeAdapter implements PasswordHasherOutputPort {
  public dummyHash(): string {
    return DUMMY_HASH;
  }

  public async hash(password: string): Promise<string> {
    const salt: Buffer = randomBytes(SALT_LENGTH);
    const key: Buffer = await this.#deriveKey(password, salt);

    return [
      ALGORITHM,
      COST.toString(),
      BLOCK_SIZE.toString(),
      PARALLELIZATION.toString(),
      salt.toString('base64url'),
      key.toString('base64url'),
    ].join(SEPARATOR);
  }

  public async verify(
    password: string,
    passwordHash: string,
  ): Promise<boolean> {
    const parsedHash: ParsedHash | undefined = this.#parse(passwordHash);

    if (parsedHash === undefined) {
      return false;
    }

    const key: Buffer = await this.#deriveKey(password, parsedHash.salt);

    return timingSafeEqual(key, parsedHash.key);
  }

  async #deriveKey(password: string, salt: Buffer): Promise<Buffer> {
    return new Promise<Buffer>(
      (
        resolve: (key: Buffer) => void,
        reject: (error: Error) => void,
      ): void => {
        scrypt(
          password,
          salt,
          KEY_LENGTH,
          SCRYPT_OPTIONS,
          (error: Error | null, key: Buffer): void => {
            if (error !== null) {
              reject(error);

              return;
            }

            resolve(key);
          },
        );
      },
    );
  }

  #parse(passwordHash: string): ParsedHash | undefined {
    const segments: string[] = passwordHash.split(SEPARATOR);

    if (
      segments.length !== HASH_SEGMENTS ||
      segments[0] !== ALGORITHM ||
      segments[1] !== COST.toString() ||
      segments[2] !== BLOCK_SIZE.toString() ||
      segments[3] !== PARALLELIZATION.toString()
    ) {
      return undefined;
    }

    const salt: Buffer = Buffer.from(segments[4] ?? '', 'base64url');
    const key: Buffer = Buffer.from(segments[5] ?? '', 'base64url');

    if (salt.length !== SALT_LENGTH || key.length !== KEY_LENGTH) {
      return undefined;
    }

    return {
      key,
      salt,
    };
  }
}
