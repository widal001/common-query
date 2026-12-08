package commonquery

import (
	"errors"

	"github.com/widal001/common-query/packages/runtime-go/internal/query"
)

// Transform applies an application-supplied operation to a decoded input value.
type Transform = query.Transform

// EvaluateOptions configures a single evaluation.
type EvaluateOptions struct {
	Transforms map[string]Transform
}

// EvaluateQuery evaluates a decoded query against any decoded JSON input.
// The second result distinguishes absence from a present JSON null.
func EvaluateQuery(document, input any, options ...EvaluateOptions) (result any, present bool, err error) {
	var transforms map[string]Transform
	switch len(options) {
	case 0:
	case 1:
		transforms = options[0].Transforms
	default:
		return nil, false, errors.New("EvaluateQuery accepts at most one options value")
	}
	return query.Evaluate(document, input, transforms)
}
