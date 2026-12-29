import { type TaxZoneArea } from '@pimiento/backend-http';

import { buildTaxListKeysName } from '../calculations/buildTaxListKeysName.ts';

interface TaxZoneAreaInputsProps {
  area: TaxZoneArea;
  areaPath: string;
  areaKey: number;
}

function listPostalCodeFields({ postalCode }: TaxZoneArea): [string, string][] {
  if (postalCode === null) {
    return [];
  }

  return [
    ['postalCodeKind', postalCode.type],
    ...(postalCode.type === 'range'
      ? ([
          ['postalCodeFrom', postalCode.from],
          ['postalCodeTo', postalCode.to],
        ] satisfies [string, string][])
      : ([['postalCode', postalCode.value]] satisfies [string, string][])),
  ];
}

export function TaxZoneAreaInputs({
  area,
  areaKey,
  areaPath,
}: TaxZoneAreaInputsProps): React.JSX.Element {
  const fields: [string, string][] = [
    ['city', area.city ?? ''],
    ['countryCode', area.countryCode],
    ['effect', area.effect],
    ['provinceCode', area.provinceCode ?? ''],
    ...listPostalCodeFields(area),
  ];

  return (
    <>
      <input
        name={buildTaxListKeysName('areas')}
        type="hidden"
        value={areaKey}
      />
      {fields.map(([field, value]: [string, string]): React.JSX.Element => (
        <input
          key={field}
          name={`${areaPath}.${field}`}
          type="hidden"
          value={value}
        />
      ))}
    </>
  );
}
