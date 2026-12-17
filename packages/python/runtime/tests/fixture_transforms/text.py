import json
import re
from datetime import UTC, datetime
from typing import Any

from common_query import Transforms


def parse_number(value: str) -> int | float:
    decoded = json.loads(value)
    if type(decoded) not in (int, float):
        raise ValueError("expected a JSON number")
    return decoded


def recover_number(value: str, _params: dict[str, Any]) -> dict[str, Any]:
    try:
        return {"quantity": parse_number(value)}
    except ValueError:
        return {"invalid": value}


def timestamp(value: str) -> datetime:
    return datetime.fromisoformat(value).astimezone(UTC)


def utc_date(value: float, params: dict[str, Any]) -> str:
    assert params["pattern"] == "yyyy-MM-dd"
    return datetime.fromtimestamp(value, tz=UTC).date().isoformat()


def utc_label(value: str, params: dict[str, Any]) -> str:
    assert params["pattern"] == "MMM dd, yyyy HH:mm 'UTC'" and params["locale"] == "en"
    date = timestamp(value)
    months = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
    ]
    return f"{months[date.month - 1]} {date:%d, %Y %H:%M} UTC"


TEXT: Transforms = {
    "split-literal": lambda value, params: value.split(params["separator"]),
    "trim": lambda value, _: value.strip(),
    "uppercase": lambda value, _: value.upper(),
    "lowercase": lambda value, _: value.lower(),
    "contains-text": lambda value, params: params["text"] in value,
    "regex-match": lambda value, params: (
        re.search(params["pattern"], value) is not None
    ),
    "glob-match": lambda value, params: (
        re.fullmatch(re.escape(params["pattern"]).replace(r"\*", "[^/]*"), value)
        is not None
    ),
    "regex-replace": lambda value, params: re.sub(
        params["pattern"], params["replacement"], value, count=0 if params["all"] else 1
    ),
    "join": lambda value, params: params["separator"].join(value),
    "format-template": lambda value, params: params["template"].format_map(value),
    "parse-boolean": lambda value, _: {"true": True, "false": False}[value],
    "parse-number": lambda value, _: parse_number(value),
    "parse-number-or-diagnostic": recover_number,
    "format-decimal": lambda value, params: f"{value:.{params['places']}f}",
    "parse-utc-timestamp": lambda value, _: int(timestamp(value).timestamp()),
    "format-utc-date": utc_date,
    "format-utc-timestamp": utc_label,
}
