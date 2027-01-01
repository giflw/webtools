import { convertBase64 } from "./lib/base64.js";

function copyFallback(textarea) {
  textarea.focus();
  textarea.select();
  return document.execCommand("copy");
}

export function initBase64Tool(root = document) {
  const input = root.querySelector("#base64-input");
  const output = root.querySelector("#base64-output");
  const error = root.querySelector("#base64-error");
  const status = root.querySelector("#base64-status");
  const copyButton = root.querySelector("#base64-copy");
  const clearButton = root.querySelector("#base64-clear");
  const directions = root.querySelectorAll('input[name="direction"]');

  function currentDirection() {
    const checked = root.querySelector('input[name="direction"]:checked');
    return checked ? checked.value : "encode";
  }

  function render() {
    const state = convertBase64(input.value, currentDirection());
    output.value = state.outputText;
    if (error) {
      error.textContent = state.error || "";
      error.hidden = !state.error;
    }
    return state;
  }

  function setStatus(message) {
    if (status) status.textContent = message;
  }

  input.addEventListener("input", () => {
    render();
    setStatus("");
  });

  directions.forEach((radio) => {
    radio.addEventListener("change", () => {
      render();
      setStatus("");
    });
  });

  copyButton.addEventListener("click", async () => {
    const state = render();
    if (!state.outputText) {
      setStatus("Nothing to copy.");
      return;
    }
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(state.outputText);
      } else if (!copyFallback(output)) {
        throw new Error("Clipboard unavailable");
      }
      setStatus("Result copied to clipboard.");
    } catch {
      const copied = copyFallback(output);
      setStatus(
        copied
          ? "Result copied to clipboard."
          : "Copy failed — select the result and copy manually.",
      );
    }
  });

  clearButton.addEventListener("click", () => {
    input.value = "";
    render();
    setStatus("");
    input.focus();
  });

  render();
}

if (typeof document !== "undefined") {
  initBase64Tool(document);
}
