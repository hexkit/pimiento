export interface ExclusiveProductOptionToCreate {
  kind: 'exclusive';
  title: string;
  values: readonly string[];
}
