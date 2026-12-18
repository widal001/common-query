from typing import Any

from ..blank import MISSING
from ..decimal import as_number, decimal, round_decimal
from .context import EvaluationContext


def evaluate_round(argument: Any, context: EvaluationContext) -> Any:
    location = context.location
    if not isinstance(argument, dict) or "value" not in argument:
        raise TypeError(f"{location}: $round requires value")
    value = context.evaluate(
        argument["value"], context.scope, f"{location}.$round.value"
    )
    if value is MISSING or value is None:
        return value
    places = context.evaluate(
        argument.get("places", 0), context.scope, f"{location}.$round.places"
    )
    if places is MISSING:
        places = 0
    if type(places) not in (int, float) or abs(places) > 308 or places != int(places):
        raise TypeError(f"{location}: invalid decimal places")
    return as_number(round_decimal(decimal(value, location), int(places)), location)
