from typing import Any

from .blank import MISSING
from .handlers import HANDLERS
from .handlers.context import EvaluationContext
from .transform import Transforms


def evaluate(
    expression: Any,
    scope: Any,
    location: str,
    root: Any,
    transforms: Transforms,
    index: Any = MISSING,
) -> Any:
    """Walk the target shape and omit missing object properties."""

    def child(expression: Any, scope: Any, path: str, item_index: Any = index) -> Any:
        return evaluate(expression, scope, path, root, transforms, item_index)

    if isinstance(expression, list):
        result = []
        for i, item in enumerate(expression):
            value = child(item, scope, f"{location}[{i}]")
            result.append(None if value is MISSING else value)
        return result
    if not isinstance(expression, dict):
        return expression

    word = next(
        (key for key in expression if key.startswith("$") and not key.startswith("$$")),
        None,
    )
    if word is None:
        result = {}
        for key, expr in expression.items():
            value = child(expr, scope, f"{location}.{key}")
            if value is not MISSING:
                result[key[1:] if key.startswith("$$") else key] = value
        return result

    handler = HANDLERS.get(word)
    if len(expression) != 1 or handler is None:
        raise TypeError(f"{location}: invalid or unsupported word {word}")
    return handler(
        expression[word],
        EvaluationContext(scope, root, transforms, location, child, index),
    )
