export function matches(text: string, query: string) {
  const content = text.toLowerCase();
  return query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .every((word) => content.includes(word));
}
