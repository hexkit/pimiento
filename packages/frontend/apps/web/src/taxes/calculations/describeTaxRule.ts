import {
  type TaxCondition,
  type TaxRule,
  type TaxRuleValidity,
  type TaxScope,
} from '@pimiento/backend-http';

import { type TaxChoices } from '../models/TaxChoices.ts';
import { describeTaxCondition } from './describeTaxCondition.ts';
import { describeTaxTreatment } from './describeTaxTreatment.ts';
import { findTaxItemNames } from './findTaxItemNames.ts';
import { formatCalendarDate } from './formatCalendarDate.ts';
import { joinAlternatives } from './joinAlternatives.ts';

const EVERYTHING_BY_SCOPE: Readonly<Record<TaxScope, string>> = {
  line: 'on every line',
  order: 'on every order',
};

function listValidityTexts({ from, to }: TaxRuleValidity): string[] {
  return [
    ...(from === null ? [] : [`from ${formatCalendarDate(from)}`]),
    ...(to === null ? [] : [`before ${formatCalendarDate(to)}`]),
  ];
}

export function describeTaxRule(
  { match, treatment, validity }: TaxRule,
  scope: TaxScope,
  choices: Pick<TaxChoices, 'taxClasses' | 'taxRequirements' | 'taxZones'>,
): string {
  const subject: string =
    match.taxClassIds.length === 0
      ? EVERYTHING_BY_SCOPE[scope]
      : `for ${joinAlternatives(findTaxItemNames(choices.taxClasses, match.taxClassIds))}`;

  return [
    `${describeTaxTreatment(treatment)} ${subject}`,
    ...match.conditions.map(
      (condition: TaxCondition): string =>
        `when ${describeTaxCondition(condition, choices.taxZones)}`,
    ),
    ...findTaxItemNames(choices.taxRequirements, match.taxRequirementIds).map(
      (name: string): string => `with “${name}” met`,
    ),
    ...listValidityTexts(validity),
  ].join(', ');
}
