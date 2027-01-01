export interface CartAddress {
  readonly address1: string;
  readonly address2: string | null;
  readonly city: string;
  readonly company: string | null;
  readonly countryCode: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly phone: string | null;
  readonly postalCode: string | null;
  readonly provinceCode: string | null;
}
