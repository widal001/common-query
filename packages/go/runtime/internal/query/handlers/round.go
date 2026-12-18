package handlers

import (
	"fmt"
	"math"
	"math/big"

	"github.com/widal001/common-query/packages/go/runtime/internal/query/value"
)

func evaluateRound(argument any, context Context) (any, error) {
	parts, _ := argument.(map[string]any)
	expression, ok := parts["value"]
	if !ok {
		return nil, fmt.Errorf("%s: $round requires value", context.Location)
	}
	result, err := context.Evaluate(expression, context.Scope, context.Location+".$round.value")
	if err != nil {
		return nil, err
	}
	if result == nil || result == value.Missing {
		return result, nil
	}
	places := 0.0
	if expression, ok := parts["places"]; ok {
		digits, err := context.Evaluate(expression, context.Scope, context.Location+".$round.places")
		if err != nil {
			return nil, err
		}
		if digits == value.Missing {
			digits = float64(0)
		}
		places, ok = value.Number(digits)
		if !ok || math.Trunc(places) != places || math.Abs(places) > 308 {
			return nil, fmt.Errorf("%s: invalid decimal places", context.Location)
		}
	}
	number, err := value.Decimal(result, context.Location)
	if err != nil {
		return nil, err
	}
	unit := new(big.Rat).SetInt(new(big.Int).Exp(big.NewInt(10), big.NewInt(int64(math.Abs(places))), nil))
	if places < 0 {
		unit.Inv(unit)
	}
	absolute := new(big.Rat).Abs(number)
	absolute.Mul(absolute, unit).Add(absolute, big.NewRat(1, 2))
	normalized := new(big.Int).Quo(absolute.Num(), absolute.Denom())
	if number.Sign() < 0 {
		normalized.Neg(normalized)
	}
	return value.AsNumber(new(big.Rat).Quo(new(big.Rat).SetInt(normalized), unit), context.Location)
}
