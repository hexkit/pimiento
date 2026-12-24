import {
  type Authentication,
  type Currency,
  type CurrencyList,
  type FulfillmentSet,
  type FulfillmentSetPage,
  type GeoZoneList,
  type GeoZonePage,
  type PriceRegion,
  type PriceRegionPage,
  type Problem,
  type ServiceZone,
  type ServiceZonePage,
  type ShippingOption,
  type ShippingOptionPage,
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
  Currency: Currency;
  CurrencyList: CurrencyList;
  FulfillmentSet: FulfillmentSet;
  FulfillmentSetPage: FulfillmentSetPage;
  GeoZoneList: GeoZoneList;
  GeoZonePage: GeoZonePage;
  PriceRegion: PriceRegion;
  PriceRegionPage: PriceRegionPage;
  Problem: Problem;
  ServiceZone: ServiceZone;
  ServiceZonePage: ServiceZonePage;
  ShippingOption: ShippingOption;
  ShippingOptionPage: ShippingOptionPage;
  ShippingProfile: ShippingProfile;
  ShippingProfilePage: ShippingProfilePage;
  Store: Store;
  StoreManagerList: StoreManagerList;
  StorePage: StorePage;
  User: User;
  UserPage: UserPage;
}
