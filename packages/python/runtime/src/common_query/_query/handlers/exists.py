from typing import Any

from ..blank import MISSING
from .context import EvaluationContext


def evaluate_exists(argument: Any, context: EvaluationContext) -> bool:
    result = context.evaluate(argument, context.scope, f"{context.location}.$exists")
    return result is not MISSING
