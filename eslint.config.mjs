import ts from 'typescript-eslint';
export default [
  ...ts.configs.recommended,
  {files:['src/**/*.ts','e2e/**/*.js','playwright.config.js'],
   rules:{'eqeqeq':'error','no-unreachable':'error','prefer-const':'error','no-dupe-keys':'error'}}
];
