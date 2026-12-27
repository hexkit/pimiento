import { type Decimal } from '../../../decimals/domain/models/Decimal.js';
import { type Tax } from '../../../taxes/domain/models/Tax.js';
import { TaxScope } from '../../../taxes/domain/models/TaxScope.js';
import { type TaxRequirement } from '../../../taxRequirements/domain/models/TaxRequirement.js';
import { type TaxSchedule } from '../../../taxSchedules/domain/models/TaxSchedule.js';
import { type AppliedTax } from '../models/AppliedTax.js';
import { type ExactTaxLine } from '../models/ExactTaxLine.js';
import { type MissingTaxInput } from '../models/MissingTaxInput.js';
import { type TaxableOrder } from '../models/TaxableOrder.js';
import { type TaxAssumption } from '../models/TaxAssumption.js';
import { type TaxBranch } from '../models/TaxBranch.js';
import { type TaxCalculation } from '../models/TaxCalculation.js';
import { type TaxCalculationContext } from '../models/TaxCalculationContext.js';
import { type TaxedLine } from '../models/TaxedLine.js';
import { type TaxedLineSubject } from '../models/TaxedLineSubject.js';
import { type TaxExploration } from '../models/TaxExploration.js';
import { type TaxLine } from '../models/TaxLine.js';
import { TaxLineType } from '../models/TaxLineType.js';
import { type TaxOption } from '../models/TaxOption.js';
import { UnknownTaxFactType } from '../models/UnknownTaxFactType.js';
import { buildTaxCalculationContext } from './buildTaxCalculationContext.js';
import { buildTaxLines } from './buildTaxLines.js';
import { buildTaxOption } from './buildTaxOption.js';
import { buildTaxTotals } from './buildTaxTotals.js';
import { evaluateOrderFee } from './evaluateOrderFee.js';
import { evaluateTaxLine } from './evaluateTaxLine.js';
import { exploreTaxAssumptions } from './exploreTaxAssumptions.js';
import { roundTaxAmounts } from './roundTaxAmounts.js';
import { serializeValue } from './serializeValue.js';

interface ExploredTaxLine {
  exploration: TaxExploration<ExactTaxLine>;
  subject: TaxedLineSubject;
}

function buildLineOption(
  line: ExactTaxLine,
  assumptions: readonly TaxAssumption[],
  decimals: number,
): TaxOption {
  return buildTaxOption(
    line,
    roundTaxAmounts([line], decimals).flat(),
    assumptions,
    decimals,
  );
}

/** Two options are the same when only the tax rules that decided differ. */
function serializeTaxes(option: TaxOption): string {
  return serializeValue({
    ...option,
    taxes: option.taxes.map((tax: AppliedTax): AppliedTax => ({
      ...tax,
      taxRuleId: '',
    })),
  });
}

function exploreLine(
  subject: TaxedLineSubject,
  context: TaxCalculationContext,
  evaluate: (context: TaxCalculationContext) => ExactTaxLine,
): ExploredTaxLine {
  return {
    exploration: exploreTaxAssumptions(
      context.assumptions,
      (assumptions: readonly TaxAssumption[]): ExactTaxLine =>
        evaluate({ ...context, assumptions }),
      (line: ExactTaxLine): string =>
        serializeTaxes(
          buildLineOption(line, [], context.order.currencyDecimals),
        ),
    ),
    subject,
  };
}

function canApply({ exploration }: ExploredTaxLine): boolean {
  return (
    !exploration.isAnswered ||
    exploration.branches.some(
      ({ value }: TaxBranch<ExactTaxLine>): boolean => value.parts.length > 0,
    )
  );
}

