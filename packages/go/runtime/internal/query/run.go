package query

import (
	"github.com/widal001/common-query/packages/go/runtime/internal/query/handlers"
	"github.com/widal001/common-query/packages/go/runtime/internal/query/value"
)

type Transform = handlers.Transform

// Evaluate returns one decoded value or reports an absent result.
func Evaluate(document, input any, transforms map[string]Transform) (any, bool, error) {
	expression, registered, err := prepareQuery(document, transforms)
	if err != nil {
		return nil, false, err
	}
	engine := evaluator{root: input, transforms: registered}
	result, err := engine.evaluate(expression, input, "$")
	if err != nil || result == value.Missing {
		return nil, false, err
	}
	return value.NormalizeJSON(result), true, nil
}
