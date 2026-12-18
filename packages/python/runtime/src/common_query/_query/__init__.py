from dataclasses import dataclass
from typing import Any

from .blank import MISSING, normalize_json
from .evaluate import evaluate
from .prepare import prepare_query
from .transform import Transforms


@dataclass(frozen=True)
class EvaluationResult:
    """A decoded value or an absent result. A present value may be None."""

    present: bool
    value: Any = None


def evaluate_query(
    query: Any, input_data: Any, transforms: Transforms | None = None
) -> EvaluationResult:
    """Evaluate one decoded query against a decoded input value."""
    expression, registered = prepare_query(query, transforms or {})
    value = evaluate(expression, input_data, "$", input_data, registered)
    return (
        EvaluationResult(False) if value is MISSING else EvaluationResult(True, normalize_json(value))
    )
