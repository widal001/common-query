from typing import Any

from ..blank import MISSING
from .context import EvaluationContext


def evaluate_and(argument: Any, context: EvaluationContext) -> Any:
    values = _boolean_list(argument, context, "$and")
    return MISSING if values is MISSING else all(values)


def evaluate_or(argument: Any, context: EvaluationContext) -> Any:
    values = _boolean_list(argument, context, "$or")
    return MISSING if values is MISSING else any(values)


def evaluate_not(argument: Any, context: EvaluationContext) -> bool:
    value = context.evaluate(argument, context.scope, f"{context.location}.$not")
    if value is MISSING:
        return True
    if not isinstance(value, bool):
        raise TypeError(f"{context.location}: $not expects a boolean")
    return not value


def _boolean_list(argument: Any, context: EvaluationContext, word: str) -> Any:
    values = context.evaluate(argument, context.scope, f"{context.location}.{word}")
    if values is MISSING:
        return MISSING
    if not isinstance(values, list) or any(
        value is not MISSING and not isinstance(value, bool) for value in values
    ):
        raise TypeError(f"{context.location}: {word} expects a list of booleans")
    return [value is True for value in values]
