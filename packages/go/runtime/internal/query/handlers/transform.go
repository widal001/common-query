package handlers

import (
	"fmt"

	"github.com/widal001/common-query/packages/go/runtime/internal/query/value"
)

func evaluateTransform(argument any, context Context) (any, error) {
	parts, _ := argument.(map[string]any)
	expr, hasValue := parts["value"]
	name, ok := parts["name"].(string)
	if !hasValue || !ok {
		return nil, fmt.Errorf("%s: invalid $transform arguments", context.Location)
	}
	params := map[string]any{}
	if supplied, present := parts["params"]; present {
		params, ok = supplied.(map[string]any)
		if !ok {
			return nil, fmt.Errorf("%s: invalid $transform params", context.Location)
		}
	}
	transform := context.Transforms[name]
	if transform == nil {
		return nil, fmt.Errorf("%s: unknown transform %s", context.Location, name)
	}
	input, err := context.Evaluate(expr, context.Scope, context.Location+".$transform.value")
	if err != nil || input == value.Missing {
		return input, err
	}
	result, err := transform(value.NormalizeJSON(input), params)
	if err != nil {
		return nil, fmt.Errorf("%s: transform %s failed: %w", context.Location, name, err)
	}
	return result, nil
}
