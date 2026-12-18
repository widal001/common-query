from fractions import Fraction
from math import prod
from typing import Any

from ..blank import MISSING
from ..decimal import as_number, decimal
from .context import EvaluationContext


def evaluate_count(argument: Any, context: EvaluationContext) -> Any:
    values = _list(argument, context, "$count")
    return MISSING if values is MISSING else len(values)


def evaluate_sum(argument: Any, context: EvaluationContext) -> Any:
    values = _list(argument, context, "$sum")
    if values is MISSING:
        return MISSING
    return as_number(
        sum(
            (
                decimal(v, context.location)
                for v in values
                if v is not None and v is not MISSING
            ),
            start=Fraction(0),
        ),
        context.location,
    )


def evaluate_multiply(argument: Any, context: EvaluationContext) -> Any:
    values = _list(argument, context, "$multiply")
    if values is MISSING or any(item is MISSING for item in values):
        return MISSING
    if None in values:
        return None
    return as_number(
        prod((decimal(v, context.location) for v in values), start=Fraction(1)),
        context.location,
    )


def _list(argument: Any, context: EvaluationContext, word: str) -> Any:
    values = context.evaluate(argument, context.scope, f"{context.location}.{word}")
    if values is MISSING:
        return MISSING
    if not isinstance(values, list):
        raise TypeError(f"{context.location}: {word} expects a list")
    return values
