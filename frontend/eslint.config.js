import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'

const featureMessage = 'Import another feature through its index.js, not its internal files.'

export default defineConfig([
  globalIgnores(['dist', 'coverage', 'public']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
      prettier,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [{ regex: 'features/[^/]+/(?!index(\\.js)?$).+', message: featureMessage }],
        },
      ],
    },
  },
  {
    // Inside a feature, "../wallet/walletSlice" also reaches into another feature.
    files: ['src/features/**/*.{js,jsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex:
                '^\\.\\./(?!\\.\\.)[^/]+/(?!index(\\.js)?$).+|features/[^/]+/(?!index(\\.js)?$).+',
              message: featureMessage,
            },
          ],
        },
      ],
    },
  },
  {
    files: ['**/*.test.{js,jsx}', 'src/test/**'],
    languageOptions: { globals: globals.vitest },
  },
])
