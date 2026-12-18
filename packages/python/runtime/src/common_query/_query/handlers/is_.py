import operator
from typing import Any

from ..blank import MISSING
from ..decimal import decimal
from .context import EvaluationContext
from .like import like

_ORDERED = {
    "lt": operator.lt,
    "lte": operator.le,
    "gt": operator.gt,
    "gte": operator.ge,
}


def evaluate_is(argument: Any, context: EvaluationContext) -> bool:
    location = context.location
    if (
        not isinstance(argument, dict)
        or not {"left", "operator", "right"} <= argument.keys()
    ):
        raise TypeError(f"{location}: $is requires left, operator, and right")
    left = context.evaluate(argument["left"], context.scope, f"{location}.$is.left")
    right = context.evaluate(argument["right"], context.scope, f"{location}.$is.right")
    op = argument["operator"]
    if not isinstance(op, str) or (
        op not in ("eq", "in", "like") and op not in _ORDERED
    ):
        raise TypeError(f"{location}: invalid $is operator")
    if left is MISSING or right is MISSING:
        return False
    if "as" in argument:
        if argument["as"] != "decimal" or op == "like":
            raise TypeError(f"{location}: invalid comparison interpretation")
        if left is None or right is None:
            return False
        number = decimal(left, location)
        if op == "in" and isinstance(right, list):
            return any(item is not MISSING and item is not None and number == decimal(item, location) for item in right)
        other = decimal(right, location)
        if op == "eq":
            return number == other
        if op in _ORDERED:
            return _ORDERED[op](number, other)
        raise TypeError(f"{location}: invalid comparison operator")
    if op == "eq":
        return _equal(left, right)
    if op == "like":
        if left is None or right is None:
            return False
        if isinstance(left, str) and isinstance(right, str):
            return like(left, right)
    if op == "in" and isinstance(right, list):
        return any(_equal(left, value) for value in right)
    if op in _ORDERED:
        if left is None or right is None:
            return False
        if (_numeric(left) and _numeric(right)) or (
            isinstance(left, str) and isinstance(right, str)
        ):
            return _ORDERED[op](left, right)
    raise TypeError(f"{location}: invalid $is operator or operand types")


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
