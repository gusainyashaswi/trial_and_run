"use strict";

const VALID_OPERATIONS = new Set(["+", "-", "*", "/"]);

let leftOperand;
let operation;
let entry;
let resetEntry;
let error;

clear();

function enterDigit(digit) {
  if (error) return;

  if (!Number.isInteger(digit) || digit < 0 || digit > 9) {
    throw new TypeError("digit must be an integer from 0 to 9");
  }

  if (resetEntry) {
    entry = String(digit);
    resetEntry = false;
    return;
  }

  entry = entry === "0" ? String(digit) : `${entry}${digit}`;
}

function setOperation(nextOperation) {
  if (error) return;

  if (!VALID_OPERATIONS.has(nextOperation)) {
    throw new TypeError("operation must be one of +, -, *, /");
  }

  if (operation && !resetEntry) {
    const computed = compute(leftOperand, operation, Number(entry));
    if (computed === null) return;
    leftOperand = computed;
    entry = String(computed);
  } else if (!operation) {
    leftOperand = Number(entry);
  }

  operation = nextOperation;
  resetEntry = true;
}

function equals() {
  if (error || !operation || resetEntry) return;

  const computed = compute(leftOperand, operation, Number(entry));
  if (computed === null) return;

  entry = String(computed);
  leftOperand = computed;
  operation = undefined;
  resetEntry = true;
}

function backspace() {
  if (error) return;

  if (resetEntry && operation !== undefined) {
    entry = "0";
  } else {
    const nextEntry = entry.slice(0, -1);
    entry = nextEntry === "" || nextEntry === "-" ? "0" : nextEntry;
  }

  resetEntry = false;
}

function clear() {
  leftOperand = undefined;
  operation = undefined;
  entry = "0";
  resetEntry = false;
  error = null;
}

function getState() {
  const hasOperation = operation !== undefined;
  const expression = hasOperation
    ? `${leftOperand} ${operation}${resetEntry ? "" : ` ${entry}`}`
    : entry;

  return {
    expression,
    result: error ? null : Number(entry),
    error,
  };
}

function compute(left, operator, right) {
  if (operator === "/" && right === 0) {
    error = "Cannot divide by zero";
    return null;
  }

  switch (operator) {
    case "+":
      return left + right;
    case "-":
      return left - right;
    case "*":
      return left * right;
    case "/":
      return left / right;
    default:
      throw new TypeError("operation must be one of +, -, *, /");
  }
}

module.exports = { enterDigit, setOperation, equals, backspace, clear, getState };
