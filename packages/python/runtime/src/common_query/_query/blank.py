from typing import Any

MISSING = object()


def is_blank(value: Any) -> bool:
    return value is MISSING or value is None or value == "" or value == []
