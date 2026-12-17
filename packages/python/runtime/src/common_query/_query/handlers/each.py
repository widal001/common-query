from typing import Any

from ..blank import MISSING
from .context import EvaluationContext


def evaluate_each(argument: Any, context: EvaluationContext) -> Any:
    """Evaluate the list in the enclosing scope and the return expression in each item's scope."""
    scope, location = context.scope, context.location
    if not isinstance(argument, dict) or "items" not in argument:
        raise TypeError(f"{location}: invalid or unsupported word $each")

    items = context.evaluate(argument["items"], scope, f"{location}.$each")
    if items is MISSING or items is None:
        return items
    if not isinstance(items, list):
        raise TypeError(f"{location}: expected a list")
    if "return" not in argument:
        return items

    # Retain the position of missing results in the output list.
    results = []
    for i, item in enumerate(items):
        value = context.evaluate(argument["return"], item, f"{location}[{i}]", i)
        results.append(None if value is MISSING else value)
    return results
