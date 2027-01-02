/** Tells the browser which address of the user it can fill in. */
export type AddressAutoComplete =
  `${'billing' | 'shipping'} ${'address-level2' | 'address-line1' | 'address-line2' | 'family-name' | 'given-name' | 'organization' | 'postal-code' | 'tel'}`;
