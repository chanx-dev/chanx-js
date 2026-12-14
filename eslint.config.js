import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      '**/dist/**',
      '**/node_modules/**',
      'conformance/generated/**',
      'conformance-js/generated/**',
      'docs/api/**',
      'docs/.vitepress/dist/**',
      'docs/.vitepress/cache/**',
      '**/tests/__fixtures__/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  prettier,
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { ignoreRestSiblings: true, argsIgnorePattern: '^_' },
      ],
    },
  },
  {
    // Nest injects by the constructor's parameter types, so those imports must stay values.
    files: ['packages/nestjs/**/*.ts'],
    languageOptions: {
      parserOptions: { emitDecoratorMetadata: true, experimentalDecorators: true },
    },
  },
  {
    // Run by Bun and Deno, with their globals.
    files: ['packages/server/tests/runtimes/**'],
    languageOptions: {
      globals: Object.fromEntries(
        [
          'Bun',
          'Deno',
          'WebSocket',
          'TextEncoder',
          'console',
          'process',
          'setTimeout',
        ].map((name) => [name, 'readonly']),
      ),
    },
  },
  {
    // Hand-written plain JavaScript, type-checked by tsc through checkJs instead.
    files: ['conformance-js/**/*.js'],
    languageOptions: { globals: { console: 'readonly' } },
  },
  {
    // Plain JavaScript run by Node, outside the TypeScript projects.
    files: ['scripts/**/*.mjs'],
    languageOptions: {
      globals: { console: 'readonly', process: 'readonly', URL: 'readonly' },
    },
  },
  {
    // React-only. The other bindings expose functions named `useChannel` too, and a
    // Vue `setup()` calling one is not a React hook violation.
    files: ['packages/client/src/react/**', '**/*.tsx'],
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // A connection only exists once the effect has run, and a shared socket may
      // already be open, so it never fires an initial status change. Publishing both
      // from the effect is the one correct order here.
      'react-hooks/set-state-in-effect': 'off',
    },
  },
);
