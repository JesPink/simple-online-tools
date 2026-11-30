const ENGLISH_STOP_WORDS = new Set((
  "a an and are as at be been being but by could did do does for from had has have he her hers him his how i if in into is it its may me might more most must my no not of on or our ours she should so some than that the their theirs them then there these they this those through to too up us very was we were what when where which who why will with would you your"
).split(" "));

function segmenter(granularity) {
  return typeof Intl !== "undefined" && typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter(undefined, { granularity })
    : null;
}

const wordSegmenter = segmenter("word");
const sentenceSegmenter = segmenter("sentence");
const graphemeSegmenter = segmenter("grapheme");

export function getWords(text) {
  const value = String(text ?? "").normalize("NFC");
  if (!value.trim()) return [];
  if (wordSegmenter) {
    return Array.from(wordSegmenter.segment(value))
      .filter(part => part.isWordLike)
      .map(part => part.segment);
  }
  return value.match(/[\p{L}\p{M}\p{N}]+(?:['’][\p{L}\p{M}\p{N}]+)*/gu) || [];
}

function getGraphemes(text) {
  const value = String(text ?? "");
  return graphemeSegmenter
    ? Array.from(graphemeSegmenter.segment(value), part => part.segment)
    : Array.from(value);
}

export function countCharacters(text) {
  return getGraphemes(text).length;
}

export function countCharacterTypes(text) {
  const result = {
    letters: 0,
    numbers: 0,
    punctuation: 0,
    symbols: 0,
    whitespace: 0,
    otherCharacters: 0
  };
  for (const grapheme of getGraphemes(text)) {
    if (/\p{L}/u.test(grapheme)) result.letters += 1;
    else if (/\p{N}/u.test(grapheme)) result.numbers += 1;
    else if (/^\s+$/u.test(grapheme)) result.whitespace += 1;
    else if (/\p{P}/u.test(grapheme)) result.punctuation += 1;
    else if (/\p{S}/u.test(grapheme)) result.symbols += 1;
    else result.otherCharacters += 1;
  }
  return result;
}

function getSentenceSegments(text) {
  const value = String(text ?? "").trim();
  if (!value) return [];
  const protectedValue = value.replace(
    /\b(?:Mr|Mrs|Ms|Dr|Prof|Sr|Jr|St)\.(?=\s+[A-Z])/gu,
    match => match.replace(".", "\uE000")
  );
  if (sentenceSegmenter) return Array.from(sentenceSegmenter.segment(protectedValue), part => part.segment);
  return protectedValue.split(/[.!?。！？]+(?:["'”’)]*)?(?:\s+|$)/u);
}

export function countSentences(text) {
  return getSentenceSegments(text)
    .filter(part => /[\p{L}\p{M}\p{N}]/u.test(part)).length;
}

export function countParagraphs(text) {
  const value = String(text ?? "").trim();
  return value ? value.split(/(?:\r\n|\r|\n)[\t \f\v]*(?:\r\n|\r|\n)+/u).filter(part => part.trim()).length : 0;
}

function getWordFrequenciesFromWords(words, limit = 10) {
  const counts = new Map();
  for (const word of words) {
    const normalized = word.toLowerCase().normalize("NFC");
    if (ENGLISH_STOP_WORDS.has(normalized)) continue;
    counts.set(normalized, (counts.get(normalized) || 0) + 1);
  }
  return Array.from(counts, ([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word))
    .slice(0, Math.max(0, limit));
}

export function getWordFrequencies(text, limit = 10) {
  return getWordFrequenciesFromWords(getWords(text), limit);
}

export function analyzeText(text) {
  const value = String(text ?? "");
  const words = getWords(value);
  const sentenceSegments = getSentenceSegments(value);
  const sentences = sentenceSegments.filter(part => /[\p{L}\p{M}\p{N}]/u.test(part)).length;
  const paragraphs = countParagraphs(value);
  const nonEmptyLines = value.split(/\r\n|\r|\n/u).filter(line => line.trim()).length;
  const characters = countCharacters(value);
  const charactersNoSpaces = countCharacters(value.replace(/\s/gu, ""));
  const characterTypes = countCharacterTypes(value);
  const normalizedWords = new Set(words.map(word => word.toLowerCase().normalize("NFC")));
  const sentenceLengths = sentenceSegments
    .map(part => getWords(part).length)
    .filter(length => length > 0);

  return {
    words: words.length,
    characters,
    charactersNoSpaces,
    ...characterTypes,
    sentences,
    paragraphs,
    uniqueWords: normalizedWords.size,
    lines: nonEmptyLines,
    averageWordsPerSentence: sentences ? words.length / sentences : 0,
    longestSentence: sentenceLengths.reduce((max, length) => Math.max(max, length), 0),
    shortestSentence: sentenceLengths.length ? sentenceLengths.reduce((min, length) => Math.min(min, length), Infinity) : 0,
    readingSeconds: words.length ? Math.ceil(words.length / 238 * 60) : 0,
    speakingSeconds: words.length ? Math.ceil(words.length / 130 * 60) : 0,
    topWords: getWordFrequenciesFromWords(words, 10)
  };
}

export function formatDuration(seconds) {
  const total = Math.max(0, Math.ceil(Number(seconds) || 0));
  const minutes = Math.floor(total / 60);
  const remaining = total % 60;
  return minutes ? minutes + ":" + String(remaining).padStart(2, "0") : "0:" + String(remaining).padStart(2, "0");
}

export { ENGLISH_STOP_WORDS };
