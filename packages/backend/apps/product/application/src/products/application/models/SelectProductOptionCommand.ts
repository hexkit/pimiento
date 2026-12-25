export interface SelectProductOptionCommand {
  kind: 'existing';
  optionId: string;
  valueIds: readonly string[];
}
