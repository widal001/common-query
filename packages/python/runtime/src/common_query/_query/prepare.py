from typing import Any

from jsonschema import Draft202012Validator
from jsonschema.exceptions import SchemaError
from referencing import Registry

from .transform import Transform, Transforms

_SUPPORTED_FEATURES = {"filter", "sort", "computed-boolean-lists", "typed-comparisons"}


def prepare_query(query: Any, transforms: Transforms) -> tuple[Any, Transforms]:
    if not isinstance(query, dict) or "query" not in query:
        raise TypeError("Expected a query object with commonQueryVersion and query.")
    if query.get("commonQueryVersion") != "0.1.0":
        raise ValueError("Unsupported CommonQuery version. Expected 0.1.0.")
    if "metadata" in query and not isinstance(query["metadata"], dict):
        raise TypeError("Query metadata must be an object.")
    requires = query.get("requires", {})
    if not isinstance(requires, dict):
        raise TypeError("Query requires must be an object.")

    features = requires.get("features", [])
    if not isinstance(features, list):
        raise TypeError("Required features must be an array.")
    for feature in features:
        if not isinstance(feature, str) or feature not in _SUPPORTED_FEATURES:
            raise ValueError(f"Unsupported required feature: {feature}.")

    contracts = requires.get("transforms", {})
    if not isinstance(contracts, dict):
        raise TypeError("Required transforms must be an object.")
    if not contracts:
        return query["query"], transforms

    registered = dict(transforms)
    for name, contract in contracts.items():
        if not callable(transforms.get(name)):
            raise TypeError(f"Missing required transform: {name}.")
        registered[name] = _with_contract(name, transforms[name], contract)
    return query["query"], registered


def _with_contract(name: str, transform: Transform, contract: Any) -> Transform:
    if not isinstance(contract, dict) or "value" not in contract:
        raise TypeError(f"Invalid contract for transform {name}.")
    declared_params = contract.get("params", {})
    if not isinstance(declared_params, dict):
        raise TypeError(f"Invalid contract for transform {name}.")

    def compile_schema(schema: Any, label: str) -> Draft202012Validator:
        try:
            Draft202012Validator.check_schema(schema)
        except SchemaError as error:
            raise ValueError(f"Invalid schema for transform {name} {label}.") from error
        return Draft202012Validator(schema, registry=Registry())

    input_schema = compile_schema(contract["value"], "value")
    params = {
        key: compile_schema(schema, f"parameter {key}")
        for key, schema in declared_params.items()
    }

    def checked(value: Any, args: dict[str, Any]) -> Any:
        if not input_schema.is_valid(value):
            raise ValueError(f"Transform {name} value does not match its schema.")
        if args.keys() != params.keys():
            raise ValueError(
                f"Transform {name} parameters do not match their declaration."
            )
        for key, validate in params.items():
            if not validate.is_valid(args[key]):
                raise ValueError(
                    f"Transform {name} parameter {key} does not match its schema."
                )
        return transform(value, args)

    return checked
