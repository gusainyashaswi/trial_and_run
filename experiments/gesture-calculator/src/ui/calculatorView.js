export function createCalculatorView(root = document) {
  const expression = root.querySelector(".expression");
  const result = root.querySelector(".result");

  if (!expression || !result) {
    throw new Error("Calculator display elements are required");
  }

  const errorMessage = document.createElement("p");
  errorMessage.className = "display-error";
  errorMessage.hidden = true;
  result.after(errorMessage);

  return {
    render({ expression: nextExpression, result: nextResult, error }) {
      expression.textContent = nextExpression;
      result.textContent = error ? "Error" : String(nextResult);
      result.toggleAttribute("data-error", Boolean(error));
      errorMessage.hidden = !error;
      errorMessage.textContent = error ? `Error: ${error}` : "";
    },
  };
}
