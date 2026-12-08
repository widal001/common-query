package handlers

import (
	"cmp"
	"fmt"
	"reflect"

	"github.com/widal001/common-query/packages/runtime-go/internal/query/value"
)

func evaluateCompare(argument any, context Context) (any, error) {
	parts, _ := argument.(map[string]any)
	valueExpr, hasValue := parts["value"]
	toExpr, hasTo := parts["to"]
	op, ok := parts["op"].(string)
	if !hasValue || !hasTo || !ok {
		return nil, fmt.Errorf("%s: $compare requires value, op, and to", context.Location)
	}
	switch op {
	case "=", "!=", "in", "contains", "<", "<=", ">", ">=":
	default:
		return nil, fmt.Errorf("%s: invalid $compare operator", context.Location)
	}
	left, err := context.Evaluate(valueExpr, context.Scope, context.Location+".$compare.value")
	if err != nil {
		return nil, err
	}
	right, err := context.Evaluate(toExpr, context.Scope, context.Location+".$compare.to")
	if err != nil {
		return nil, err
	}
	if left == value.Missing || right == value.Missing {
		return false, nil
	}
	switch op {
	case "=":
		return equal(left, right), nil
	case "!=":
		return !equal(left, right), nil
	case "in", "contains":
		item, list := left, right
		if op == "contains" {
			item, list = right, left
		}
		if elements, ok := list.([]any); ok {
			for _, element := range elements {
				if equal(item, element) {
					return true, nil
				}
			}
			return false, nil
		}
	case "<", "<=", ">", ">=":
		if left == nil || right == nil {
			return false, nil
		}
		result, ok := ordered(left, right)
		if ok {
			switch op {
			case "<":
				return result < 0, nil
			case "<=":
				return result <= 0, nil
			case ">":
				return result > 0, nil
			default:
				return result >= 0, nil
			}
		}
	}
	return nil, fmt.Errorf("%s: invalid $compare operator or operand types", context.Location)
}

func ordered(left, right any) (int, bool) {
	if a, ok := left.(string); ok {
		b, ok := right.(string)
		return cmp.Compare(a, b), ok
	}
	a, ok := value.Number(left)
	b, other := value.Number(right)
	return cmp.Compare(a, b), ok && other
}

func equal(left, right any) bool {
	if a, ok := value.Number(left); ok {
		b, ok := value.Number(right)
		return ok && a == b
	}
	switch a := left.(type) {
	case []any:
		b, ok := right.([]any)
		if !ok || len(a) != len(b) {
			return false
		}
		for index, item := range a {
			if !equal(item, b[index]) {
				return false
			}
		}
		return true
	case map[string]any:
		b, ok := right.(map[string]any)
		if !ok || len(a) != len(b) {
			return false
		}
		for key, item := range a {
			if other, ok := b[key]; !ok || !equal(item, other) {
				return false
			}
		}
		return true
	default:
		return reflect.DeepEqual(left, right)
	}
}
