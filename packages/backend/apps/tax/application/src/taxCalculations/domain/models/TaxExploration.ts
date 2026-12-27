import { type MissingTaxInput } from './MissingTaxInput.js';
import { type TaxBranch } from './TaxBranch.js';

interface AnsweredTaxExploration<TValue> {
  branches: readonly TaxBranch<TValue>[];
  isAnswered: true;
}

interface UnansweredTaxExploration {
  isAnswered: false;
  missingInputs: readonly MissingTaxInput[];
}

export type TaxExploration<TValue> =
  | AnsweredTaxExploration<TValue>
  | UnansweredTaxExploration;
