import re
from decimal import Decimal
from fractions import Fraction
from math import isfinite
from typing import Any

_DECIMAL = re.compile(r"[+-]?\d+(?:\.\d+)?(?:[eE]([+-]?\d+))?", re.ASCII)


def decimal(value: Any, location: str) -> Fraction:
    text = str(value) if type(value) in (float, int, str) else ""
    match = _DECIMAL.fullmatch(text)
    if match is None or abs(int(match[1] or 0)) > 308:
        raise ValueError(f"{location}: expected a decimal number")
    return Fraction(Decimal(text))


def as_number(value: Fraction, location: str) -> float:
    try:
        result = float(value)
    except OverflowError as error:
        raise ValueError(
            f"{location}: numeric result exceeds the JSON number range"
        ) from error
    if not isfinite(result):
        raise ValueError(f"{location}: numeric result exceeds the JSON number range")
    return result


def round_decimal(value: Fraction, places: int) -> Fraction:
    unit = Fraction(10) ** places
    rounded = abs(value) * unit + Fraction(1, 2)
    return Fraction(int(rounded) * (-1 if value < 0 else 1), 1) / unit


def divide(a: Fraction, b: Fraction, location: str) -> float:
    if not b:
        raise ValueError(f"{location}: division by zero")
    return as_number(a / b, location)


def subtract(start: Fraction, amounts: list[Fraction], location: str) -> float:
    return as_number(start - sum(amounts, start=Fraction(0)), location)
