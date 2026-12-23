import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'

export default tseslint.config({
  extends: [js.configs.recommended, ...tseslint.configs.recommended],
  files: ['**/*.{ts,tsx}'],
  ignores: ['dist'],
  languageOptions: {
    ecmaVersion: 2020,
    globals: globals.browser,
  },
  plugins: {
    'react-hooks': reactHooks,
    'react-refresh': reactRefresh,
  },
  rules: {
    ...reactHooks.configs.recommended.rules,
    'react-refresh/only-export-components': [
      'warn',
      { allowConstantExport: true },
    ],
  },
}, {
  // Record modules hold page data (and the JSX helpers that render it) and context modules pair a
  // provider with its hook. Neither is a component-only file, so Fast Refresh's rule does not apply.
  files: ['src/lib/records/**/*.{ts,tsx}', 'src/context/**/*.{ts,tsx}'],
  rules: {
    'react-refresh/only-export-components': 'off',
  },
})
