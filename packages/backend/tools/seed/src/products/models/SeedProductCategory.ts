export interface SeedProductCategory {
  children: readonly SeedProductCategory[];
  handle: string;
  name: string;
  taxClassName?: string;
}
