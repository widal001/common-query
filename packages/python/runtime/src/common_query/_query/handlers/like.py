def like(text: str, pattern: str) -> bool:
    """Match SQL wildcards, retrying only the most recent percent sign."""
    tokens = []
    escaped = False
    for char in pattern:
        if not escaped and char == "\\":
            escaped = True
            continue
        tokens.append((char, escaped))
        escaped = False
    if escaped:
        raise ValueError("Trailing escape in like pattern")
    i = j = start = 0
    retry = None
    while i < len(text):
        token = tokens[j] if j < len(tokens) else None
        if token == ("%", False):
            j += 1
            retry, start = j, i
        elif token and (token == ("_", False) or token[0] == text[i]):
            i += 1
            j += 1
        elif retry is not None:
            start += 1
            i, j = start, retry
        else:
            return False
    return all(token == ("%", False) for token in tokens[j:])