function exploreLines(context: TaxCalculationContext): ExploredTaxLine[] {
  const lines: TaxLine[] = buildTaxLines(context.order);
  const items: TaxLine[] = lines.filter(
    ({ type }: TaxLine): boolean => type === TaxLineType.item,
  );

  return [
    ...lines.map((line: TaxLine): ExploredTaxLine =>
      exploreLine(
        { id: line.id, type: line.type },
        context,
        (lineContext: TaxCalculationContext): ExactTaxLine =>
          evaluateTaxLine(line, lineContext),
      ),
    ),
    ...context.schedule.taxes
      .filter(({ scope }: Tax): boolean => scope === TaxScope.order)
      .map((tax: Tax): ExploredTaxLine =>
        exploreLine(
          { id: tax.id, type: TaxLineType.orderFee },
          context,
          (feeContext: TaxCalculationContext): ExactTaxLine =>
            evaluateOrderFee(tax, items, feeContext),
        ),
      )
      .filter(canApply),
  ];
}

function buildOpenLine(
  { exploration, subject }: ExploredTaxLine,
  decimals: number,
): TaxedLine {
  return exploration.isAnswered
    ? {
        missingInputs: [],
        options: exploration.branches.map(
          ({ assumptions, value }: TaxBranch<ExactTaxLine>): TaxOption =>
            buildLineOption(value, assumptions, decimals),
        ),
        subject,
      }
    : { missingInputs: exploration.missingInputs, options: [], subject };
}

/** The exact lines when each one has a single option, or null. */
function findSettledLines(
  exploredLines: readonly ExploredTaxLine[],
): ExactTaxLine[] | null {
  const lines: ExactTaxLine[] = exploredLines.flatMap(
    ({ exploration }: ExploredTaxLine): ExactTaxLine[] =>
      exploration.isAnswered && exploration.branches.length === 1
        ? exploration.branches.map(
            ({ value }: TaxBranch<ExactTaxLine>): ExactTaxLine => value,
          )
        : [],
  );

  return lines.length === exploredLines.length ? lines : null;
}

function selectNamedTaxRequirements(
  lines: readonly TaxedLine[],
  taxRequirements: readonly TaxRequirement[],
): TaxRequirement[] {
  const namedIds: Set<string> = new Set(
    lines
      .flatMap(
        ({
          missingInputs,
          options,
        }: TaxedLine): (MissingTaxInput | TaxAssumption)[] => [
          ...missingInputs,
          ...options.flatMap(
            ({ assumptions }: TaxOption): readonly TaxAssumption[] =>
              assumptions,
          ),
        ],
      )
      .flatMap((named: MissingTaxInput | TaxAssumption): string[] =>
        named.type === UnknownTaxFactType.requirement
          ? [named.taxRequirementId]
          : [],
      ),
  );

  return taxRequirements.filter(({ id }: TaxRequirement): boolean =>
    namedIds.has(id),
  );
}

export function calculateTaxes(
  order: TaxableOrder,
  schedule: TaxSchedule,
): TaxCalculation {
  const { currencyDecimals }: TaxableOrder = order;
  const exploredLines: ExploredTaxLine[] = exploreLines(
    buildTaxCalculationContext(order, schedule),
  );
  const settledLines: ExactTaxLine[] | null = findSettledLines(exploredLines);

  if (settledLines === null) {
    const lines: TaxedLine[] = exploredLines.map(
      (line: ExploredTaxLine): TaxedLine =>
        buildOpenLine(line, currencyDecimals),
    );

    return {
      lines,
      taxRequirements: selectNamedTaxRequirements(
        lines,
        schedule.taxRequirements,
      ),
      totals: null,
    };
  }

  const taxAmounts: Decimal[][] = roundTaxAmounts(
    settledLines,
    currencyDecimals,
  );
  const options: TaxOption[] = settledLines.map(
    (line: ExactTaxLine, index: number): TaxOption =>
      buildTaxOption(line, taxAmounts[index] ?? [], [], currencyDecimals),
  );

  return {
    lines: exploredLines.map(
      ({ subject }: ExploredTaxLine, index: number): TaxedLine => ({
        missingInputs: [],
        options: options.slice(index, index + 1),
        subject,
      }),
    ),
    taxRequirements: [],
    totals: buildTaxTotals(options, currencyDecimals),
  };
}
