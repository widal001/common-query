from typing import Any

from ..blank import MISSING
from .context import EvaluationContext


def evaluate_lookup(argument: Any, context: EvaluationContext) -> Any:
    """Read one exact dictionary key and evaluate the fallback only if absent."""
    location = f"{context.location}.$lookup"
    if not isinstance(argument, dict) or not {"value", "in"} <= argument.keys():
        raise ValueError(f"{location} requires value and in")
    key = context.evaluate(argument["value"], context.scope, f"{location}.value")
    table = context.evaluate(argument["in"], context.scope, f"{location}.in")
    if key is not MISSING and not isinstance(key, str):
        raise TypeError(f"{location} expects a string key")
    if table is not MISSING and not isinstance(table, dict):
        raise TypeError(f"{location} expects a dictionary")
    if isinstance(key, str) and isinstance(table, dict):
        result = table.get(key, MISSING)
        if result is not MISSING:
            return result
    return context.evaluate(argument.get("else", MISSING), context.scope, f"{location}.else")
