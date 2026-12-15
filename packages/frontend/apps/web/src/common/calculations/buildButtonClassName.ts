import { type ButtonVariant } from '../models/ButtonVariant.ts';

const BASE_CLASS_NAME: string =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60';

const VARIANT_CLASS_NAMES: Readonly<Record<ButtonVariant, string>> = {
  primary:
    'bg-pepper-600 text-white shadow-sm shadow-pepper-600/30 hover:bg-pepper-700',
  secondary: 'bg-white text-ink ring-1 ring-stone-300 hover:bg-stone-100',
};

export function buildButtonClassName(variant: ButtonVariant): string {
  return `${BASE_CLASS_NAME} ${VARIANT_CLASS_NAMES[variant]}`;
}
