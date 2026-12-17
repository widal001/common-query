package handlers

import (
	"fmt"

	"github.com/widal001/common-query/packages/go/runtime/internal/query/value"
)

// evaluateEach evaluates the list in the enclosing scope and the return expression in each item's scope.
func evaluateEach(argument any, context Context) (any, error) {
	scope, location := context.Scope, context.Location
	parts, _ := argument.(map[string]any)
	itemsExpr, hasItems := parts["items"]
	if !hasItems {
		return nil, fmt.Errorf("%s: invalid or unsupported word $each", location)
	}

	items, err := context.Evaluate(itemsExpr, scope, location+".$each")
	if err != nil {
		return nil, err
	}
	if items == nil || items == value.Missing {
		return items, nil
	}
	list, ok := items.([]any)
	if !ok {
		return nil, fmt.Errorf("%s: expected a list", location)
	}
	returnExpr, hasReturn := parts["return"]
	if !hasReturn {
		return list, nil
	}

	// Retain the position of missing results in the output list.
	results := make([]any, len(list))
	for index, item := range list {
		result, err := context.EvaluateItem(returnExpr, item, fmt.Sprintf("%s[%d]", location, index), index)
		if err != nil {
			return nil, err
		}
		results[index] = value.ArrayItem(result)
	}
	return results, nil
}
