import stylistic from '@stylistic/eslint-plugin';

const spacedKeywords = new Set(['do', 'for', 'if', 'else', 'switch', 'case', 'try', 'catch', 'void', 'while', 'with', 'return', 'typeof', 'function']);
const spacedOperators = new Set(['=', '+', '-', '/', '*', '==', '===', '!=', '!==']);
const noSpacePrefix = new Set(['++', '--', '+', '-', '~', '!']);

const originalStyle = {
  rules: {
    spacing: {
      create(context) {
        const source = context.sourceCode;
        const textBetween = (a, b) => source.text.slice(a.range[1], b.range[0]);
        const report = (token, message) => context.report({node: token, message});
        function checkBinary(node) {
          const left = node.type === 'VariableDeclarator' ? node.id : node.left;
          const right = node.type === 'VariableDeclarator' ? node.init : node.right;
          const operator = node.type === 'VariableDeclarator' ? '=' : node.operator;
          if (!right || !spacedOperators.has(operator)) return;
          const token = source.getFirstTokenBetween(left, right, token => token.value === operator);
          const before = source.getTokenBefore(token);
          const after = source.getTokenAfter(token);
          if (!/\s/.test(textBetween(before, token))) report(token, 'Whitespace required before binary operator.');
          if (!/\s/.test(textBetween(token, after))) report(token, 'Whitespace required after binary operator.');
          if (operator === '+' && token.loc.end.line !== after.loc.start.line) report(token, 'Line break after + is disallowed.');
        }
        function checkPrefix(node) {
          if (!node.prefix || !noSpacePrefix.has(node.operator)) return;
          const token = source.getFirstToken(node);
          const next = source.getTokenAfter(token);
          if (textBetween(token, next)) report(token, 'Whitespace after prefix operator is disallowed.');
        }
        function checkBlock(node) {
          if (node.type === 'BlockStatement' && ['Program', 'BlockStatement', 'SwitchCase'].includes(node.parent.type)) return;
          const open = source.getFirstToken(node);
          const before = source.getTokenBefore(open);
          if (before && before.loc.end.line !== open.loc.start.line) report(open, 'Line break before block is disallowed.');
        }
        return {
          BinaryExpression: checkBinary,
          AssignmentExpression: checkBinary,
          LogicalExpression: checkBinary,
          VariableDeclarator: checkBinary,
          UnaryExpression: checkPrefix,
          UpdateExpression: checkPrefix,
          BlockStatement: checkBlock,
          ClassBody: checkBlock,
          SwitchStatement(node) {
            const open = source.getTokenAfter(node.discriminant, token => token.value === '{');
            const before = source.getTokenBefore(open);
            if (before.loc.end.line !== open.loc.start.line) report(open, 'Line break before switch block is disallowed.');
          },
          'Program:exit'(node) {
            const tokens = source.getTokens(node, {includeComments: true});
            for (let i = 0; i < tokens.length; i++) {
              const token = tokens[i], previous = source.getTokenBefore(token), next = source.getTokenAfter(token, {includeComments: true});
              if (token.type === 'Punctuator' && token.value === ',' && previous && textBetween(previous, token)) report(token, 'Whitespace before comma is disallowed.');
              if (token.type === 'Keyword' && token.value === 'else' && previous && previous.loc.end.line === token.loc.start.line) report(token, 'Else must start on a new line.');
              if (token.type === 'Keyword' && spacedKeywords.has(token.value) && next && next.value !== ';' && textBetween(token, next) !== ' ') report(token, 'One space required after keyword.');
              if (token.type === 'Line') {
                const value = token.value.replace(/^[#=]/, '');
                if (value && value[0] !== ' ') report(token, 'Space required after line comment.');
              }
            }
          }
        };
      }
    }
  }
};

export default [{
  files: ['Gruntfile.js', 'app.js', 'test/**/*.js'],
  languageOptions: {ecmaVersion: 2015, sourceType: 'commonjs'},
  plugins: {'@stylistic': stylistic, original: originalStyle},
  rules: {
    'original/spacing': 'error',
    'no-empty': 'error',
    'no-multi-str': 'error',
    'prefer-template': 'error',
    '@stylistic/no-multiple-empty-lines': ['error', {max: 1}],
    '@stylistic/no-multi-spaces': ['error', {ignoreEOLComments: true}],
    '@stylistic/array-bracket-spacing': ['error', 'never'],
    '@stylistic/computed-property-spacing': ['error', 'never'],
    '@stylistic/indent': ['error', 'tab', {ignoredNodes: ['CallExpression']}],
    '@stylistic/quotes': ['error', 'single'],
    '@stylistic/semi': ['error', 'always'],
    '@stylistic/no-trailing-spaces': 'error',
    '@stylistic/eol-last': ['error', 'always'],
    '@stylistic/dot-location': ['error', 'property']
  }
}];
