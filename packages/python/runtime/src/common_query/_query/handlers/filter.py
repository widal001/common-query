from typing import Any

from ..blank import MISSING
from .context import EvaluationContext


def evaluate_filter(argument: Any, context: EvaluationContext) -> Any:
    """Keep matching items in their original order."""
    location = context.location
    if not isinstance(argument, dict) or not {"items", "where"} <= argument.keys():
        raise TypeError(f"{location}: $filter requires items and where")
    items = context.evaluate(
        argument["items"], context.scope, f"{location}.$filter.items"
    )
    if items is MISSING:
        return MISSING
    if not isinstance(items, list):
        raise TypeError(f"{location}: $filter expects a list")
    result = []
    for index, item in enumerate(items):
        path = f"{location}.$filter.where[{index}]"
        matches = context.evaluate(argument["where"], item, path, index)
        if matches is MISSING:
            continue
        if not isinstance(matches, bool):
            raise TypeError(f"{path}: expected a boolean")
        if matches:
            result.append(item)
    return result
