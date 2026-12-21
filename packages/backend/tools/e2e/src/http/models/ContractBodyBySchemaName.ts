import {
  type Authentication,
  type Problem,
  type Store,
  type StoreManagerList,
  type StorePage,
  type User,
  type UserPage,
} from '@pimiento/backend-http';

export interface ContractBodyBySchemaName {
  Authentication: Authentication;
  Problem: Problem;
  Store: Store;
  StoreManagerList: StoreManagerList;
  StorePage: StorePage;
  User: User;
  UserPage: UserPage;
}
