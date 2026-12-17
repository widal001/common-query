import json
import re
from typing import Any

from ..blank import MISSING
from .context import EvaluationContext

_SCOPE = re.compile(r"^\$\$(ROOT|CURRENT)(?=$|\.|\[)")
_STEP = re.compile(
    r'([^.\[\]$]+)|\[("(?:[^"\\]|\\.)*")\]|\[(-?\d+)\]|\[(-?\d+)?:(-?\d+)?\]'
)


def evaluate_field(argument: Any, context: EvaluationContext) -> Any:
    """Read a path from the item scope or the original input."""
    if not isinstance(argument, str):
        raise TypeError(f"{context.location}: expected a field path")
    prefix = _SCOPE.match(argument)
    value = context.root if prefix and prefix[1] == "ROOT" else context.scope
    offset = prefix.end() if prefix else 0
    if not argument or (not offset and argument.startswith(".")):
        raise ValueError(f"{context.location}: unsupported field path {argument!r}")

    def invalid_path() -> ValueError:
        return ValueError(f"{context.location}: unsupported field path {argument!r}")

    while offset < len(argument):
        separator = argument[offset]
        dotted = separator == "."
        if offset and not dotted and separator != "[":
            raise invalid_path()
        step = _STEP.match(argument, offset + int(dotted))
        if not step or (dotted and step[1] is None):
            raise invalid_path()
        offset = step.end()
        key, quoted, index, start, end = step.groups()
        if key is not None or quoted is not None:
            field = key if key is not None else json.loads(quoted)
            value = value.get(field, MISSING) if isinstance(value, dict) else MISSING
        elif index is not None:
            target = int(index)
            value = (
                value[target]
                if isinstance(value, list) and -len(value) <= target < len(value)
                else MISSING
            )
        else:
            if offset != len(argument):
                raise invalid_path()
            section = slice(int(start) if start else None, int(end) if end else None)
            value = value[section] if isinstance(value, list) else MISSING
    return value
