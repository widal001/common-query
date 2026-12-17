from math import isfinite
from typing import Any

from ..blank import MISSING
from .context import EvaluationContext


def evaluate_sort(argument: Any, context: EvaluationContext) -> Any:
    """Sort a new list by one numeric or string key per item."""
    location = context.location
    if (
        not isinstance(argument, dict)
        or "items" not in argument
        or argument.get("order", "asc") not in ("asc", "desc")
    ):
        raise TypeError(f"{location}: invalid $sort arguments")
    items = context.evaluate(
        argument["items"], context.scope, f"{location}.$sort.items"
    )
    if items is MISSING:
        return MISSING
    if not isinstance(items, list):
        raise TypeError(f"{location}: $sort expects a list")
    rows = []
    for index, item in enumerate(items):
        path = f"{location}.$sort.by[{index}]"
        key = context.evaluate(argument["by"], item, path) if "by" in argument else item
        if not isinstance(key, str) and not (
            type(key) in (int, float) and isfinite(key)
        ):
            raise TypeError(f"{path}: expected a number or string")
        rows.append((key, item))
    if any(isinstance(key, str) != isinstance(rows[0][0], str) for key, _ in rows):
        raise TypeError(f"{location}: sort keys must have the same type")
    return [
        item
        for _, item in sorted(
            rows, key=lambda row: row[0], reverse=argument.get("order") == "desc"
        )
    ]
