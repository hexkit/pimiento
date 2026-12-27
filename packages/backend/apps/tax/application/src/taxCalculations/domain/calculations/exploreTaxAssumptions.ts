import { type MissingTaxInput } from '../models/MissingTaxInput.js';
import { type TaxAssumption } from '../models/TaxAssumption.js';
import { type TaxBranch } from '../models/TaxBranch.js';
import { TaxCurrencyMismatchError } from '../models/TaxCurrencyMismatchError.js';
import { type TaxExploration } from '../models/TaxExploration.js';
import { type TaxQuestion } from '../models/TaxQuestion.js';
import { type UnknownTaxAddressField } from '../models/UnknownTaxAddressField.js';
import { type UnknownTaxAttribute } from '../models/UnknownTaxAttribute.js';
import { type UnknownTaxFact } from '../models/UnknownTaxFact.js';
import { UnknownTaxFactsError } from '../models/UnknownTaxFactsError.js';
import { UnknownTaxFactType } from '../models/UnknownTaxFactType.js';
import { type UnknownTaxRequirement } from '../models/UnknownTaxRequirement.js';
import { buildTaxAssumptions } from './buildTaxAssumptions.js';
import { buildTaxQuestion } from './buildTaxQuestion.js';
import { serializeValue } from './serializeValue.js';
import { uniqueValues } from './uniqueValues.js';

const MAXIMUM_BRANCHES: number = 32;
const MAXIMUM_EVALUATIONS: number = 1024;

function isTaxQuestion(fact: UnknownTaxFact): fact is TaxQuestion {
  return (
    fact.type === UnknownTaxFactType.buyerKind ||
    fact.type === UnknownTaxFactType.requirement
  );
}

function isTaxInput(
  fact: UnknownTaxFact,
): fact is UnknownTaxAddressField | UnknownTaxAttribute {
  return (
    fact.type === UnknownTaxFactType.addressField ||
    fact.type === UnknownTaxFactType.attribute
  );
}

function isTaxRequirement(fact: UnknownTaxFact): fact is UnknownTaxRequirement {
  return fact.type === UnknownTaxFactType.requirement;
}

function askForTaxRequirement(
  assumptions: readonly TaxAssumption[],
): MissingTaxInput[] {
  return assumptions.map(buildTaxQuestion).filter(isTaxRequirement).slice(0, 1);
}

/**
 * Evaluates once for each possible answer to what is unknown. Answers that
 * change nothing are merged. When too many are left, it asks for one of the tax
 * requirements instead. An answer that leads to an amount in another currency
 * cannot be calculated, so it asks for the answer, and throws when every one
 * leads there.
 */
export function exploreTaxAssumptions<TValue>(
  knownAssumptions: readonly TaxAssumption[],
  evaluate: (assumptions: readonly TaxAssumption[]) => TValue,
  serialize: (value: TValue) => string,
): TaxExploration<TValue> {
  let evaluations: number = 0;

  function mergeBranches(
    branchesByAnswer: readonly (readonly TaxBranch<TValue>[])[],
    answers: readonly TaxAssumption[],
  ): TaxExploration<TValue> {
    const [firstText, ...otherTexts]: string[] = branchesByAnswer.map(
      (branches: readonly TaxBranch<TValue>[]): string =>
        serializeValue(
          branches.map(({ assumptions, value }: TaxBranch<TValue>): unknown => [
            assumptions,
            serialize(value),
          ]),
        ),
    );

    if (otherTexts.every((text: string): boolean => text === firstText)) {
      return { branches: branchesByAnswer[0] ?? [], isAnswered: true };
    }

    const branches: TaxBranch<TValue>[] = answers.flatMap(
      (answer: TaxAssumption, index: number): TaxBranch<TValue>[] =>
        (branchesByAnswer[index] ?? []).map(
          ({ assumptions, value }: TaxBranch<TValue>): TaxBranch<TValue> => ({
            assumptions: [answer, ...assumptions],
            value,
          }),
        ),
    );

    return branches.length > MAXIMUM_BRANCHES
      ? {
          isAnswered: false,
          missingInputs: askForTaxRequirement(
            branches.flatMap(
              (branch: TaxBranch<TValue>): readonly TaxAssumption[] =>
                branch.assumptions,
            ),
          ),
        }
      : { branches, isAnswered: true };
  }

  /** Null when the answer leads to an amount in another currency. */
  function exploreAnswer(
    assumptions: readonly TaxAssumption[],
  ): TaxExploration<TValue> | null {
    try {
      return explore(assumptions);
    } catch (error: unknown) {
      if (TaxCurrencyMismatchError.is(error)) {
        return null;
      }

      throw error;
    }
  }

  function exploreAnswers(
    assumptions: readonly TaxAssumption[],
    question: TaxQuestion,
  ): TaxExploration<TValue> {
    const answers: TaxAssumption[] = buildTaxAssumptions(question);
    const branchesByAnswer: (readonly TaxBranch<TValue>[])[] = [];
    const missingInputs: MissingTaxInput[] = [];

    const explorations: (TaxExploration<TValue> | null)[] = [];

    for (const answer of answers) {
      const exploration: TaxExploration<TValue> | null = exploreAnswer([
        ...assumptions,
        answer,
      ]);

      explorations.push(exploration);

      if (exploration === null) {
        missingInputs.push(question);
      } else if (exploration.isAnswered) {
        branchesByAnswer.push(exploration.branches);
      } else if (exploration.missingInputs.some(isTaxRequirement)) {
        return exploration;
      } else {
        missingInputs.push(...exploration.missingInputs);
      }
    }

    if (
      explorations.every(
        (exploration: TaxExploration<TValue> | null): boolean =>
          exploration === null,
      )
    ) {
      throw new TaxCurrencyMismatchError();
    }

    return missingInputs.length > 0
      ? { isAnswered: false, missingInputs: uniqueValues(missingInputs) }
      : mergeBranches(branchesByAnswer, answers);
  }

  function explore(
    assumptions: readonly TaxAssumption[],
  ): TaxExploration<TValue> {
    evaluations++;

    try {
      return {
        branches: [{ assumptions: [], value: evaluate(assumptions) }],
        isAnswered: true,
      };
    } catch (error: unknown) {
      if (!UnknownTaxFactsError.is(error)) {
        throw error;
      }

      const missingInputs: MissingTaxInput[] = error.facts.filter(isTaxInput);
      const question: TaxQuestion | undefined = error.facts.find(isTaxQuestion);

      if (missingInputs.length > 0) {
        return {
          isAnswered: false,
          missingInputs: uniqueValues(missingInputs),
        };
      }

      if (question === undefined) {
        throw new TaxCurrencyMismatchError();
      }

      return evaluations > MAXIMUM_EVALUATIONS
        ? {
            isAnswered: false,
            missingInputs: askForTaxRequirement([
              ...assumptions,
              ...buildTaxAssumptions(question),
            ]),
          }
        : exploreAnswers(assumptions, question);
    }
  }

  return explore(knownAssumptions);
}
