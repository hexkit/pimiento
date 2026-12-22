import {
  type Authentication,
  type FulfillmentSet,
  type GeoZoneList,
  type Problem,
  type ServiceZone,
  type Store,
  type StoreManagerList,
  type StorePage,
  type User,
  type UserPage,
} from '@pimiento/backend-http';

export interface ContractBodyBySchemaName {
  Authentication: Authentication;
  FulfillmentSet: FulfillmentSet;
  GeoZoneList: GeoZoneList;
  Problem: Problem;
  ServiceZone: ServiceZone;
  Store: Store;
  StoreManagerList: StoreManagerList;
  StorePage: StorePage;
  User: User;
  UserPage: UserPage;
}
