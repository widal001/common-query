from typing import Any

from .context import EvaluationContext


def evaluate_literal(argument: Any, _context: EvaluationContext) -> Any:
    return argument
