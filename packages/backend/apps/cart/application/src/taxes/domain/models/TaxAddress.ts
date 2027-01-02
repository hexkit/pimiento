export interface TaxAddress {
  readonly city: string | null;
  readonly countryCode: string;
  readonly postalCode: string | null;
  readonly provinceCode: string | null;
}
