from fractions import Fraction
from math import prod
from typing import Any

from ..blank import MISSING
from ..decimal import as_number, decimal
from .context import EvaluationContext


def evaluate_count(argument: Any, context: EvaluationContext) -> int:
    return len(_list(argument, context, "$count"))


def evaluate_sum(argument: Any, context: EvaluationContext) -> float:
    values = _list(argument, context, "$sum")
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
    if None in values:
        return None
    return as_number(
        prod((decimal(v, context.location) for v in values), start=Fraction(1)),
        context.location,
    )


def _list(argument: Any, context: EvaluationContext, word: str) -> list[Any]:
    values = context.evaluate(argument, context.scope, f"{context.location}.{word}")
    if not isinstance(values, list):
        raise TypeError(f"{context.location}: {word} expects a list")
    return values
