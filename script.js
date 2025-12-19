// Simple Calculator logic

const expressionEl = document.getElementById('expression');
const resultEl = document.getElementById('result');
const buttons = document.querySelectorAll('.btn');

let expression = '';    // visible expression (uses × ÷ − +)
let resetNext = false;  // after equals, next number press clears expression

function updateDisplay() {
  expressionEl.textContent = expression;
  resultEl.textContent = expression === '' ? '0' : evaluateForDisplay(expression);
}

function evaluateForDisplay(expr) {
  // Try to compute a short preview safely; don't throw on invalid partial input
  try {
    const normalized = normalizeExpression(expr);
    const val = Function('"use strict"; return (' + normalized + ')')();
    if (val === Infinity || val === -Infinity) return 'Error';
    if (Number.isFinite(val)) {
      // limit decimals for display
      return Math.round(val * 1e12) / 1e12;
    }
  } catch (e) {
    // ignore (partial expressions like "2+")
  }
  return expr || '0';
}

function normalizeExpression(expr) {
  // convert display operators to JS operators and strip invalid chars
  return expr
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/[^\d+\-*/().]/g, '');
}

function appendNumber(num) {
  if (resetNext) {
    expression = '';
    resetNext = false;
  }

  // Prevent multiple leading zeros
  if (num === '0') {
    // if expression is empty or ends with operator, allow "0"
    const last = expression.slice(-1);
    if (expression === '' || /[+\-×÷−*/(]/.test(last)) {
      expression += '0';
      updateDisplay();
      return;
    }
  }

  // Prevent two decimals in the current number
  if (num === '.') {
    // find last number chunk
    const parts = expression.split(/[\+\-×÷−*/()]/);
    const lastNum = parts[parts.length - 1];
    if (lastNum.includes('.')) return;
    if (lastNum === '') expression += '0';
  }

  expression += num;
  updateDisplay();
}

function appendOperator(op) {
  if (expression === '' && op !== '-') {
    // only allow unary minus at start
    return;
  }
  if (resetNext) resetNext = false;

  // replace last operator if consecutive
  if (/[+\-×÷−*/]$/.test(expression)) {
    expression = expression.slice(0, -1) + op;
  } else {
    expression += op;
  }
  updateDisplay();
}

function clearAll() {
  expression = '';
  resetNext = false;
  updateDisplay();
}

function deleteLast() {
  if (resetNext) {
    clearAll();
    return;
  }
  expression = expression.slice(0, -1);
  updateDisplay();
}

function togglePlusMinus() {
  // Try to toggle sign of the last number
  // Find start index of last number
  const match = expression.match(/(.*?)([-]?\d+\.?\d*|\d*\.?\d+)$/);
  if (!match) return;
  const before = match[1] || '';
  let number = match[2];
  if (number.startsWith('-')) {
    number = number.slice(1);
  } else {
    number = '-' + number;
  }
  expression = before + number;
  updateDisplay();
}

function computeResult() {
  if (expression === '') return;
  try {
    const normalized = normalizeExpression(expression);
    // Evaluate using Function to avoid direct eval
    let value = Function('"use strict"; return (' + normalized + ')')();
    if (!Number.isFinite(value)) {
      resultEl.textContent = 'Error';
      expression = '';
      resetNext = true;
      return;
    }
    // Round to sensible precision
    value = Math.round(value * 1e12) / 1e12;
    resultEl.textContent = String(value);
    expression = String(value);
    resetNext = true;
  } catch (e) {
    resultEl.textContent = 'Error';
    expression = '';
    resetNext = true;
  }
}

buttons.forEach(btn => {
  btn.addEventListener('click', () => {
    const action = btn.dataset.action;
    const text = btn.textContent.trim();

    if (action === 'number') {
      appendNumber(text);
    } else if (action === 'operator') {
      appendOperator(text);
    } else if (action === 'clear') {
      clearAll();
    } else if (action === 'delete') {
      deleteLast();
    } else if (action === 'plus-minus') {
      togglePlusMinus();
    } else if (action === 'equals') {
      computeResult();
    }
  });
});

// Keyboard support
window.addEventListener('keydown', (e) => {
  if (e.key >= '0' && e.key <= '9') {
    appendNumber(e.key);
  } else if (e.key === '.') {
    appendNumber('.');
  } else if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
    // Map '*' and '/' to operators; display uses × and ÷ but appendOperator accepts either
    const map = { '*': '×', '/': '÷' };
    appendOperator(map[e.key] || (e.key === '-' ? '−' : e.key));
  } else if (e.key === 'Enter' || e.key === '=') {
    e.preventDefault();
    computeResult();
  } else if (e.key === 'Backspace') {
    deleteLast();
  } else if (e.key.toLowerCase() === 'c') {
    clearAll();
  }
});

// initialize
updateDisplay();
