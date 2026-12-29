export interface ExplainedChoice<TValue extends string> {
  hint: string;
  label: string;
  value: TValue;
}
