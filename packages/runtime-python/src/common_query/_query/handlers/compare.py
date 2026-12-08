import operator
from typing import Any

from ..blank import MISSING
from .context import EvaluationContext

_ORDERED = {"<": operator.lt, "<=": operator.le, ">": operator.gt, ">=": operator.ge}


def evaluate_compare(argument: Any, context: EvaluationContext) -> bool:
    location = context.location
    if not isinstance(argument, dict) or not {"value", "op", "to"} <= argument.keys():
        raise TypeError(f"{location}: $compare requires value, op, and to")
    left = context.evaluate(
        argument["value"], context.scope, f"{location}.$compare.value"
    )
    right = context.evaluate(argument["to"], context.scope, f"{location}.$compare.to")
    op = argument["op"]
    if not isinstance(op, str) or (
        op not in ("=", "!=", "in", "contains") and op not in _ORDERED
    ):
        raise TypeError(f"{location}: invalid $compare operator")
    if left is MISSING or right is MISSING:
        return False
    if op in ("=", "!="):
        equal = _equal(left, right)
        return equal if op == "=" else not equal
    if op == "in" and isinstance(right, list):
        return any(_equal(left, value) for value in right)
    if op == "contains" and isinstance(left, list):
        return any(_equal(value, right) for value in left)
    if op in _ORDERED:
        if left is None or right is None:
            return False
        if (_numeric(left) and _numeric(right)) or (
            isinstance(left, str) and isinstance(right, str)
        ):
            return _ORDERED[op](left, right)
    raise TypeError(f"{location}: invalid $compare operator or operand types")


def _numeric(value: Any) -> bool:
    return type(value) in (int, float)


def _equal(left: Any, right: Any) -> bool:
    if _numeric(left) and _numeric(right):
        return left == right
    if type(left) is not type(right):
        return False
    if isinstance(left, list):
        return len(left) == len(right) and all(
            _equal(a, b) for a, b in zip(left, right, strict=True)
        )
    if isinstance(left, dict):
        return left.keys() == right.keys() and all(
            _equal(value, right[key]) for key, value in left.items()
        )
    return left == right
