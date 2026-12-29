import { TextField } from '../../common/components/TextField.tsx';

type TaxNumberKind = 'amount' | 'percentage';

interface TaxNumberFieldProps {
  defaultValue: string;
  hint?: string;
  isRequired?: boolean;
  kind: TaxNumberKind;
  label: string;
  name: string;
}

const PATTERNS: Readonly<Record<TaxNumberKind, string>> = {
  amount: String.raw`\s*\d+(\.\d{1,8})?\s*`,
  percentage: String.raw`\s*\d+(\.\d{1,6})?\s*`,
};

const TITLES: Readonly<Record<TaxNumberKind, string>> = {
  amount: 'A number such as 10.50, with up to 8 decimals',
  percentage: 'A percentage such as 21 or 5.2, with up to 6 decimals',
};

export function TaxNumberField({
  kind,
  ...textFieldProps
}: TaxNumberFieldProps): React.JSX.Element {
  return (
    <TextField
      {...textFieldProps}
      autoComplete="off"
      inputMode="decimal"
      pattern={PATTERNS[kind]}
      title={TITLES[kind]}
      type="text"
    />
  );
}
