from typing import Any

MISSING = object()


def normalize_json(value: Any) -> Any:
    """Resolve missing entries when a value crosses a JSON boundary."""
    if isinstance(value, list):
        return [None if item is MISSING else normalize_json(item) for item in value]
    if isinstance(value, dict):
        return {key: normalize_json(item) for key, item in value.items() if item is not MISSING}
    return value
