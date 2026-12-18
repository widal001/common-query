package handlers

import (
	"cmp"
	"fmt"
	"reflect"

	"github.com/widal001/common-query/packages/go/runtime/internal/query/value"
)

func evaluateIs(argument any, context Context) (any, error) {
	parts, _ := argument.(map[string]any)
	leftExpr, hasLeft := parts["left"]
	rightExpr, hasRight := parts["right"]
	op, ok := parts["operator"].(string)
	if !hasLeft || !hasRight || !ok {
		return nil, fmt.Errorf("%s: $is requires left, operator, and right", context.Location)
	}
	switch op {
	case "eq", "in", "like", "lt", "lte", "gt", "gte":
	default:
		return nil, fmt.Errorf("%s: invalid $is operator", context.Location)
	}
	left, err := context.Evaluate(leftExpr, context.Scope, context.Location+".$is.left")
	if err != nil {
		return nil, err
	}
	right, err := context.Evaluate(rightExpr, context.Scope, context.Location+".$is.right")
	if err != nil {
		return nil, err
	}
	if left == value.Missing || right == value.Missing {
		return false, nil
	}
	if interpretation, present := parts["as"]; present {
		if interpretation != "decimal" || op == "like" {
			return nil, fmt.Errorf("%s: invalid comparison interpretation", context.Location)
		}
		return decimalComparison(left, right, op, context.Location)
	}
	switch op {
	case "eq":
		return equal(left, right), nil
	case "like":
		if left == nil || right == nil {
			return false, nil
		}
		text, a := left.(string)
		pattern, b := right.(string)
		if a && b {
			return like(text, pattern)
		}
	case "in":
		item, list := left, right
		if elements, ok := list.([]any); ok {
			for _, element := range elements {
				if equal(item, element) {
					return true, nil
				}
			}
			return false, nil
		}
	case "lt", "lte", "gt", "gte":
		if left == nil || right == nil {
			return false, nil
		}
		result, ok := ordered(left, right)
		if ok {
			switch op {
			case "lt":
				return result < 0, nil
			case "lte":
				return result <= 0, nil
			case "gt":
				return result > 0, nil
			default:
				return result >= 0, nil
			}
		}
	}
	return nil, fmt.Errorf("%s: invalid $is operator or operand types", context.Location)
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

func decimalComparison(left, right any, op, location string) (bool, error) {
	if left == nil || right == nil {
		return false, nil
	}
	a, err := value.Decimal(left, location)
	if err != nil {
		return false, err
	}
	if op == "in" {
		if items, ok := right.([]any); ok {
			for _, item := range items {
				if item == nil || item == value.Missing {
					continue
				}
				b, err := value.Decimal(item, location)
				if err != nil {
					return false, err
				}
				if a.Cmp(b) == 0 {
					return true, nil
				}
			}
			return false, nil
		}
	}
	b, err := value.Decimal(right, location)
	if err != nil {
		return false, err
	}
	comparison := a.Cmp(b)
	switch op {
	case "eq":
		return comparison == 0, nil
	case "lt":
		return comparison < 0, nil
	case "lte":
		return comparison <= 0, nil
	case "gt":
		return comparison > 0, nil
	case "gte":
		return comparison >= 0, nil
	}
	return false, fmt.Errorf("%s: invalid comparison operator", location)
}
