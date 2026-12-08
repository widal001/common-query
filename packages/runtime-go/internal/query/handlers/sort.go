package handlers

import (
	"cmp"
	"fmt"
	"slices"

	"github.com/widal001/common-query/packages/runtime-go/internal/query/value"
)

type sortRow struct {
	item      any
	number    float64
	text      string
	stringKey bool
}

// evaluateSort sorts a new list by one numeric or string key per item.
func evaluateSort(argument any, context Context) (any, error) {
	parts, _ := argument.(map[string]any)
	itemsExpr, hasItems := parts["items"]
	direction := 1
	if requested, ok := parts["order"]; ok {
		switch requested {
		case "asc":
		case "desc":
			direction = -1
		default:
			return nil, fmt.Errorf("%s: invalid $sort order", context.Location)
		}
	}
	if !hasItems {
		return nil, fmt.Errorf("%s: $sort requires items", context.Location)
	}
	items, err := context.Evaluate(itemsExpr, context.Scope, context.Location+".$sort.items")
	if err != nil || items == value.Missing {
		return items, err
	}
	list, ok := items.([]any)
	if !ok {
		return nil, fmt.Errorf("%s: $sort expects a list", context.Location)
	}
	rows := make([]sortRow, 0, len(list))
	for i, item := range list {
		path := fmt.Sprintf("%s.$sort.by[%d]", context.Location, i)
		key := item
		if expr, ok := parts["by"]; ok {
			key, err = context.Evaluate(expr, item, path)
			if err != nil {
				return nil, err
			}
		}
		text, stringKey := key.(string)
		number, numeric := value.Number(key)
		if !stringKey && !numeric {
			return nil, fmt.Errorf("%s: expected a number or string", path)
		}
		if i > 0 && rows[0].stringKey != stringKey {
			return nil, fmt.Errorf("%s: sort keys must have the same type", path)
		}
		rows = append(rows, sortRow{item: item, number: number, text: text, stringKey: stringKey})
	}
	slices.SortStableFunc(rows, func(a, b sortRow) int {
		if a.stringKey {
			return direction * cmp.Compare(a.text, b.text)
		}
		return direction * cmp.Compare(a.number, b.number)
	})
	result := make([]any, len(rows))
	for index, row := range rows {
		result[index] = row.item
	}
	return result, nil
}
