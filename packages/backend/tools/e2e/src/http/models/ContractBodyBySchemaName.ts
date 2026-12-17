import {
  type Authentication,
  type Problem,
  type User,
} from '@pimiento/backend-http';

export interface ContractBodyBySchemaName {
  Authentication: Authentication;
  Problem: Problem;
  User: User;
}
