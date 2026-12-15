import baseConfig from '@inversifyjs/foundation-oxlint-config';
import { defineConfig, type DummyRuleMap, type OxlintOverride } from 'oxlint';

const BACKEND_SPEC_FILE_PATTERN: string = '**/*.spec.ts';

function findBackendSpecRules(): DummyRuleMap {
  const specOverride: OxlintOverride | undefined = baseConfig.overrides?.find(
    (override: OxlintOverride): boolean =>
      override.files.includes(BACKEND_SPEC_FILE_PATTERN),
  );

  return specOverride?.rules ?? {};
}

export default defineConfig({
  extends: [baseConfig],
  overrides: [
    {
      files: ['**/*.spec.tsx'],
      rules: findBackendSpecRules(),
    },
    {
      files: ['src/app/layout.tsx'],
      rules: {
        'require-extensions/require-extensions': 'off',
      },
    },
  ],
  plugins: ['eslint', 'typescript', 'vitest', 'react', 'jsx-a11y', 'nextjs'],
  rules: {
    'jsx-a11y/alt-text': 'error',
    'jsx-a11y/anchor-has-content': 'error',
    'jsx-a11y/anchor-is-valid': 'error',
    'jsx-a11y/aria-props': 'error',
    'jsx-a11y/aria-proptypes': 'error',
    'jsx-a11y/aria-role': 'error',
    'jsx-a11y/aria-unsupported-elements': 'error',
    'jsx-a11y/autocomplete-valid': 'error',
    'jsx-a11y/click-events-have-key-events': 'error',
    'jsx-a11y/heading-has-content': 'error',
    'jsx-a11y/html-has-lang': 'error',
    'jsx-a11y/interactive-supports-focus': 'error',
    'jsx-a11y/label-has-associated-control': 'error',
    'jsx-a11y/no-aria-hidden-on-focusable': 'error',
    'jsx-a11y/no-autofocus': 'error',
    'jsx-a11y/no-redundant-roles': 'error',
    'jsx-a11y/no-static-element-interactions': 'error',
    'jsx-a11y/role-has-required-aria-props': 'error',
    'jsx-a11y/role-supports-aria-props': 'error',
    'jsx-a11y/tabindex-no-positive': 'error',
    'nextjs/inline-script-id': 'error',
    'nextjs/no-assign-module-variable': 'error',
    'nextjs/no-async-client-component': 'error',
    'nextjs/no-css-tags': 'error',
    'nextjs/no-head-element': 'error',
    'nextjs/no-html-link-for-pages': 'error',
    'nextjs/no-img-element': 'error',
    'nextjs/no-sync-scripts': 'error',
    'nextjs/no-typos': 'error',
    'react/button-has-type': 'error',
    'react/exhaustive-deps': 'error',
    'react/jsx-key': 'error',
    'react/jsx-no-constructed-context-values': 'error',
    'react/jsx-no-duplicate-props': 'error',
    'react/jsx-no-script-url': 'error',
    'react/jsx-no-target-blank': 'error',
    'react/jsx-no-undef': 'error',
    'react/jsx-no-useless-fragment': 'error',
    'react/no-array-index-key': 'error',
    'react/no-children-prop': 'error',
    'react/no-danger': 'error',
    'react/no-danger-with-children': 'error',
    'react/no-unknown-property': 'error',
    'react/no-unstable-nested-components': 'error',
    'react/rules-of-hooks': 'error',
    'react/self-closing-comp': 'error',
    'react/void-dom-elements-no-children': 'error',
  },
});
