from pathlib import Path

import pytest

from common_query import parse_data, serialize_data

FIXTURES = Path(__file__).resolve().parents[3] / "fixtures"


def test_decodes_a_json_object():
    source = FIXTURES / "codecs" / "basic.json"
    assert parse_data(source.read_text(encoding="utf-8")) == {
        "title": "Inventory",
        "fields": ["sku", "quantity"],
    }


@pytest.mark.parametrize("source", ["{", "{} {}", '{"value": NaN}'])
def test_rejects_malformed_json(source):
    with pytest.raises((TypeError, ValueError)):
        parse_data(source)


def test_uses_the_supplied_decoder_and_encoder():
    class Codec:
        def decode(self, source):
            return source.split(",")

        def encode(self, value):
            return ",".join(value)

    codec = Codec()
    assert serialize_data(parse_data("A123,B456", codec), codec) == "A123,B456"
    assert parse_data(serialize_data({"code": "A123"})) == {"code": "A123"}


@pytest.mark.parametrize("value", [["A123"], "A123", 1, False, None])
def test_round_trips_root_arrays_and_scalars_through_json(value):
    assert parse_data(serialize_data(value)) == value
