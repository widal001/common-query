package query

import (
	"encoding/json"
	"errors"
	"fmt"
	"maps"

	"github.com/google/jsonschema-go/jsonschema"
)

func prepareQuery(document any, transforms map[string]Transform) (any, map[string]Transform, error) {
	query, _ := document.(map[string]any)
	expression, ok := query["query"]
	if !ok {
		return nil, nil, errors.New("expected a query object with commonQueryVersion and query")
	}
	commonQueryVersion, _ := query["commonQueryVersion"].(string)
	if commonQueryVersion != "0.1.0" {
		return nil, nil, errors.New("unsupported CommonQuery version: expected 0.1.0")
	}
	if metadata, exists := query["metadata"]; exists {
		if _, ok := metadata.(map[string]any); !ok {
			return nil, nil, errors.New("query metadata must be an object")
		}
	}
	requirements, err := readOptionalObject(query, "requires")
	if err != nil {
		return nil, nil, err
	}
	if declared, exists := requirements["features"]; exists {
		features, ok := declared.([]any)
		if !ok {
			return nil, nil, errors.New("required features must be an array")
		}
		for _, feature := range features {
			switch feature {
			case "filter", "sort", "computed-boolean-lists", "typed-comparisons":
			default:
				return nil, nil, fmt.Errorf("unsupported required feature: %v", feature)
			}
		}
	}
	contracts, err := readOptionalObject(requirements, "transforms")
	if err != nil || len(contracts) == 0 {
		return expression, transforms, err
	}

	registered := make(map[string]Transform, len(transforms))
	maps.Copy(registered, transforms)
	for name, declaration := range contracts {
		transform := transforms[name]
		if transform == nil {
			return nil, nil, fmt.Errorf("missing required transform: %s", name)
		}
		registered[name], err = withContract(name, transform, declaration)
		if err != nil {
			return nil, nil, err
		}
	}
	return expression, registered, nil
}

func readOptionalObject(parent map[string]any, key string) (map[string]any, error) {
	value, exists := parent[key]
	if !exists {
		return nil, nil
	}
	object, ok := value.(map[string]any)
	if !ok {
		return nil, fmt.Errorf("%s must be an object", key)
	}
	return object, nil
}

func withContract(name string, transform Transform, declaration any) (Transform, error) {
	contract, _ := declaration.(map[string]any)
	input, exists := contract["value"]
	if !exists {
		return nil, fmt.Errorf("invalid contract for transform %s", name)
	}
	inputSchema, err := compileSchema(input)
	if err != nil {
		return nil, fmt.Errorf("invalid schema for transform %s value: %w", name, err)
	}
	params, err := readOptionalObject(contract, "params")
	if err != nil {
		return nil, fmt.Errorf("invalid contract for transform %s: %w", name, err)
	}
	validators := make(map[string]*jsonschema.Resolved, len(params))
	for key, schema := range params {
		validators[key], err = compileSchema(schema)
		if err != nil {
			return nil, fmt.Errorf("invalid schema for transform %s parameter %s: %w", name, key, err)
		}
	}

	return func(value any, args map[string]any) (any, error) {
		if err := inputSchema.Validate(value); err != nil {
			return nil, fmt.Errorf("transform %s value does not match its schema: %w", name, err)
		}
		if len(args) != len(validators) {
			return nil, fmt.Errorf("transform %s parameters do not match their declaration", name)
		}
		for key, validator := range validators {
			arg, ok := args[key]
			if !ok {
				return nil, fmt.Errorf("transform %s parameters do not match their declaration", name)
			}
			if err := validator.Validate(arg); err != nil {
				return nil, fmt.Errorf("transform %s parameter %s does not match its schema: %w", name, key, err)
			}
		}
		return transform(value, args)
	}, nil
}

func compileSchema(declaration any) (*jsonschema.Resolved, error) {
	switch declaration.(type) {
	case bool, map[string]any:
	default:
		return nil, errors.New("expected a JSON Schema object or boolean")
	}
	data, err := json.Marshal(declaration)
	if err != nil {
		return nil, err
	}
	var schema jsonschema.Schema
	if err := json.Unmarshal(data, &schema); err != nil {
		return nil, err
	}
	return schema.Resolve(nil)
}
