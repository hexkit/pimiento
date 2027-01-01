export interface DeliveryAddress {
  readonly city: string;
  readonly countryCode: string;
  readonly postalCode: string | null;
  readonly provinceCode: string | null;
}
