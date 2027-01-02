import { Alert } from '../../common/components/Alert.tsx';
import { describeCheckoutIssue } from '../calculations/describeCheckoutIssue.ts';
import { type CheckoutIssue } from '../models/CheckoutIssue.ts';

interface CheckoutIssueListProps {
  issues: readonly CheckoutIssue[];
}

export function CheckoutIssueList({
  issues,
}: CheckoutIssueListProps): React.JSX.Element | null {
  const sentences: ReadonlySet<string> = new Set(
    issues.map(describeCheckoutIssue),
  );

  return sentences.size === 0 ? null : (
    <Alert tone="error">
      <ul className="space-y-1">
        {[...sentences].map((sentence: string): React.JSX.Element => (
          <li className="wrap-anywhere" key={sentence}>
            {sentence}
          </li>
        ))}
      </ul>
    </Alert>
  );
}
