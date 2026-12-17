from collections.abc import Callable
from dataclasses import dataclass
from typing import Any

from ..transform import Transforms


@dataclass(frozen=True)
class EvaluationContext:
    scope: Any
    root: Any
    transforms: Transforms
    location: str
    evaluate: Callable[[Any, Any, str], Any]


KeywordHandler = Callable[[Any, EvaluationContext], Any]
