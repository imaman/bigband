// Type-aware lint configuration, used by `yarn lint` (and therefore CI) but NOT by the pre-commit hook.
//
// Type information requires building a TypeScript program per module, which roughly doubles ESLint's run time.
// That is fine for a CI run but not for every commit, so lint-staged keeps using the plain `.eslintrc.js` and the
// rules below run only here.
module.exports = {
  extends: ['./.eslintrc.js'],
  plugins: ['@typescript-eslint'],
  overrides: [
    {
      files: ['*.ts', '*.mts', '*.tsx'],
      parserOptions: {
        // `project: true` resolves each file against the nearest tsconfig.json, i.e. the one build-raptor writes per
        // module while planning a build. On a fresh clone run `yarn build` (or `build-raptor generate-tsconfig`) before
        // `yarn lint`. Do not put that call in the `lint` script itself: CI runs `yarn lint` inside a build-raptor task,
        // and a nested build-raptor crashes on the scrubbed `s3_cache` env var.
        project: true,
        tsconfigRootDir: __dirname,
      },
      rules: {
        // Node removes an API only after it has been runtime-deprecated (and marked @deprecated in @types/node) for
        // at least one major, so this rule catches "compiles against @types/node@22 but gone at runtime on 24".
        '@typescript-eslint/no-deprecated': 'error',
      },
    },
    {
      // Tool configs at a module's root (e.g. a vite.config.ts) are outside the generated tsconfig's include
      // list, so they cannot be type-checked; lint them without type information.
      files: ['modules/*/*.ts', 'modules/*/*.mts'],
      parserOptions: {
        project: null,
      },
      rules: {
        '@typescript-eslint/no-deprecated': 'off',
      },
    },
    {
      // brainbox's UI is outside the generated tsconfig.json (it needs the DOM lib, which conflicts with the Workers
      // types), so resolve it against its own tsconfig.
      files: ['modules/brainbox/ui/**'],
      parserOptions: {
        project: './modules/brainbox/tsconfig-ui.json',
      },
    },
  ],
}
