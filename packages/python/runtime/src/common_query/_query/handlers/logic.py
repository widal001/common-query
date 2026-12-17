from typing import Any

from .context import EvaluationContext


def evaluate_and(argument: Any, context: EvaluationContext) -> bool:
    return all(_boolean_list(argument, context, "$and"))


def evaluate_or(argument: Any, context: EvaluationContext) -> bool:
    return any(_boolean_list(argument, context, "$or"))


def evaluate_not(argument: Any, context: EvaluationContext) -> bool:
    value = context.evaluate(argument, context.scope, f"{context.location}.$not")
    if not isinstance(value, bool):
        raise TypeError(f"{context.location}: $not expects a boolean")
    return not value


def _boolean_list(argument: Any, context: EvaluationContext, word: str) -> list[bool]:
    values = context.evaluate(argument, context.scope, f"{context.location}.{word}")
    if not isinstance(values, list) or any(
        not isinstance(value, bool) for value in values
    ):
        raise TypeError(f"{context.location}: {word} expects a list of booleans")
    return values
