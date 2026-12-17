/** Match Unicode code points. Only the latest % needs a retry position. */
export function like(text: string, pattern: string): boolean {
  const chars = Array.from(text);
  const tokens = Array.from(pattern);
  for (let k = 0; k < tokens.length; k++) {
    if (tokens[k] === "\\" && ++k === tokens.length)
      throw new Error("Trailing escape in like pattern");
  }
  let i = 0,
    j = 0,
    retry = -1,
    start = 0;
  while (i < chars.length) {
    const token = tokens[j];
    if (token === "%") {
      retry = ++j;
      start = i;
      continue;
    }
    const escaped = token === "\\";
    if (token === "_" || chars[i] === tokens[j + Number(escaped)]) {
      i++;
      j += escaped ? 2 : 1;
      continue;
    }
    if (retry < 0) return false;
    j = retry;
    i = ++start;
  }
  while (tokens[j] === "%") j++;
  return j === tokens.length;
}
