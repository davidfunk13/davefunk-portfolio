import astro from 'eslint-plugin-astro';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

const noComments = {
  create: (context) => ({
    Program() {
      context.sourceCode.getAllComments().forEach(({ loc }) => {
        context.report({ loc, message: 'No comments. Rename instead.' });
      });
    },
  }),
};

const styleWrites = [
  'AssignmentExpression[left.type="MemberExpression"][left.object.type="MemberExpression"][left.object.property.name="style"]',
  'AssignmentExpression[left.type="MemberExpression"][left.property.name="style"]',
  'CallExpression[callee.property.name="setAttribute"]:matches([arguments.0.value="style"], [arguments.0.quasis.0.value.raw="style"])',
  'CallExpression > MemberExpression.arguments[property.name="style"]',
  'MemberExpression[property.name="attributeStyleMap"]',
  'CallExpression[callee.property.name="setProperty"]:not([arguments.0.value=/^--/], [arguments.0.quasis.0.value.raw=/^--/])',
];

export default defineConfig(
  { ignores: ['dist', '.astro'] },
  ...tseslint.configs.strict,
  ...tseslint.configs.stylistic,
  ...astro.configs.recommended,
  {
    plugins: { local: { rules: { 'no-comments': noComments } } },
    rules: {
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      '@typescript-eslint/consistent-type-assertions': ['error', { assertionStyle: 'never' }],
      '@typescript-eslint/explicit-module-boundary-types': 'error',
      'no-restricted-syntax': [
        'error',
        { selector: 'IfStatement[alternate]', message: 'Return early.' },
        { selector: 'TSEnumDeclaration', message: 'Use an as const object.' },
        { selector: 'AstroHTMLComment', message: 'No comments. Rename instead.' },
        { selector: 'TSUnknownKeyword', message: 'Name the real type.' },
        { selector: 'TSNeverKeyword', message: 'Name the real type.' },
        {
          selector: 'BinaryExpression > UnaryExpression[operator="typeof"]',
          message: 'Narrow with a type guard or instanceof.',
        },
        {
          selector: ':not(TSTypeAliasDeclaration, TSIntersectionType) > TSTypeLiteral',
          message: 'Name the object type.',
        },
        {
          selector:
            ':matches(JSXAttribute, AstroShorthandAttribute, AstroTemplateLiteralAttribute)[name.name="style"]',
          message:
            'No inline styles. Choose the value with an attribute and set it in the stylesheet.',
        },
        {
          selector: 'JSXAttribute[name.namespace.name="define"][name.name.name="vars"]',
          message: 'No define:vars. Pass config values to Sass through src/config/sass-modules.ts.',
        },
        {
          selector: `:matches(${styleWrites.join(', ')})`,
          message:
            'Scripts may only set custom properties. Keep the declaration in the stylesheet.',
        },
      ],
      'no-restricted-imports': ['error', { patterns: ['../*'] }],
      'local/no-comments': 'error',
    },
  },
);
