package handlers

import (
	"fmt"

	"github.com/widal001/common-query/packages/runtime-go/internal/query/value"
)

// evaluateWhen evaluates only the selected branch. A blank condition produces no value.
func evaluateWhen(argument any, context Context) (any, error) {
	scope, location := context.Scope, context.Location
	parts, _ := argument.(map[string]any)
	conditionExpr, hasCondition := parts["condition"]
	thenExpr, hasThen := parts["then"]
	if !hasCondition || !hasThen {
		return nil, fmt.Errorf("%s: invalid or unsupported word $when", location)
	}

	childLocation := location + ".$when"
	condition, err := context.Evaluate(conditionExpr, scope, childLocation)
	if err != nil {
		return nil, err
	}
	if value.IsBlank(condition) {
		return value.Missing, nil
	}
	matches, ok := condition.(bool)
	if !ok {
		return nil, fmt.Errorf("%s: expected a boolean condition", location)
	}
	if matches {
		return context.Evaluate(thenExpr, scope, childLocation)
	}
	otherwise, ok := parts["else"]
	if !ok {
		return value.Missing, nil
	}
	return context.Evaluate(otherwise, scope, childLocation)
}
