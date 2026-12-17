from typing import Any

from ..blank import MISSING, is_blank
from .context import EvaluationContext


def evaluate_when(argument: Any, context: EvaluationContext) -> Any:
    """Evaluate only the selected branch. A blank condition produces no value."""
    scope, location = context.scope, context.location
    if not isinstance(argument, dict) or not {"condition", "then"} <= argument.keys():
        raise TypeError(f"{location}: invalid or unsupported word $when")

    child_location = f"{location}.$when"
    condition = context.evaluate(argument["condition"], scope, child_location)
    if is_blank(condition):
        return MISSING
    if not isinstance(condition, bool):
        raise TypeError(f"{location}: expected a boolean condition")
    branch = argument["then"] if condition else argument.get("else", MISSING)
    return context.evaluate(branch, scope, child_location)
