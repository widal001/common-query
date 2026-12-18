package handlers

import (
	"fmt"

	"github.com/widal001/common-query/packages/go/runtime/internal/query/value"
)

func evaluateDivide(argument any, context Context) (any, error) {
	path := context.Location + ".$divide"
	a, b, err := operands(argument, "value", "by", path, context)
	if err != nil {
		return nil, err
	}
	if a == value.Missing || b == value.Missing {
		return value.Missing, nil
	}
	if a == nil || b == nil {
		return nil, nil
	}
	return value.Divide(a, b, path)
}

func evaluateSubtract(argument any, context Context) (any, error) {
	path := context.Location + ".$subtract"
	start, items, err := operands(argument, "value", "minus", path, context)
	if err != nil {
		return nil, err
	}
	amounts, ok := items.([]any)
	if !ok {
		amounts = []any{items}
	}
	null := start == nil
	if start == value.Missing {
		return start, nil
	}
	present := make([]any, 0, len(amounts))
	for _, item := range amounts {
		if item == value.Missing {
			continue
		}
		null = null || item == nil
		present = append(present, item)
	}
	if null {
		return nil, nil
	}
	return value.Subtract(start, present, path)
}

func operands(argument any, left, right, path string, context Context) (any, any, error) {
	fields, _ := argument.(map[string]any)
	a, hasLeft := fields[left]
	b, hasRight := fields[right]
	if !hasLeft || !hasRight || len(fields) != 2 {
		return nil, nil, fmt.Errorf("%s: invalid operands", path)
	}
	first, err := context.Evaluate(a, context.Scope, path+"."+left)
	if err != nil {
		return nil, nil, err
	}
	second, err := context.Evaluate(b, context.Scope, path+"."+right)
	return first, second, err
}
