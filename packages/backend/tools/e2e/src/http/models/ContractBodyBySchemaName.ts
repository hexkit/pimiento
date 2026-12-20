import {
  type Authentication,
  type Problem,
  type Store,
  type StoreManagerList,
  type User,
} from '@pimiento/backend-http';

export interface ContractBodyBySchemaName {
  Authentication: Authentication;
  Problem: Problem;
  Store: Store;
  StoreManagerList: StoreManagerList;
  User: User;
}
