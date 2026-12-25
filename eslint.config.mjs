export default [{
  files: ['bay.js','studio.js'],
  languageOptions: { globals: {window:'readonly',document:'readonly'} },
  rules: {
    'no-undef':'error', 'no-unused-vars':'error', 'no-unreachable':'error',
    'no-redeclare':'error', 'prefer-const':'error', 'eqeqeq':'error',
    'complexity':['error',10], 'max-lines-per-function':['error',40]
  }
}];
