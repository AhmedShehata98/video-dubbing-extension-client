import js from '@eslint/js';
import importPlugin from 'eslint-plugin-import';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import autoImports from './.wxt/eslint-auto-imports.mjs';

const moduleNames = ['dubbing', 'settings', 'overlay'];

export default tseslint.config(
  { ignores: ['.output/**', '.wxt/**', 'node_modules/**'] },
  js.configs.recommended,
  tseslint.configs.strict,
  reactHooks.configs.flat.recommended,
  autoImports,
  {
    files: ['**/*.{ts,tsx,mjs,js}'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    plugins: { import: importPlugin },
    settings: { 'import/resolver': { typescript: true } },
    rules: {
      'import/no-restricted-paths': [
        'error',
        {
          zones: [
            // A module's internals are private; import it through its index.ts.
            ...moduleNames.map((name) => ({
              target: moduleNames
                .filter((other) => other !== name)
                .map((other) => `./src/modules/${other}`)
                .concat('./entrypoints'),
              from: `./src/modules/${name}`,
              except: ['./index.ts'],
            })),
            { target: './src/shared', from: './src/modules' },
          ],
        },
      ],
    },
  },
);
