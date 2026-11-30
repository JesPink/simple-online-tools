import test from "node:test";
import assert from "node:assert/strict";
import {
  analyzeText, countCharacterTypes, countCharacters, countParagraphs, countSentences,
  formatDuration, getWordFrequencies, getWords
} from "../src/tools/word-counter/engine.js";

test("counts words without treating punctuation-only tokens as words", () => {
  assert.deepEqual(getWords("Hello, world! Can't stop—won't stop. 42."), [
    "Hello", "world", "Can't", "stop", "won't", "stop", "42"
  ]);
  assert.equal(analyzeText("Hello, world! Can't stop—won't stop. 42.").words, 7);
});

test("counts Unicode words and CJK text using locale-aware segmentation", () => {
  assert.equal(analyzeText("café CAFÉ naïve").words, 3);
  assert.equal(analyzeText("你好世界").words > 0, true);
  assert.equal(analyzeText("مرحبا بالعالم").words, 2);
});

test("counts user-perceived grapheme characters, including emoji and combining marks", () => {
  assert.equal(countCharacters("A😀e\u0301"), 3);
  assert.equal(countCharacters("👨‍👩‍👧‍👦🇺🇸👍🏽"), 3);
  assert.equal(analyzeText("A 😀").characters, 3);
  assert.equal(analyzeText("A 😀").charactersNoSpaces, 2);
});

test("classifies visible graphemes as letters, numbers, punctuation, symbols or whitespace", () => {
  assert.deepEqual(countCharacterTypes("A1 !😀"), {
    letters: 1,
    numbers: 1,
    punctuation: 1,
    symbols: 1,
    whitespace: 1,
    otherCharacters: 0
  });
  assert.deepEqual(countCharacterTypes("é中٣"), {
    letters: 2,
    numbers: 1,
    punctuation: 0,
    symbols: 0,
    whitespace: 0,
    otherCharacters: 0
  });
  const result = analyzeText("A1 !😀");
  assert.equal(
    result.letters + result.numbers + result.punctuation + result.symbols + result.whitespace + result.otherCharacters,
    result.characters
  );
});

test("counts sentences while avoiding common abbreviation false splits", () => {
  assert.equal(countSentences("Dr. Smith arrived at 9 a.m. He left later."), 2);
  assert.equal(countSentences("One sentence! Another sentence?"), 2);
  assert.equal(countSentences(""), 0);
});

test("counts paragraphs and non-empty lines independently", () => {
  const result = analyzeText("First paragraph.\nLine two.\n\nSecond paragraph.\n\n");
  assert.equal(result.paragraphs, 2);
  assert.equal(result.lines, 3);
  assert.equal(countParagraphs("\n \n"), 0);
  assert.equal(countParagraphs("First\r\rSecond"), 2);
});

test("calculates unique words and ranked frequency without English stop words", () => {
  const result = analyzeText("The apple, apple and pear. Pear!");
  assert.equal(result.uniqueWords, 4);
  assert.deepEqual(getWordFrequencies("the apple apple and pear pear pear", 2), [
    { word: "pear", count: 3 },
    { word: "apple", count: 2 }
  ]);
});

test("calculates sentence metrics and time estimates", () => {
  const result = analyzeText("One two three. Four five.");
  assert.equal(result.sentences, 2);
  assert.equal(result.averageWordsPerSentence, 2.5);
  assert.equal(result.longestSentence, 3);
  assert.equal(result.shortestSentence, 2);
  assert.equal(result.readingSeconds, 2);
  assert.equal(result.speakingSeconds, 3);
});

test("formats reading and speaking durations as mm:ss", () => {
  assert.equal(formatDuration(0), "0:00");
  assert.equal(formatDuration(15), "0:15");
  assert.equal(formatDuration(60), "1:00");
  assert.equal(formatDuration(125), "2:05");
});

test("handles empty and punctuation-only input safely", () => {
  const result = analyzeText("   !!! ...   ");
  assert.equal(result.words, 0);
  assert.equal(result.characters, 13);
  assert.equal(result.sentences, 0);
  assert.equal(result.uniqueWords, 0);
  assert.deepEqual(result.topWords, []);
});
