import "@common-query/typespec";

using CommonQuery;

namespace FixtureTransforms;

enum Registry {
  @transform(
    string,
    {
      text: string,
    }
  )
  containsText: "contains-text",

  @transform(
    {
      products: Record<unknown>,
      lines: Record<unknown>[],
    },
    {
      key: string,
      into: string,
    }
  )
  enrichByLookup: "enrich-by-lookup",

  @transform(unknown[][])
  flattenOne: "flatten-one",

  @transform(
    numeric,
    {
      @minValue(0) places: integer,
    }
  )
  formatDecimal: "format-decimal",

  @transform(
    Record<unknown>,
    {
      template: string,
    }
  )
  formatTemplate: "format-template",

  @transform(
    integer,
    {
      pattern: string,
    }
  )
  formatUtcDate: "format-utc-date",

  @transform(
    string,
    {
      pattern: string,
      locale: "en",
    }
  )
  formatUtcTimestamp: "format-utc-timestamp",

  @transform(
    string,
    {
      pattern: string,
    }
  )
  globMatch: "glob-match",

  @transform(
    Record<unknown>[],
    {
      key: string,
      amount: string,
    }
  )
  groupSum: "group-sum",

  @transform(
    Record<unknown>[],
    {
      key: string,
      value: string,
      onDuplicate: "error",
    }
  )
  indexBy: "index-by",

  @transform(
    string[],
    {
      separator: string,
    }
  )
  join,

  @transform(unknown[])
  last,

  @transform(string)
  lowercase,

  @transform(
    Record<unknown>[],
    {
      precedence: "last",
    }
  )
  mergeObjects: "merge-objects",

  @transform(
    Record<unknown>,
    {
      keyField: string,
      valueField: string,
    }
  )
  objectEntries: "object-entries",

  @transform(string)
  parseBoolean: "parse-boolean",

  @transform(string)
  parseNumber: "parse-number",

  @transform(string)
  parseNumberOrDiagnostic: "parse-number-or-diagnostic",

  @transform(string)
  parseUtcTimestamp: "parse-utc-timestamp",

  @transform(
    string,
    {
      pattern: string,
    }
  )
  regexMatch: "regex-match",

  @transform(
    string,
    {
      pattern: string,
      replacement: string,
      all: boolean,
    }
  )
  regexReplace: "regex-replace",

  @transform(
    unknown,
    {
      key: string,
    }
  )
  removeKeyRecursive: "remove-key-recursive",

  @transform(
    Record<unknown>,
    {
      path: (string | integer)[],
    }
  )
  removePath: "remove-path",

  @transform(
    Record<unknown>,
    {
      from: string,
      to: string,
      onCollision: "error",
    }
  )
  renameKey: "rename-key",

  @transform(
    Record<unknown>,
    {
      path: (string | integer)[],
      replacement: unknown,
    }
  )
  setPath: "set-path",

  @transform(
    string,
    {
      separator: string,
    }
  )
  splitLiteral: "split-literal",

  @transform(string)
  trim,

  @transform(unknown[])
  uniqueStable: "unique-stable",

  @transform(string)
  uppercase,

  @transform(
    unknown[][],
    {
      unequalLength: "null-pad",
    }
  )
  zip,

  @transform(
    {
      headers: string[],
      values: unknown[],
    },
    {
      unequalLength: "error" | "null-pad",
    }
  )
  zipToObject: "zip-to-object",
}
