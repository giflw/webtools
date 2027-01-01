import test from "node:test";
import assert from "node:assert/strict";

import { convertBase64 } from "../../src/assets/js/lib/base64.js";

test("encode produces standard Base64 for ASCII text", () => {
  const state = convertBase64("Hello, world!", "encode");
  assert.equal(state.outputText, "SGVsbG8sIHdvcmxkIQ==");
  assert.equal(state.error, null);
  assert.equal(state.direction, "encode");
});

test("encode handles UTF-8 emoji and non-Latin text", () => {
  assert.equal(
    convertBase64("Hello, world! 🌍", "encode").outputText,
    "SGVsbG8sIHdvcmxkISDwn4yN",
  );
  const japanese = convertBase64("こんにちは", "encode").outputText;
  assert.equal(convertBase64(japanese, "decode").outputText, "こんにちは");
});

test("encode and decode round trip exact UTF-8 text", () => {
  for (const text of ["", "a", "Hello, world! 🌍", "こんにちは\nline two", "  spaces  ", "a+b/c=?" ]) {
    const encoded = convertBase64(text, "encode");
    assert.equal(encoded.error, null);
    const decoded = convertBase64(encoded.outputText, "decode");
    assert.equal(decoded.error, null);
    assert.equal(decoded.outputText, text);
  }
});

test("decode trims surrounding whitespace and newlines", () => {
  const state = convertBase64("\n  SGVsbG8sIHdvcmxkIQ==  \n", "decode");
  assert.equal(state.error, null);
  assert.equal(state.outputText, "Hello, world!");
});

test("decode rejects invalid Base64 characters with an error and no output", () => {
  const state = convertBase64("!!!not-base64!!!", "decode");
  assert.ok(state.error);
  assert.equal(state.outputText, "");
});

test("decode rejects malformed padding and wrong length", () => {
  for (const invalid of ["SGVsbG8", "SGVsbG8==", "SGVsbG8sIHdvcmxkIQ===", "A"]) {
    const state = convertBase64(invalid, "decode");
    assert.ok(state.error, `expected error for ${invalid}`);
    assert.equal(state.outputText, "");
  }
});

test("decode rejects non-canonical Base64 and invalid UTF-8 bytes", () => {
  for (const invalid of ["SGVsbG8sIHdvcmxkIX==", "/w=="]) {
    const state = convertBase64(invalid, "decode");
    assert.ok(state.error, `expected error for ${invalid}`);
    assert.equal(state.outputText, "");
  }
});

test("empty input produces empty output and no error", () => {
  assert.deepEqual(
    { output: convertBase64("", "encode").outputText, error: convertBase64("", "encode").error },
    { output: "", error: null },
  );
  const decoded = convertBase64("   ", "decode");
  assert.equal(decoded.outputText, "");
  assert.equal(decoded.error, null);
});
