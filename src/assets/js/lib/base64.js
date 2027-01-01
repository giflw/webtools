const BASE64_PATTERN = /^[A-Za-z0-9+/]*={0,2}$/;

function encodeUtf8(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

export function convertBase64(inputText, direction) {
  const raw = typeof inputText === "string" ? inputText : "";

  if (direction === "encode") {
    if (raw === "") {
      return { inputText: raw, direction, outputText: "", error: null };
    }
    return { inputText: raw, direction, outputText: encodeUtf8(raw), error: null };
  }

  if (direction === "decode") {
    const trimmed = raw.trim();
    if (trimmed === "") {
      return { inputText: raw, direction, outputText: "", error: null };
    }
    if (trimmed.length % 4 !== 0 || !BASE64_PATTERN.test(trimmed)) {
      return {
        inputText: raw,
        direction,
        outputText: "",
        error: "Enter valid Base64 text.",
      };
    }

    let binary;
    try {
      binary = atob(trimmed);
    } catch {
      return {
        inputText: raw,
        direction,
        outputText: "",
        error: "Enter valid Base64 text.",
      };
    }

    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    let text;
    try {
      text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch {
      return {
        inputText: raw,
        direction,
        outputText: "",
        error: "Decoded bytes are not valid UTF-8 text.",
      };
    }

    if (encodeUtf8(text) !== trimmed) {
      return {
        inputText: raw,
        direction,
        outputText: "",
        error: "Enter valid Base64 text.",
      };
    }

    return { inputText: raw, direction, outputText: text, error: null };
  }

  return {
    inputText: raw,
    direction,
    outputText: "",
    error: "Choose encode or decode.",
  };
}
