from typing import Any

from ..blank import MISSING
from ..decimal import decimal, divide, subtract
from .context import EvaluationContext


def evaluate_divide(argument: Any, context: EvaluationContext) -> Any:
    path = context.location + ".$divide"
    a, b = _operands(argument, "value", "by", path, context)
    if a is MISSING or b is MISSING:
        return MISSING
    if a is None or b is None:
        return None
    return divide(decimal(a, path), decimal(b, path), path)


def evaluate_subtract(argument: Any, context: EvaluationContext) -> Any:
    path = context.location + ".$subtract"
    start, amounts = _operands(argument, "value", "minus", path, context)
    if not isinstance(amounts, list):
        amounts = [amounts]
    if start is MISSING or MISSING in amounts:
        return MISSING
    if start is None or None in amounts:
        return None
    return subtract(decimal(start, path), [decimal(v, path) for v in amounts], path)


def _operands(
    argument: Any, left: str, right: str, path: str, context: EvaluationContext
) -> tuple[Any, Any]:
    if not isinstance(argument, dict) or argument.keys() != {left, right}:
        raise ValueError(f"{path}: invalid operands")
    return (
        context.evaluate(argument[left], context.scope, f"{path}.{left}"),
        [
            context.evaluate(v, context.scope, f"{path}.minus[{i}]")
            for i, v in enumerate(argument[right])
        ]
        if right == "minus" and isinstance(argument[right], list)
        else context.evaluate(argument[right], context.scope, f"{path}.{right}"),
    )
