import { ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { use } from 'react';

import { buildButtonClassName } from '../../common/calculations/buildButtonClassName.ts';

interface AdministrationLinkProps {
  canOpenAdministration: Promise<boolean>;
}

export function AdministrationLink({
  canOpenAdministration,
}: AdministrationLinkProps): React.JSX.Element | null {
  return use(canOpenAdministration) ? (
    <Link className={buildButtonClassName('secondary')} href="/admin">
      <ShieldCheck aria-hidden className="size-4" />
      Administration
    </Link>
  ) : null;
}
