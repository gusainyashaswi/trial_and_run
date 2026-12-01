const OPERATION_KEYS = new Set(["+", "-", "*", "/"]);

export function bindKeyboard(engine, onChange, target = window) {
  target.addEventListener("keydown", (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    const { key } = event;
    let handled = true;

    if (/^[0-9]$/.test(key)) {
      engine.enterDigit(Number(key));
    } else if (key === "Backspace") {
      engine.backspace();
    } else if (OPERATION_KEYS.has(key)) {
      engine.setOperation(key);
    } else if (key === "Enter" || key === "=") {
      engine.equals();
    } else if (key === "Escape" || key.toLowerCase() === "c") {
      engine.clear();
    } else {
      handled = false;
    }

    if (handled) {
      event.preventDefault();
      onChange();
    }
  });
}
