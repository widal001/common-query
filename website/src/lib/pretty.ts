const width = 80;

/** Fold short arrays and path lookups from the inside out. Keep JSON escaping intact. */
export function pretty(value: unknown): string {
  const lines: string[] = [];
  const starts: number[] = [];
  for (const line of JSON.stringify(value, null, 2).split("\n")) {
    if (line.endsWith("[") || line.endsWith("{")) starts.push(lines.length);
    lines.push(line);

    const end = line.trimStart();
    if (!/^[}\]],?$/.test(end)) continue;
    const start = starts.pop()!;
    const lookup =
      lines.length === start + 3 && /^ *"\$get": "/.test(lines[start + 1]);
    if (end.startsWith("]") || lookup) fold(lines, start, end);
  }
  return lines.join("\n");
}

function fold(lines: string[], start: number, end: string) {
  let candidate = lines[start];
  for (let i = start + 1; i < lines.length; i++) {
    const next = lines[i].trimStart();
    const tight = candidate.endsWith("[") || next.startsWith("]");
    candidate += (tight ? "" : " ") + next;
    if (candidate.length > width * 2 + 1) return;
  }
  const closingColumn =
    Array.from(candidate).length - Number(end.endsWith(","));
  if (closingColumn <= width)
    lines.splice(start, lines.length - start, candidate);
}
