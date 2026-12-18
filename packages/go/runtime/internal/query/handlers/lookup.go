package handlers

import (
	"fmt"

	"github.com/widal001/common-query/packages/go/runtime/internal/query/value"
)

// evaluateLookup reads one exact dictionary key, evaluating the fallback only if absent.
func evaluateLookup(argument any, context Context) (any, error) {
	parts, _ := argument.(map[string]any)
	keyExpr, hasKey := parts["value"]
	tableExpr, hasTable := parts["in"]
	location := context.Location + ".$lookup"
	if !hasKey || !hasTable {
		return nil, fmt.Errorf("%s requires value and in", location)
	}
	key, err := context.Evaluate(keyExpr, context.Scope, location+".value")
	if err != nil {
		return nil, err
	}
	table, err := context.Evaluate(tableExpr, context.Scope, location+".in")
	if err != nil {
		return nil, err
	}
	name, keyOK := key.(string)
	if !keyOK && key != value.Missing {
		return nil, fmt.Errorf("%s expects a string key", location)
	}
	dictionary, tableOK := table.(map[string]any)
	if !tableOK && table != value.Missing {
		return nil, fmt.Errorf("%s expects a dictionary", location)
	}
	if keyOK && tableOK {
		if result, present := dictionary[name]; present && result != value.Missing {
			return result, nil
		}
	}
	if fallback, present := parts["else"]; present {
		return context.Evaluate(fallback, context.Scope, location+".else")
	}
	return value.Missing, nil
}
