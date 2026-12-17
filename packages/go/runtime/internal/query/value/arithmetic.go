package value

import "fmt"

// Divide converts an exact quotient to the runtime number only at the result boundary.
func Divide(a, b any, path string) (float64, error) {
	numerator, err := Decimal(a, path)
	if err != nil {
		return 0, err
	}
	denominator, err := Decimal(b, path)
	if err != nil {
		return 0, err
	}
	if denominator.Sign() == 0 {
		return 0, fmt.Errorf("%s: division by zero", path)
	}
	return AsNumber(numerator.Quo(numerator, denominator), path)
}

func Subtract(start any, amounts []any, path string) (float64, error) {
	result, err := Decimal(start, path)
	if err != nil {
		return 0, err
	}
	for _, item := range amounts {
		amount, err := Decimal(item, path)
		if err != nil {
			return 0, err
		}
		result.Sub(result, amount)
	}
	return AsNumber(result, path)
}
