interface Snapshot {
  input: string;
  query: string;
}

const prefix = "v1:";
const maxBytes = 1024 * 1024;

/** Preserve editor text verbatim, even when a draft isn't valid JSON yet. */
export async function serializeSnapshot({ input, query }: Snapshot) {
  const source = new Blob([JSON.stringify({ input, query })]);
  if (source.size > maxBytes)
    throw new Error("Draft exceeds the 1 MiB sharing limit.");
  const stream = source.stream().pipeThrough(new CompressionStream("deflate"));
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return (
    prefix +
    btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "")
  );
}

/** Read versioned fragments and links created before compression. */
export async function parseSnapshot(
  hash: string,
): Promise<Snapshot | undefined> {
  const fragment = hash.slice(1);
  if (!fragment.startsWith(prefix)) {
    const params = new URLSearchParams(fragment);
    if (params.has("input") && params.has("query"))
      return { input: params.get("input")!, query: params.get("query")! };
    if (/^v\d+:/.test(fragment)) throw new Error("Unsupported link version.");
    return;
  }

  const data = fragment.slice(prefix.length);
  if (data.length > 2 * maxBytes || !/^[\w-]+$/.test(data))
    throw new Error("Invalid fragment.");
  const binary = atob(data.replaceAll("-", "+").replaceAll("_", "/"));
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  const decoded = new Blob([bytes])
    .stream()
    .pipeThrough(new DecompressionStream("deflate"));

  // Bound expansion before buffering an untrusted shared draft.
  let size = 0;
  const limited = decoded.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        size += chunk.byteLength;
        if (size > maxBytes) throw new Error("Draft too large.");
        controller.enqueue(chunk);
      },
    }),
  );
  const snapshot = await new Response(limited).json();
  if (
    typeof snapshot?.input !== "string" ||
    typeof snapshot?.query !== "string"
  )
    throw new Error("Invalid shared draft.");
  return { input: snapshot.input, query: snapshot.query };
}
