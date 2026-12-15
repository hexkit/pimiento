import { catalogToneClassNames } from '../data/catalogToneClassNames.ts';
import { categories } from '../data/categories.ts';
import { type Category } from '../models/Category.ts';

export function CategoryGrid(): React.JSX.Element {
  return (
    <section
      aria-labelledby="categories-heading"
      className="mx-auto max-w-6xl px-6 py-16"
      id="categories"
    >
      <div className="mb-8 space-y-2">
        <h2
          className="font-display text-3xl font-extrabold tracking-tight"
          id="categories-heading"
        >
          Shop by category
        </h2>
        <p className="text-stone-600">
          Everything for the week, in one basket.
        </p>
      </div>
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {categories.map(
          ({
            description,
            icon: Icon,
            name,
            tone,
          }: Category): React.JSX.Element => (
            <li
              className="flex flex-col items-start gap-4 rounded-3xl bg-white p-5 ring-1 ring-stone-200 transition hover:-translate-y-0.5 hover:shadow-md"
              key={name}
            >
              <span
                className={`rounded-2xl p-3 ${catalogToneClassNames[tone]}`}
              >
                <Icon aria-hidden className="size-6" />
              </span>
              <div>
                <h3 className="font-semibold">{name}</h3>
                <p className="text-sm text-stone-500">{description}</p>
              </div>
            </li>
          ),
        )}
      </ul>
    </section>
  );
}
