export function createCalculatorView(root = document) {
  const expression = root.querySelector(".expression");
  const result = root.querySelector(".result");

  if (!expression || !result) {
    throw new Error("Calculator display elements are required");
  }

  return {
    render({ expression: nextExpression, result: nextResult, error }) {
      expression.textContent = nextExpression;
      result.textContent = error || String(nextResult);
      result.toggleAttribute("data-error", Boolean(error));
    },
  };
}
