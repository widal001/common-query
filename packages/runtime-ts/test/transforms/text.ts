import assert from "node:assert/strict";
import type { Transforms } from "../../dist/index.js";
import { list, number, object, text } from "./value.js";

export const textTransforms: Transforms = {
  "split-literal": (value, { separator }) => text(value).split(text(separator)),
  trim: (value) => text(value).trim(),
  uppercase: (value) => text(value).toUpperCase(),
  lowercase: (value) => text(value).toLowerCase(),
  "contains-text": (value, params) => text(value).includes(text(params.text)),
  "regex-match": (value, { pattern }) =>
    new RegExp(text(pattern)).test(text(value)),
  "glob-match": (value, { pattern }) =>
    new RegExp(
      `^${text(pattern)
        .split("*")
        .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
        .join("[^/]*")}$`,
    ).test(text(value)),
  "regex-replace": (value, { pattern, replacement, all }) =>
    text(value).replace(
      new RegExp(text(pattern), all ? "g" : ""),
      text(replacement),
    ),
  join: (value, { separator }) => list(value).map(text).join(text(separator)),
  "format-template": (value, { template }) =>
    text(template).replace(/\{([^{}]+)\}/g, (_, key: string) =>
      text(object(value)[key]),
    ),
  "parse-boolean": (value) => {
    assert.ok(value === "true" || value === "false");
    return value === "true";
  },
  "parse-number": parseNumber,
  "parse-number-or-diagnostic": (value) => {
    try {
      return { quantity: parseNumber(value) };
    } catch {
      return { invalid: value };
    }
  },
  "format-decimal": (value, { places }) =>
    number(value).toFixed(number(places)),
  "parse-utc-timestamp": (value) => number(Date.parse(text(value))) / 1000,
  "format-utc-date": (value, { pattern }) => {
    assert.equal(pattern, "yyyy-MM-dd");
    return new Date(number(value) * 1000).toISOString().slice(0, 10);
  },
  "format-utc-timestamp": (value, { pattern, locale }) => {
    assert.equal(pattern, "MMM dd, yyyy HH:mm 'UTC'");
    assert.equal(locale, "en");
    const utc = new Date(text(value));
    const date = utc.toLocaleDateString("en-US", {
      timeZone: "UTC",
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
    return `${date} ${utc.toISOString().slice(11, 16)} UTC`;
  },
};

function parseNumber(value: unknown): number {
  return number(JSON.parse(text(value)));
}
