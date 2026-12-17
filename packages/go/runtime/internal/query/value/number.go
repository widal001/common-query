package value

import (
	"encoding/json"
	"fmt"
	"math"
	"math/big"
	"regexp"
	"strconv"
)

var decimalPattern = regexp.MustCompile(`^[+-]?\d+(?:\.\d+)?(?:[eE]([+-]?\d+))?$`)

// Number recognizes the native representations accepted as JSON numbers.
func Number(input any) (float64, bool) {
	var result float64
	switch v := input.(type) {
	case float64:
		result = v
	case float32:
		result = float64(v)
	case int:
		result = float64(v)
	case int64:
		result = float64(v)
	case int32:
		result = float64(v)
	case uint:
		result = float64(v)
	case uint64:
		result = float64(v)
	case json.Number:
		var err error
		result, err = v.Float64()
		if err != nil {
			return 0, false
		}
	default:
		return 0, false
	}
	return result, !math.IsNaN(result) && !math.IsInf(result, 0)
}

// Decimal interprets a JSON number or an explicit decimal string for arithmetic.
func Decimal(input any, location string) (*big.Rat, error) {
	number, ok := Number(input)
	text, explicit := input.(string)
	if ok && !explicit {
		text = strconv.FormatFloat(number, 'g', -1, 64)
		switch v := input.(type) {
		case int, int32, int64, uint, uint64, json.Number:
			text = fmt.Sprint(v)
		}
	}
	match := decimalPattern.FindStringSubmatch(text)
	if match != nil {
		exponent, err := strconv.Atoi(match[1])
		if match[1] == "" || err == nil && exponent >= -308 && exponent <= 308 {
			if result, ok := new(big.Rat).SetString(text); ok {
				return result, nil
			}
		}
	}
	return nil, fmt.Errorf("%s: expected a decimal number", location)
}

func AsNumber(input *big.Rat, location string) (float64, error) {
	result, _ := input.Float64()
	if math.IsInf(result, 0) {
		return 0, fmt.Errorf("%s: numeric result exceeds the JSON number range", location)
	}
	return result, nil
}
