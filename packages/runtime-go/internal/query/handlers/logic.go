package handlers

import "fmt"

func evaluateAnd(argument any, context Context) (any, error) {
	return evaluateBooleans(argument, context, "$and", true)
}

func evaluateOr(argument any, context Context) (any, error) {
	return evaluateBooleans(argument, context, "$or", false)
}

func evaluateNot(argument any, context Context) (any, error) {
	value, err := context.Evaluate(argument, context.Scope, context.Location+".$not")
	if err != nil {
		return nil, err
	}
	boolean, ok := value.(bool)
	if !ok {
		return nil, fmt.Errorf("%s: $not expects a boolean", context.Location)
	}
	return !boolean, nil
}

func evaluateBooleans(argument any, context Context, word string, all bool) (any, error) {
	value, err := context.Evaluate(argument, context.Scope, context.Location+"."+word)
	if err != nil {
		return nil, err
	}
	list, ok := value.([]any)
	if !ok {
		return nil, fmt.Errorf("%s: %s expects a list of booleans", context.Location, word)
	}
	result := all
	for _, entry := range list {
		boolean, ok := entry.(bool)
		if !ok {
			return nil, fmt.Errorf("%s: %s expects a list of booleans", context.Location, word)
		}
		if boolean != all {
			result = !all
		}
	}
	return result, nil
}
