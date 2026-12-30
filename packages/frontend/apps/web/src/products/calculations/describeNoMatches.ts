import { isPartialSearchText } from '../../common/calculations/isPartialSearchText.ts';

export function describeNoMatches(plural: string, text: string): string {
  return isPartialSearchText(text)
    ? `This store has no ${plural} with a name containing “${text}”.`
    : `This store has no ${plural} named exactly “${text}”.`;
}
