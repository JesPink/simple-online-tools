import test from "node:test";
import assert from "node:assert/strict";
import { convertAllCases, convertCase, splitIdentifierWords } from "../src/tools/case-converter/engine.js";

test("splits camel, Pascal and acronym boundaries", () => {
  assert.deepEqual(splitIdentifierWords("XMLHttpRequest"), ["XML", "Http", "Request"]);
  assert.deepEqual(splitIdentifierWords("customerShippingAddress"), ["customer", "Shipping", "Address"]);
  assert.deepEqual(splitIdentifierWords("HTTPServerError"), ["HTTP", "Server", "Error"]);
});

test("converts common developer naming conventions", () => {
  const input = "customer_shipping_address";
  assert.equal(convertCase(input, "camel"), "customerShippingAddress");
  assert.equal(convertCase(input, "pascal"), "CustomerShippingAddress");
  assert.equal(convertCase(input, "snake"), "customer_shipping_address");
  assert.equal(convertCase(input, "constant"), "CUSTOMER_SHIPPING_ADDRESS");
  assert.equal(convertCase(input, "kebab"), "customer-shipping-address");
  assert.equal(convertCase(input, "dot"), "customer.shipping.address");
  assert.equal(convertCase(input, "path"), "customer/shipping/address");
});

test("handles acronym transitions and digit groups predictably", () => {
  assert.equal(convertCase("XMLHttpRequest", "snake"), "xml_http_request");
  assert.equal(convertCase("base64Encode", "snake"), "base64_encode");
  assert.equal(convertCase("user_id_2", "camel"), "userId2");
});

test("preserves line breaks and blank lines for identifier lists", () => {
  assert.equal(
    convertCase("customerShippingAddress\n\nHTTPServerError\r\nuser_id", "snake"),
    "customer_shipping_address\n\nhttp_server_error\r\nuser_id"
  );
});

test("uses Unicode-aware letter boundaries", () => {
  assert.equal(convertCase("caféDéjàVu", "snake"), "café_déjà_vu");
  assert.equal(convertCase("élodie martin", "title"), "Élodie Martin");
});

test("formats sentence and title case without changing apostrophe interiors", () => {
  assert.equal(convertCase("hELLO WORLD. tHIS IS A TEST!", "sentence"), "Hello world. This is a test!");
  assert.equal(convertCase("don't stop, rock'n'roll", "title"), "Don't Stop, Rock'n'roll");
});

test("returns exactly twelve labeled format previews", () => {
  const result = convertAllCases("hello world");
  assert.equal(result.length, 12);
  assert.equal(result.find(item => item.id === "camel")?.value, "helloWorld");
  assert.equal(result.find(item => item.id === "constant")?.value, "HELLO_WORLD");
});

test("supports empty and punctuation-only input safely", () => {
  assert.equal(convertCase("", "snake"), "");
  assert.equal(convertCase("!!!", "camel"), "");
});
