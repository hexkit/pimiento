import { type ServiceIdentifier } from 'inversify';

export const passwordHasherOutputPortIdentifier: ServiceIdentifier<PasswordHasherOutputPort> =
  Symbol.for('auth.PasswordHasherOutputPort');

export interface PasswordHasherOutputPort {
  dummyHash(): string;
  hash(password: string): Promise<string>;
  verify(password: string, passwordHash: string): Promise<boolean>;
}
