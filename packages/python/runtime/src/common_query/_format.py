from typing import Any, Protocol, TypeVar, overload

from ._format_json import JsonFormat

SerializedInput_contra = TypeVar("SerializedInput_contra", contravariant=True)
SerializedOutput_co = TypeVar("SerializedOutput_co", covariant=True)
Serialized = TypeVar("Serialized")


class DataParser(Protocol[SerializedInput_contra]):
    def parse(self, source: SerializedInput_contra) -> Any: ...


class DataSerializer(Protocol[SerializedOutput_co]):
    def serialize(self, value: Any) -> SerializedOutput_co: ...


class Format(DataParser[Serialized], DataSerializer[Serialized], Protocol[Serialized]):
    """A format that supports both parsing and serialization."""


_JSON: Format[str] = JsonFormat()


@overload
def parse_data(source: str) -> Any: ...


@overload
def parse_data(source: Serialized, data_format: DataParser[Serialized]) -> Any: ...


def parse_data(source: Any, data_format: DataParser[Any] | None = None) -> Any:
    """Parse a JSON-compatible value using the supplied format, defaulting to JSON."""
    return (data_format if data_format is not None else _JSON).parse(source)


@overload
def serialize_data(value: Any) -> str: ...


@overload
def serialize_data(
    value: Any, data_format: DataSerializer[Serialized]
) -> Serialized: ...


def serialize_data(value: Any, data_format: DataSerializer[Any] | None = None) -> Any:
    """Serialize a JSON-compatible value using the supplied format, defaulting to JSON."""
    return (data_format if data_format is not None else _JSON).serialize(value)
