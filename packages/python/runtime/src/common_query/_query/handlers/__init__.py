from .aggregate import evaluate_count, evaluate_multiply, evaluate_sum
from .arithmetic import evaluate_divide, evaluate_subtract
from .context import KeywordHandler
from .each import evaluate_each
from .exists import evaluate_exists
from .filter import evaluate_filter
from .get import evaluate_get
from .if_ import evaluate_if
from .is_ import evaluate_is
from .literal import evaluate_literal
from .lookup import evaluate_lookup
from .logic import evaluate_and, evaluate_not, evaluate_or
from .round import evaluate_round
from .sort import evaluate_sort
from .transform import evaluate_transform

HANDLERS: dict[str, KeywordHandler] = {
    "$literal": evaluate_literal,
    "$each": evaluate_each,
    "$exists": evaluate_exists,
    "$get": evaluate_get,
    "$if": evaluate_if,
    "$and": evaluate_and,
    "$is": evaluate_is,
    "$lookup": evaluate_lookup,
    "$count": evaluate_count,
    "$filter": evaluate_filter,
    "$multiply": evaluate_multiply,
    "$not": evaluate_not,
    "$or": evaluate_or,
    "$divide": evaluate_divide,
    "$subtract": evaluate_subtract,
    "$round": evaluate_round,
    "$sort": evaluate_sort,
    "$sum": evaluate_sum,
    "$transform": evaluate_transform,
}
