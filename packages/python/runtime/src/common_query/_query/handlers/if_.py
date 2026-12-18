from typing import Any

from ..blank import MISSING
from .context import EvaluationContext


def evaluate_if(argument: Any, context: EvaluationContext) -> Any:
    """Evaluate only the selected branch. A missing condition selects the else branch."""
    scope, location = context.scope, context.location
    if not isinstance(argument, dict) or not {"condition", "then"} <= argument.keys():
        raise TypeError(f"{location}: invalid or unsupported word $if")

    child_location = f"{location}.$if"
    condition = context.evaluate(argument["condition"], scope, child_location)
    if condition is MISSING:
        condition = False
    if not isinstance(condition, bool):
        raise TypeError(f"{location}: expected a boolean condition")
    branch = argument["then"] if condition else argument.get("else", MISSING)
    return context.evaluate(branch, scope, child_location)
