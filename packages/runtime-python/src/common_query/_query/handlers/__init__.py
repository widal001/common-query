from .aggregate import evaluate_count, evaluate_multiply, evaluate_sum
from .compare import evaluate_compare
from .const import evaluate_const
from .context import KeywordHandler
from .each import evaluate_each
from .exists import evaluate_exists
from .field import evaluate_field
from .filter import evaluate_filter
from .logic import evaluate_and, evaluate_not, evaluate_or
from .round import evaluate_round
from .sort import evaluate_sort
from .transform import evaluate_transform
from .when import evaluate_when

HANDLERS: dict[str, KeywordHandler] = {
    "$const": evaluate_const,
    "$each": evaluate_each,
    "$exists": evaluate_exists,
    "$field": evaluate_field,
    "$when": evaluate_when,
    "$and": evaluate_and,
    "$compare": evaluate_compare,
    "$count": evaluate_count,
    "$filter": evaluate_filter,
    "$multiply": evaluate_multiply,
    "$not": evaluate_not,
    "$or": evaluate_or,
    "$round": evaluate_round,
    "$sort": evaluate_sort,
    "$sum": evaluate_sum,
    "$transform": evaluate_transform,
}
