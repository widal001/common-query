from typing import Any, Protocol, TypeVar, overload

from .formats.json import JsonCodec

EncodedInput_contra = TypeVar("EncodedInput_contra", contravariant=True)
EncodedOutput_co = TypeVar("EncodedOutput_co", covariant=True)
Encoded = TypeVar("Encoded")


class DataDecoder(Protocol[EncodedInput_contra]):
    def decode(self, source: EncodedInput_contra) -> Any: ...


class DataEncoder(Protocol[EncodedOutput_co]):
    def encode(self, value: Any) -> EncodedOutput_co: ...


_JSON = JsonCodec()


@overload
def parse_data(source: str) -> Any: ...


@overload
def parse_data(source: Encoded, codec: DataDecoder[Encoded]) -> Any: ...


def parse_data(source: Any, codec: DataDecoder[Any] | None = None) -> Any:
    """Decode a JSON-compatible value using the supplied codec, defaulting to JSON."""
    return (codec if codec is not None else _JSON).decode(source)


@overload
def serialize_data(value: Any) -> str: ...


@overload
def serialize_data(value: Any, codec: DataEncoder[Encoded]) -> Encoded: ...


def serialize_data(value: Any, codec: DataEncoder[Any] | None = None) -> Any:
    """Encode a JSON-compatible value using the supplied codec, defaulting to JSON."""
    return (codec if codec is not None else _JSON).encode(value)
