from copy import deepcopy
from typing import Any

from common_query import Transforms


def remove_recursive(value: Any, key: str) -> Any:
    if isinstance(value, list):
        return [remove_recursive(item, key) for item in value]
    if isinstance(value, dict):
        return {
            name: remove_recursive(item, key)
            for name, item in value.items()
            if name != key
        }
    return value


def edit_path(value: Any, params: dict[str, Any], *, remove: bool) -> Any:
    output = deepcopy(value)
    target = output
    for key in params["path"][:-1]:
        target = target[key]
    key = params["path"][-1]
    if remove:
        del target[key]
    else:
        target[key] = params["replacement"]
    return output


def rename_key(value: dict[str, Any], params: dict[str, Any]) -> dict[str, Any]:
    assert params["onCollision"] == "error"
    target = params["to"]
    assert target not in value
    return {
        target if name == params["from"] else name: item for name, item in value.items()
    }


def merge_objects(
    values: list[dict[str, Any]], params: dict[str, Any]
) -> dict[str, Any]:
    assert params["precedence"] == "last"
    return {key: item for value in values for key, item in value.items()}


def enrich(value: dict[str, Any], params: dict[str, Any]) -> list[dict[str, Any]]:
    products = value["products"]
    return [
        {**row, params["into"]: products[row[params["key"]]]}
        if row[params["key"]] in products
        else row
        for row in value["lines"]
    ]


OBJECTS: Transforms = {
    "object-entries": lambda value, params: [
        {params["keyField"]: key, params["valueField"]: value[key]}
        for key in sorted(value)
    ],
    "merge-objects": merge_objects,
    "rename-key": rename_key,
    "remove-key-recursive": lambda value, params: remove_recursive(
        value, params["key"]
    ),
    "remove-path": lambda value, params: edit_path(value, params, remove=True),
    "set-path": lambda value, params: edit_path(value, params, remove=False),
    "enrich-by-lookup": enrich,
}
