const screen = document.getElementById("screen");
const historyEl = document.getElementById("history");
const buttons = document.querySelectorAll(".btn");

let currentInput = "";
let lastResult = "";

function updateDisplay() {
  screen.value = currentInput || lastResult || "";
}

function clearAll() {
  currentInput = "";
  lastResult = "";
  historyEl.textContent = "";
  updateDisplay();
}

function backspace() {
  currentInput = currentInput.slice(0, -1);
  updateDisplay();
}

function isOperator(char) {
  return ["+", "-", "*", "/"].includes(char);
}

function appendValue(value) {
  const lastChar = currentInput.slice(-1);

  // Prevent two operators in a row
  if (isOperator(value)) {
    if (!currentInput && lastResult) {
      // Start a new expression from the last result
      currentInput = lastResult + value;
      updateDisplay();
      return;
    }
    if (!currentInput || isOperator(lastChar)) return;
  }

  // Prevent multiple decimals in a single number chunk
  if (value === ".") {
    const parts = currentInput.split(/[\+\-\*\/]/);
    const lastPart = parts[parts.length - 1];
    if (lastPart.includes(".")) return;
  }

  currentInput += value;
  updateDisplay();
}

function calculate() {
  if (!currentInput) return;

  const lastChar = currentInput.slice(-1);
  if (isOperator(lastChar)) {
    // Remove trailing operator for safe eval
    currentInput = currentInput.slice(0, -1);
  }

  try {
    // eslint-disable-next-line no-eval
    const result = eval(currentInput);
    historyEl.textContent = currentInput + " =";
    lastResult = String(result);
    currentInput = "";
    updateDisplay();
  } catch (e) {
    lastResult = "Error";
    currentInput = "";
    updateDisplay();
  }
}

function handleButtonClick(e) {
  const btn = e.currentTarget;
  const action = btn.dataset.action;
  const value = btn.dataset.value;

  if (action === "clear") {
    clearAll();
  } else if (action === "backspace") {
    backspace();
  } else if (action === "equals") {
    calculate();
  } else if (value != null) {
    appendValue(value);
  }
}

buttons.forEach((btn) => {
  btn.addEventListener("click", handleButtonClick);
});

// Keyboard support
function flashButton(selector) {
  const btn = document.querySelector(selector);
  if (!btn) return;
  btn.classList.add("active");
  setTimeout(() => btn.classList.remove("active"), 120);
}

document.addEventListener("keydown", (e) => {
  const key = e.key;

  if (/\d/.test(key)) {
    appendValue(key);
    flashButton(`.btn[data-value="${key}"]`);
  } else if (key === ".") {
    appendValue(".");
    flashButton('.btn[data-value="."]');
  } else if (key === "+" || key === "-" || key === "*" || key === "/") {
    appendValue(key);
    flashButton(`.btn[data-value="${key}"]`);
  } else if (key === "Enter" || key === "=") {
    e.preventDefault();
    calculate();
    flashButton('[data-action="equals"]');
  } else if (key === "Backspace") {
    backspace();
    flashButton('[data-action="backspace"]');
  } else if (key === "Escape") {
    clearAll();
    flashButton('[data-action="clear"]');
  }
});


