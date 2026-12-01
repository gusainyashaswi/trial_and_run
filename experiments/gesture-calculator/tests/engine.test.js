"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const calculator = require("../src/calculator/engine.js");

test.beforeEach(() => calculator.clear());

test("enters consecutive digits into the current number", () => {
  calculator.enterDigit(1);
  calculator.enterDigit(2);
  calculator.enterDigit(3);

  assert.deepEqual(calculator.getState(), {
    expression: "123",
    result: 123,
    error: null,
  });
});

test("calculates every supported operation", () => {
  const cases = [
    [8, "+", 2, 10],
    [8, "-", 2, 6],
    [8, "*", 2, 16],
    [8, "/", 2, 4],
  ];

  for (const [left, operation, right, expected] of cases) {
    calculator.clear();
    calculator.enterDigit(left);
    calculator.setOperation(operation);
    calculator.enterDigit(right);
    calculator.equals();

    assert.equal(calculator.getState().result, expected);
  }
});

test("uses the previous result when an operation follows equals", () => {
  calculator.enterDigit(2);
  calculator.setOperation("+");
  calculator.enterDigit(3);
  calculator.equals();
  calculator.setOperation("*");
  calculator.enterDigit(4);
  calculator.equals();

  assert.deepEqual(calculator.getState(), {
    expression: "20",
    result: 20,
    error: null,
  });
});

test("evaluates long operation chains from left to right", () => {
  calculator.enterDigit(2);
  calculator.setOperation("+");
  calculator.enterDigit(3);
  calculator.setOperation("*");
  calculator.enterDigit(4);
  calculator.setOperation("-");
  calculator.enterDigit(5);
  calculator.equals();

  assert.equal(calculator.getState().result, 15);
});

test("repeated equals does not repeat the previous operation", () => {
  calculator.enterDigit(7);
  calculator.setOperation("+");
  calculator.enterDigit(2);
  calculator.equals();
  calculator.equals();

  assert.equal(calculator.getState().result, 9);
});

test("starts a new operation after equals", () => {
  calculator.enterDigit(9);
  calculator.setOperation("-");
  calculator.enterDigit(4);
  calculator.equals();
  calculator.setOperation("+");
  calculator.enterDigit(6);
  calculator.equals();

  assert.equal(calculator.getState().result, 11);
});

test("allows zero divided by a non-zero number", () => {
  calculator.enterDigit(0);
  calculator.setOperation("/");
  calculator.enterDigit(5);
  calculator.equals();

  assert.deepEqual(calculator.getState(), {
    expression: "0",
    result: 0,
    error: null,
  });
});

test("clear restores normal entry after an error", () => {
  calculator.enterDigit(4);
  calculator.setOperation("/");
  calculator.enterDigit(0);
  calculator.equals();
  calculator.clear();
  calculator.enterDigit(6);

  assert.equal(calculator.getState().result, 6);
});

test("backspace removes the last digit and leaves zero when empty", () => {
  calculator.enterDigit(1);
  calculator.enterDigit(2);
  calculator.enterDigit(3);
  calculator.backspace();

  assert.equal(calculator.getState().result, 12);

  calculator.backspace();
  calculator.backspace();
  assert.deepEqual(calculator.getState(), {
    expression: "0",
    result: 0,
    error: null,
  });
});

test("backspace changes 12 to 1", () => {
  calculator.enterDigit(1);
  calculator.enterDigit(2);
  calculator.backspace();

  assert.equal(calculator.getState().result, 1);
});

test("backspace changes 1 to 0", () => {
  calculator.enterDigit(1);
  calculator.backspace();

  assert.equal(calculator.getState().result, 0);
});

test("backspace leaves zero ready for a new digit", () => {
  calculator.backspace();
  calculator.enterDigit(5);

  assert.deepEqual(calculator.getState(), {
    expression: "5",
    result: 5,
    error: null,
  });
});

test("backspace starts the next operand and trims an equals result", () => {
  calculator.enterDigit(1);
  calculator.enterDigit(2);
  calculator.setOperation("+");
  calculator.backspace();
  calculator.enterDigit(5);
  assert.equal(calculator.getState().expression, "12 + 5");

  calculator.equals();
  calculator.backspace();
  assert.equal(calculator.getState().result, 1);
});

test("backspace does nothing while an error is shown", () => {
  calculator.enterDigit(8);
  calculator.setOperation("/");
  calculator.enterDigit(0);
  calculator.equals();
  calculator.backspace();

  assert.deepEqual(calculator.getState(), {
    expression: "8 / 0",
    result: null,
    error: "Cannot divide by zero",
  });
});

test("sets an error on division by zero and only clear removes it", () => {
  calculator.enterDigit(8);
  calculator.setOperation("/");
  calculator.enterDigit(0);
  calculator.equals();

  assert.deepEqual(calculator.getState(), {
    expression: "8 / 0",
    result: null,
    error: "Cannot divide by zero",
  });

  calculator.enterDigit(1);
  assert.equal(calculator.getState().error, "Cannot divide by zero");

  calculator.clear();
  assert.deepEqual(calculator.getState(), {
    expression: "0",
    result: 0,
    error: null,
  });
});

test("rejects unsupported digits and operations", () => {
  assert.throws(() => calculator.enterDigit(10), /digit must be an integer/);
  assert.throws(() => calculator.setOperation("%"), /operation must be one of/);
});
