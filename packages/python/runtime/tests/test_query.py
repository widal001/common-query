import json
from pathlib import Path

import pytest
from fixture_transforms import TRANSFORMS

from common_query import EvaluationResult, evaluate_query

QUERY_ROOT = Path(__file__).resolve().parents[4] / "fixtures" / "evaluation" / "valid"
QUERY_CASES = sorted(QUERY_ROOT.glob("*/*/*/query.json"))


def test_has_shared_query_fixtures():
    assert QUERY_CASES


@pytest.mark.parametrize(
    "path",
    QUERY_CASES,
    ids=lambda path: path.parent.relative_to(QUERY_ROOT).as_posix(),
)
def test_shared_query(path):
    saved, source, expected = (
        json.loads(path.with_name(f"{role}.json").read_text(encoding="utf-8"))
        for role in ("query", "input", "output")
    )
    required = saved.get("requires", {}).get("transforms", {})
    transforms = {name: TRANSFORMS[name] for name in required}
    assert evaluate_query(saved, source, transforms) == EvaluationResult(True, expected)


def test_evaluation_accepts_a_root_array():
    assert evaluate_query(
        {"commonQueryVersion": "0.1.0", "query": {"$get": "$$INPUT[0]"}}, ["A123"]
    ) == EvaluationResult(True, "A123")


def test_evaluation_distinguishes_missing_and_null():
    assert evaluate_query(
        {"commonQueryVersion": "0.1.0", "query": {"$get": "sku"}}, {}
    ) == EvaluationResult(False)
    assert evaluate_query(
        {"commonQueryVersion": "0.1.0", "query": {"$get": "sku"}}, {"sku": None}
    ) == EvaluationResult(True, None)


@pytest.mark.parametrize(
    "path",
    sorted((QUERY_ROOT.parent / "invalid").glob("*.json")),
    ids=lambda path: path.stem,
)
def test_invalid_evaluation(path):
    fixture = json.loads(path.read_text(encoding="utf-8"))

    def unexpected_transform(_value, _params):
        pytest.fail("Invalid transform should not run")

    transforms = {name: unexpected_transform for name in fixture.get("register", [])}
    with pytest.raises((TypeError, ValueError)) as error:
        evaluate_query(fixture["query"], fixture["input"], transforms)
    assert fixture["error"] in str(error.value).lower()


def test_scoped_paths_and_like():
    query = {
        "$each": {
            "items": {"$get": "$$INPUT"},
            "return": {
                "$$index": {"$get": "$$INDEX"},
                "matches": {
                    "$is": {
                        "left": {"$get": '["a.b"][-1]'},
                        "operator": "like",
                        "right": r"_\%%",
                    }
                },
            },
        }
    }
    result = evaluate_query(
        {"commonQueryVersion": "0.1.0", "query": query}, [{"a.b": ["x", "🌿%done"]}]
    )
    assert result.present and result.value == [{"$index": 0, "matches": True}]
