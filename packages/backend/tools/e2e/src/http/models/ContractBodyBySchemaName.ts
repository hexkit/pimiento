import {
  type Authentication,
  type FulfillmentSet,
  type FulfillmentSetPage,
  type GeoZoneList,
  type GeoZonePage,
  type Problem,
  type ServiceZone,
  type ServiceZonePage,
  type ShippingProfile,
  type ShippingProfilePage,
  type Store,
  type StoreManagerList,
  type StorePage,
  type User,
  type UserPage,
} from '@pimiento/backend-http';

export interface ContractBodyBySchemaName {
  Authentication: Authentication;
  FulfillmentSet: FulfillmentSet;
  FulfillmentSetPage: FulfillmentSetPage;
  GeoZoneList: GeoZoneList;
  GeoZonePage: GeoZonePage;
  Problem: Problem;
  ServiceZone: ServiceZone;
  ServiceZonePage: ServiceZonePage;
  ShippingProfile: ShippingProfile;
  ShippingProfilePage: ShippingProfilePage;
  Store: Store;
  StoreManagerList: StoreManagerList;
  StorePage: StorePage;
  User: User;
  UserPage: UserPage;
}
