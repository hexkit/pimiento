import Image from 'next/image';
import Link from 'next/link';

interface LogoProps {
  isWordmarkHiddenOnPhones?: boolean;
}

export function Logo({
  isWordmarkHiddenOnPhones = false,
}: LogoProps): React.JSX.Element {
  return (
    <Link
      aria-label="pimiento"
      className="flex shrink-0 items-center gap-2 rounded-full"
      href="/"
    >
      <Image alt="" height={40} preload src="/logo.png" width={40} />
      <span
        className={`font-display text-2xl font-extrabold tracking-tight text-pepper-600 ${isWordmarkHiddenOnPhones ? 'hidden sm:inline' : ''}`}
      >
        pimiento
      </span>
    </Link>
  );
}
