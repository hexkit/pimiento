import { type PersistenceErrorClass } from './PersistenceErrorClass.js';

export interface PersistenceErrorClasses {
  readonly foreignKey?: PersistenceErrorClass;
  readonly foreignKeyByConstraint?: Readonly<
    Record<string, PersistenceErrorClass>
  >;
  readonly notFound?: PersistenceErrorClass;
  readonly unique?: PersistenceErrorClass;
}
