package query

import (
	"fmt"
	"strings"

	"github.com/widal001/common-query/packages/runtime-go/internal/query/handlers"
	"github.com/widal001/common-query/packages/runtime-go/internal/query/value"
)

type evaluator struct {
	root       any
	transforms map[string]handlers.Transform
}

// evaluate walks the target shape and omits missing object properties.
func (e evaluator) evaluate(expression, scope any, location string) (any, error) {
	switch item := expression.(type) {
	case []any:
		return e.evaluateList(item, scope, location)
	case map[string]any:
		for word, argument := range item {
			if strings.HasPrefix(word, "$") {
				if len(item) != 1 {
					return nil, fmt.Errorf("%s: a word must be the object's sole key", location)
				}
				handler, ok := handlers.Lookup(word)
				if !ok {
					return nil, fmt.Errorf("%s: invalid or unsupported word %s", location, word)
				}
				return handler(argument, handlers.Context{Scope: scope, Location: location, Evaluate: e.evaluate, Root: e.root, Transforms: e.transforms})
			}
		}
		result := make(map[string]any)
		for key, expr := range item {
			field, err := e.evaluate(expr, scope, location+"."+key)
			if err != nil {
				return nil, err
			}
			if field != value.Missing {
				result[key] = field
			}
		}
		return result, nil
	default:
		return item, nil
	}
}

func (e evaluator) evaluateList(items []any, scope any, location string) ([]any, error) {
	result := make([]any, len(items))
	for index, item := range items {
		itemResult, err := e.evaluate(item, scope, fmt.Sprintf("%s[%d]", location, index))
		if err != nil {
			return nil, err
		}
		result[index] = value.ArrayItem(itemResult)
	}
	return result, nil
}
