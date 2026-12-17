import json
import re
from typing import Any

from ..blank import MISSING
from .context import EvaluationContext

_SCOPE = re.compile(r"\$\$(INPUT|CURRENT|INDEX)(?=$|\.|\[)")
_STEP = re.compile(r'([^.\[\]]+)|\[("(?:[^"\\]|\\.)*")\]|\[(-?[0-9]+)\]')


def evaluate_get(argument: Any, context: EvaluationContext) -> Any:
    if not isinstance(argument, str) or not argument:
        raise TypeError("Expected a nonempty path")
    prefix = _SCOPE.match(argument)
    value = context.scope
    pos = 0
    if prefix:
        pos = prefix.end()
        if prefix[1] == "INPUT":
            value = context.root
        if prefix[1] == "INDEX":
            value = context.index
    elif argument.startswith(("$$", ".")):
        raise ValueError(f"Invalid path {argument}")
    while pos < len(argument):
        dotted = argument[pos] == "."
        if pos and argument[pos] not in ".[":
            raise ValueError(f"Invalid path {argument}")
        step = _STEP.match(argument, pos + int(dotted))
        if not step or (dotted and not step[1]):
            raise ValueError(f"Invalid path {argument}")
        pos = step.end()
        if step[3]:
            i = int(step[3])
            value = (
                value[i]
                if isinstance(value, list) and -len(value) <= i < len(value)
                else MISSING
            )
        else:
            key = step[1] or json.loads(step[2])
            value = value.get(key, MISSING) if isinstance(value, dict) else MISSING
    return value
