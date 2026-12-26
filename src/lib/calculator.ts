/**
 * Safe arithmetic expression evaluator using the Shunting-Yard algorithm (RPN).
 * Zero `eval`, zero `Function`.
 */

export type CalcResult =
  | { ok: true; value: number; formatted: string; steps: string[] }
  | { ok: false; error: string };

type Token =
  | { type: 'number'; value: number }
  | { type: 'op'; value: string }
  | { type: 'lparen' }
  | { type: 'rparen' };

const PRECEDENCE: Record<string, number> = {
  '+': 1,
  '-': 1,
  '*': 2,
  '/': 2,
  '%': 2,
  '^': 3,
  'u-': 4,
};

const RIGHT_ASSOC = new Set(['^', 'u-']);

function tokenize(expr: string): Token[] {
  const cleaned = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').trim();
  if (!cleaned) throw new Error('Enter an expression first');

  const tokens: Token[] = [];
  let i = 0;

  while (i < cleaned.length) {
    const ch = cleaned[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      let dotCount = 0;
      while (i < cleaned.length && /[0-9.]/.test(cleaned[i])) {
        if (cleaned[i] === '.') dotCount++;
        if (dotCount > 1) throw new Error(`Invalid number near "${numStr}."`);
        numStr += cleaned[i++];
      }
      if (numStr === '.') throw new Error('Invalid standalone decimal point');
      tokens.push({ type: 'number', value: Number(numStr) });
      continue;
    }

    if (ch === '(') {
      // Implicit multiplication: 2(3) -> 2 * (3)
      const prev = tokens[tokens.length - 1];
      if (prev && (prev.type === 'number' || prev.type === 'rparen')) {
        tokens.push({ type: 'op', value: '*' });
      }
      tokens.push({ type: 'lparen' });
      i++;
      continue;
    }

    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i++;
      continue;
    }

    if ('+-*/%^'.includes(ch)) {
      const prev = tokens[tokens.length - 1];
      const isUnary =
        !prev || prev.type === 'op' || prev.type === 'lparen';
      if (ch === '-' && isUnary) {
        tokens.push({ type: 'op', value: 'u-' });
      } else if (ch === '+' && isUnary) {
        // Ignore unary plus
      } else {
        if (isUnary) throw new Error(`Unexpected operator "${ch}"`);
        tokens.push({ type: 'op', value: ch });
      }
      i++;
      continue;
    }

    throw new Error(`Unsupported character "${ch}"`);
  }

  return tokens;
}

function toRpn(tokens: Token[]): Token[] {
  const output: Token[] = [];
  const ops: Token[] = [];

  for (const token of tokens) {
    if (token.type === 'number') {
      output.push(token);
    } else if (token.type === 'op') {
      while (ops.length > 0) {
        const top = ops[ops.length - 1];
        if (
          top.type === 'op' &&
          ((!RIGHT_ASSOC.has(token.value) && PRECEDENCE[top.value] >= PRECEDENCE[token.value]) ||
            (RIGHT_ASSOC.has(token.value) && PRECEDENCE[top.value] > PRECEDENCE[token.value]))
        ) {
          output.push(ops.pop()!);
        } else {
          break;
        }
      }
      ops.push(token);
    } else if (token.type === 'lparen') {
      ops.push(token);
    } else if (token.type === 'rparen') {
      let found = false;
      while (ops.length > 0) {
        const top = ops.pop()!;
        if (top.type === 'lparen') {
          found = true;
          break;
        }
        output.push(top);
      }
      if (!found) throw new Error('Mismatched closing parenthesis');
    }
  }

  while (ops.length > 0) {
    const top = ops.pop()!;
    if (top.type === 'lparen') throw new Error('Mismatched opening parenthesis');
    output.push(top);
  }

  return output;
}

function formatNumber(n: number): string {
  if (Object.is(n, -0)) return '0';
  if (!Number.isFinite(n)) throw new Error('Result is outside finite range');
  // Avoid floating point noise like 0.30000000000000004
  const rounded = Number(n.toPrecision(12));
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 10 }).format(rounded);
}

export function evaluateExpression(expr: string): CalcResult {
  try {
    const tokens = tokenize(expr);
    const rpn = toRpn(tokens);
    const stack: number[] = [];

    for (const token of rpn) {
      if (token.type === 'number') {
        stack.push(token.value);
        continue;
      }
      if (token.type === 'op') {
        if (token.value === 'u-') {
          if (stack.length < 1) throw new Error('Invalid negation');
          stack.push(-stack.pop()!);
          continue;
        }
        if (stack.length < 2) throw new Error('Incomplete expression');
        const b = stack.pop()!;
        const a = stack.pop()!;
        switch (token.value) {
          case '+':
            stack.push(a + b);
            break;
          case '-':
            stack.push(a - b);
            break;
          case '*':
            stack.push(a * b);
            break;
          case '/':
            if (b === 0) throw new Error('Cannot divide by zero');
            stack.push(a / b);
            break;
          case '%':
            if (b === 0) throw new Error('Modulo by zero is undefined');
            stack.push(a % b);
            break;
          case '^':
            stack.push(Math.pow(a, b));
            break;
          default:
            throw new Error(`Unknown operator "${token.value}"`);
        }
      }
    }

    if (stack.length !== 1) throw new Error('Malformed expression');
    const value = stack[0];
    const formatted = formatNumber(value);

    return {
      ok: true,
      value,
      formatted,
      steps: [
        `Parsed ${tokens.length} tokens`,
        'Converted expression to postfix notation',
        'Evaluated final value',
      ],
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to evaluate expression',
    };
  }
}
