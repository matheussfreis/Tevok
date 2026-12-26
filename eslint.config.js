import firebaseRules from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'dev-dist/**/*', 'node_modules/**/*', 'functions/**/*'],
  },
  {
    files: ['**/*.rules'],
    ...firebaseRules.configs['flat/recommended'],
  },
];
