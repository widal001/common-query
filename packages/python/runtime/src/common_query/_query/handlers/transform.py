from typing import Any

from ..blank import MISSING, normalize_json
from .context import EvaluationContext


def evaluate_transform(argument: Any, context: EvaluationContext) -> Any:
    location = context.location
    if not isinstance(argument, dict) or "value" not in argument:
        raise TypeError(f"{location}: invalid $transform arguments")
    name = argument.get("name")
    params = argument.get("params", {})
    if not isinstance(name, str) or not isinstance(params, dict):
        raise TypeError(f"{location}: invalid $transform arguments")
    if name not in context.transforms:
        raise ValueError(f"{location}: unknown transform {name}")
    value = context.evaluate(
        argument["value"], context.scope, f"{location}.$transform.value"
    )
    if value is MISSING:
        return MISSING
    try:
        return context.transforms[name](normalize_json(value), params)
    except (TypeError, ValueError, KeyError) as error:
        raise ValueError(f"{location}: transform {name} failed: {error}") from error
