import json
from typing import Any, Never


class JsonFormat:
    def parse(self, source: str) -> Any:
        return json.loads(source, parse_constant=_reject_non_json_constant)

    def serialize(self, value: Any) -> str:
        return json.dumps(value, allow_nan=False)


def _reject_non_json_constant(token: str) -> Never:
    raise ValueError(f"Invalid JSON constant: {token}")
