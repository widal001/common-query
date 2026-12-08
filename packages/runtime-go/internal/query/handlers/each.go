package handlers

import (
	"fmt"

	"github.com/widal001/common-query/packages/runtime-go/internal/query/value"
)

// evaluateEach evaluates the list in the enclosing scope and the map in each item's scope.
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
	if _, isList := items.([]any); !isList && value.IsBlank(items) {
		return value.Missing, nil
	}
	list, ok := items.([]any)
	if !ok {
		return nil, fmt.Errorf("%s: expected a list", location)
	}
	mapExpr, hasMap := parts["map"]
	if !hasMap {
		return list, nil
	}

	// Retain the position of missing results in the output list.
	results := make([]any, len(list))
	for index, item := range list {
		result, err := context.Evaluate(mapExpr, item, fmt.Sprintf("%s[%d]", location, index))
		if err != nil {
			return nil, err
		}
		results[index] = value.ArrayItem(result)
	}
	return results, nil
}
