package handlers

import (
	"fmt"

	"github.com/widal001/common-query/packages/go/runtime/internal/query/value"
)

// evaluateFilter keeps matching items in their original order.
func evaluateFilter(argument any, context Context) (any, error) {
	parts, _ := argument.(map[string]any)
	itemsExpr, hasItems := parts["items"]
	predicate, hasPredicate := parts["where"]
	if !hasItems || !hasPredicate {
		return nil, fmt.Errorf("%s: $filter requires items and where", context.Location)
	}
	items, err := context.Evaluate(itemsExpr, context.Scope, context.Location+".$filter.items")
	if err != nil || items == value.Missing {
		return items, err
	}
	list, ok := items.([]any)
	if !ok {
		return nil, fmt.Errorf("%s: $filter expects a list", context.Location)
	}
	result := make([]any, 0, len(list))
	for index, item := range list {
		path := fmt.Sprintf("%s.$filter.where[%d]", context.Location, index)
		matches, err := context.EvaluateItem(predicate, item, path, index)
		if err != nil {
			return nil, err
		}

		if matches == value.Missing {
			continue
		}
		keep, ok := matches.(bool)
		if !ok {
			return nil, fmt.Errorf("%s: expected a boolean", path)
		}
		if keep {
			result = append(result, item)
		}
	}
	return result, nil
}
