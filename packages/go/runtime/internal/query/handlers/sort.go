package handlers

import (
	"fmt"
	"slices"

	"github.com/widal001/common-query/packages/go/runtime/internal/query/value"
)

type sortRow struct {
	item any
	keys []any
}

type criterion struct {
	expression any
	direction  int
}

func criteria(parts map[string]any) ([]criterion, error) {
	by, exists := parts["by"]
	if !exists {
		return []criterion{{map[string]any{"$get": "$$CURRENT"}, 1}}, nil
	}
	entries, ok := by.([]any)
	if !ok || len(entries) == 0 {
		return nil, fmt.Errorf("$sort.by requires a nonempty array")
	}
	result := make([]criterion, len(entries))
	for i, entry := range entries {
		fields, _ := entry.(map[string]any)
		expr, ok := fields["value"]
		order, explicit := fields["order"]
		if !ok || explicit && order != "asc" && order != "desc" {
			return nil, fmt.Errorf("invalid $sort criterion")
		}
		result[i] = criterion{expr, 1}
		if order == "desc" {
			result[i].direction = -1
		}
	}
	return result, nil
}

func evaluateSort(argument any, context Context) (any, error) {
	parts, _ := argument.(map[string]any)
	expr, ok := parts["items"]
	if _, legacy := parts["order"]; legacy || !ok {
		return nil, fmt.Errorf("invalid $sort arguments")
	}
	by, err := criteria(parts)
	if err != nil {
		return nil, err
	}
	items, err := context.Evaluate(expr, context.Scope, context.Location+".$sort.items")
	if err != nil || items == nil || items == value.Missing {
		return items, err
	}
	list, ok := items.([]any)
	if !ok {
		return nil, fmt.Errorf("$sort expects a list")
	}
	rows := make([]sortRow, len(list))
	samples := make([]any, len(by))
	for i, item := range list {
		keys := make([]any, len(by))
		for j, c := range by {
			path := fmt.Sprintf("%s.$sort.by[%d]", context.Location, j)
			key, err := context.EvaluateItem(c.expression, item, path, i)
			if err != nil {
				return nil, err
			}
			if key == nil || key == value.Missing {
				continue
			}
			if samples[j] == nil {
				samples[j] = key
			}
			if _, ok := ordered(samples[j], key); !ok {
				return nil, fmt.Errorf("%s: expected consistent number or string keys", path)
			}
			keys[j] = key
		}
		rows[i] = sortRow{item, keys}
	}
	slices.SortStableFunc(rows, func(a, b sortRow) int {
		for j, c := range by {
			x, y := a.keys[j], b.keys[j]
			if x == nil && y == nil {
				continue
			}
			if x == nil {
				return 1
			}
			if y == nil {
				return -1
			}
			if diff, _ := ordered(x, y); diff != 0 {
				return c.direction * diff
			}
		}
		return 0
	})
	result := make([]any, len(rows))
	for i, row := range rows {
		result[i] = row.item
	}
	return result, nil
}
