const FORMAT_LABELS = {
  sentence: "Sentence case",
  lower: "lowercase",
  upper: "UPPERCASE",
  title: "Title Case",
  inverted: "InVeRtEd CaSe",
  camel: "camelCase",
  pascal: "PascalCase",
  snake: "snake_case",
  constant: "CONSTANT_CASE",
  kebab: "kebab-case",
  dot: "dot.case",
  path: "path/case"
};

function upperFirst(word) {
  const chars = Array.from(word);
  if (!chars.length) return "";
  return chars[0].toLocaleUpperCase("en-US") + chars.slice(1).join("");
}

export function splitIdentifierWords(value) {
  const text = String(value ?? "").normalize("NFC")
    .replace(/([\\p{Ll}\\p{N}])([\\p{Lu}])/gu, "$1 $2")
    .replace(/([\\p{Lu}])([\\p{Lu}][\\p{Ll}])/gu, "$1 $2");
  return text.match(/[\\p{L}\\p{N}]+/gu) || [];
}

function mapLines(text, transform) {
  return String(text ?? "").split(/(\\r\\n|\\n|\\r)/).map((part, index) =>
    index % 2 ? part : transform(part)
  ).join("");
}

function sentenceCase(text) {
  return text.toLocaleLowerCase("en-US").replace(
    /(^|[.!?](?:["'”’)]*)\\s+)(\\p{L})/gu,
    (_, prefix, letter) => prefix + letter.toLocaleUpperCase("en-US")
  ).replace(/^(\\s*)(\\p{L})/u, (_, space, letter) =>
    space + letter.toLocaleUpperCase("en-US")
  );
}

function titleCase(text) {
  return text.toLocaleLowerCase("en-US").replace(
    /(^|[^\\p{L}\\p{N}])([\\p{L}])/gu,
    (_, prefix, letter) => prefix + letter.toLocaleUpperCase("en-US")
  );
}

function identifierCase(line, format) {
  const words = splitIdentifierWords(line).map(word => word.toLocaleLowerCase("en-US"));
  if (!words.length) return "";
  switch (format) {
    case "camel": return words[0] + words.slice(1).map(upperFirst).join("");
    case "pascal": return words.map(upperFirst).join("");
    case "snake": return words.join("_");
    case "constant": return words.join("_").toLocaleUpperCase("en-US");
    case "kebab": return words.join("-");
    case "dot": return words.join(".");
    case "path": return words.join("/");
    default: return line;
  }
}

export function convertCase(text, format) {
  const value = String(text ?? "");
  switch (format) {
    case "upper": return value.toLocaleUpperCase("en-US");
    case "lower": return value.toLocaleLowerCase("en-US");
    case "sentence": return mapLines(value, sentenceCase);
    case "title": return mapLines(value, titleCase);
    case "inverted": return Array.from(value, char => {
      const upper = char.toLocaleUpperCase("en-US");
      const lower = char.toLocaleLowerCase("en-US");
      return char === upper ? lower : upper;
    }).join("");
    case "camel":
    case "pascal":
    case "snake":
    case "constant":
    case "kebab":
    case "dot":
    case "path":
      return mapLines(value, line => identifierCase(line, format));
    default: return value;
  }
}

export function convertAllCases(text) {
  return Object.entries(FORMAT_LABELS).map(([id, label]) => ({
    id,
    label,
    value: convertCase(text, id)
  }));
}

export { FORMAT_LABELS };
