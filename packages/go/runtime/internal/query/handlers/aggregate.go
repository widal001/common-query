package handlers

import (
	"fmt"
	"math/big"

	"github.com/widal001/common-query/packages/go/runtime/internal/query/value"
)

func evaluateCount(argument any, context Context) (any, error) {
	values, missing, err := evaluateListArgument(argument, context, "$count")
	if err != nil {
		return nil, err
	}
	if missing {
		return value.Missing, nil
	}
	return float64(len(values)), nil
}

func evaluateSum(argument any, context Context) (any, error) {
	values, missing, err := evaluateListArgument(argument, context, "$sum")
	if err != nil {
		return nil, err
	}
	if missing {
		return value.Missing, nil
	}
	total := new(big.Rat)
	for _, item := range values {
		if item == nil || item == value.Missing {
			continue
		}
		number, err := value.Decimal(item, context.Location)
		if err != nil {
			return nil, err
		}
		total.Add(total, number)
	}
	return value.AsNumber(total, context.Location)
}

func evaluateMultiply(argument any, context Context) (any, error) {
	values, missing, err := evaluateListArgument(argument, context, "$multiply")
	if err != nil {
		return nil, err
	}
	if missing {
		return value.Missing, nil
	}
	hasNull := false
	for _, item := range values {
		if item == value.Missing {
			return value.Missing, nil
		}
		hasNull = hasNull || item == nil
	}
	if hasNull {
		return nil, nil
	}
	result := big.NewRat(1, 1)
	for _, item := range values {
		number, err := value.Decimal(item, context.Location)
		if err != nil {
			return nil, err
		}
		result.Mul(result, number)
	}
	return value.AsNumber(result, context.Location)
}

func evaluateListArgument(argument any, context Context, word string) ([]any, bool, error) {
	result, err := context.Evaluate(argument, context.Scope, context.Location+"."+word)
	if err != nil {
		return nil, false, err
	}
	if result == value.Missing {
		return nil, true, nil
	}
	values, ok := result.([]any)
	if !ok {
		return nil, false, fmt.Errorf("%s: %s expects a list", context.Location, word)
	}
	return values, false, nil
}
