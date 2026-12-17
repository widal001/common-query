from collections.abc import Callable, Mapping
from typing import Any

Transform = Callable[[Any, dict[str, Any]], Any]
Transforms = Mapping[str, Transform]
