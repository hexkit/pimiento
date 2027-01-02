export interface CatalogProduct {
  readonly id: string;
  readonly isPublished: boolean;
  readonly shippingProfileId: string | null;
  readonly taxClassId: string | null;
  readonly thumbnail: string | null;
  readonly title: string;
}
