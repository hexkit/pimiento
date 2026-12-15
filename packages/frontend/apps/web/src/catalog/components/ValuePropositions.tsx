import { RotateCcw, ShieldCheck, Truck } from 'lucide-react';

export function ValuePropositions(): React.JSX.Element {
  return (
    <section
      aria-labelledby="why-pimiento-heading"
      className="mx-auto max-w-6xl px-6 py-16"
      id="why-pimiento"
    >
      <h2
        className="mb-8 font-display text-3xl font-extrabold tracking-tight"
        id="why-pimiento-heading"
      >
        Why Pimiento
      </h2>
      <ul className="grid gap-6 md:grid-cols-3">
        <li className="space-y-3 rounded-3xl bg-pepper-600 p-6 text-white">
          <Truck aria-hidden className="size-7" />
          <h3 className="font-display text-xl font-bold">Next-day delivery</h3>
          <p className="text-pepper-50">
            Order before 10 pm and we deliver tomorrow. Free over €40.
          </p>
        </li>
        <li className="space-y-3 rounded-3xl bg-purple-200 p-6 text-purple-950">
          <RotateCcw aria-hidden className="size-7" />
          <h3 className="font-display text-xl font-bold">Easy returns</h3>
          <p>Not happy with something? We refund it, no questions asked.</p>
        </li>
        <li className="space-y-3 rounded-3xl bg-lime-200 p-6 text-lime-950">
          <ShieldCheck aria-hidden className="size-7" />
          <h3 className="font-display text-xl font-bold">Safe accounts</h3>
          <p>Confirmed emails and secure sessions keep your account yours.</p>
        </li>
      </ul>
    </section>
  );
}
