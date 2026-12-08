package handlers

import "github.com/widal001/common-query/packages/runtime-go/internal/query/value"

func evaluateExists(argument any, context Context) (any, error) {
	result, err := context.Evaluate(argument, context.Scope, context.Location+".$exists")
	if err != nil {
		return nil, err
	}
	return result != value.Missing, nil
}
