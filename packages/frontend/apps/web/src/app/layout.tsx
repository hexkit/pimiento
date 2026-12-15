import './globals.css';

import { type Metadata } from 'next';

export const metadata: Metadata = {
  description:
    'Fresh produce, pantry staples and kitchen goods from local growers, delivered.',
  title: {
    default: 'Pimiento',
    template: '%s · Pimiento',
  },
};

export default function RootLayout({
  children,
}: LayoutProps<'/'>): React.JSX.Element {
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
