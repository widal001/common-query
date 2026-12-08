from itertools import zip_longest
from typing import Any

from common_query import Transforms


def group_sum(rows: list[dict[str, Any]], params: dict[str, Any]) -> dict[str, Any]:
    result: dict[str, Any] = {}
    for row in rows:
        key = row[params["key"]]
        result[key] = result.get(key, 0) + row[params["amount"]]
    return result


def index_by(rows: list[dict[str, Any]], params: dict[str, Any]) -> dict[str, Any]:
    assert params["onDuplicate"] == "error"
    result = {}
    for row in rows:
        key = row[params["key"]]
        assert key not in result
        result[key] = row[params["value"]]
    return result


def zip_arrays(items: list[list[Any]], params: dict[str, Any]) -> list[list[Any]]:
    assert params["unequalLength"] == "null-pad"
    return [list(row) for row in zip_longest(*items)]


def zip_to_object(
    source: dict[str, list[Any]], params: dict[str, Any]
) -> dict[str, Any]:
    headers, values = source["headers"], source["values"]
    assert len(headers) == len(set(headers))
    assert len(headers) == len(values) or (
        params["unequalLength"] == "null-pad" and len(values) < len(headers)
    )
    return {
        key: values[i] if i < len(values) else None for i, key in enumerate(headers)
    }


COLLECTIONS: Transforms = {
    "unique-stable": lambda values, _: list(dict.fromkeys(values)),
    "flatten-one": lambda values, _: [item for row in values for item in row],
    "last": lambda values, _: values[-1],
    "zip": zip_arrays,
    "group-sum": group_sum,
    "index-by": index_by,
    "zip-to-object": zip_to_object,
}
