package transforms

import (
	"fmt"
	"maps"
	"slices"
)

var objects = map[string]func(any, map[string]any) (any, error){
	"object-entries": func(input any, params map[string]any) (any, error) {
		source := input.(map[string]any)
		output := []any{}
		for _, key := range slices.Sorted(maps.Keys(source)) {
			output = append(output, map[string]any{
				params["keyField"].(string): key, params["valueField"].(string): source[key],
			})
		}
		return output, nil
	},
	"merge-objects": func(input any, params map[string]any) (any, error) {
		if params["precedence"] != "last" {
			return nil, fmt.Errorf("expected last precedence")
		}
		out := make(map[string]any)
		for _, part := range input.([]any) {
			maps.Copy(out, part.(map[string]any))
		}
		return out, nil
	},
	"remove-key-recursive": func(value any, params map[string]any) (any, error) {
		return removeRecursive(value, params["key"].(string)), nil
	},
	"remove-path": func(value any, params map[string]any) (any, error) {
		return editPath(value, params, true), nil
	},
	"set-path": func(value any, params map[string]any) (any, error) {
		return editPath(value, params, false), nil
	},
	"rename-key":       renameKey,
	"enrich-by-lookup": enrich,
}

func renameKey(value any, params map[string]any) (any, error) {
	source := value.(map[string]any)
	to, from := params["to"].(string), params["from"].(string)
	if _, exists := source[to]; exists || params["onCollision"] != "error" {
		return nil, fmt.Errorf("invalid rename to %q", to)
	}
	out := maps.Clone(source)
	out[to] = out[from]
	delete(out, from)
	return out, nil
}

func enrich(value any, params map[string]any) (any, error) {
	source := value.(map[string]any)
	lookup := source["products"].(map[string]any)
	result := []any{}
	for _, item := range source["lines"].([]any) {
		row := maps.Clone(item.(map[string]any))
		if product, found := lookup[row[params["key"].(string)].(string)]; found {
			row[params["into"].(string)] = product
		}
		result = append(result, row)
	}
	return result, nil
}

func removeRecursive(value any, name string) any {
	switch source := value.(type) {
	case []any:
		output := make([]any, len(source))
		for i, item := range source {
			output[i] = removeRecursive(item, name)
		}
		return output
	case map[string]any:
		output := make(map[string]any)
		for key, item := range source {
			if key != name {
				output[key] = removeRecursive(item, name)
			}
		}
		return output
	default:
		return value
	}
}

func editPath(value any, params map[string]any, remove bool) any {
	root := maps.Clone(value.(map[string]any))
	target := root
	path := params["path"].([]any)
	for _, step := range path[:len(path)-1] {
		key := step.(string)
		child := maps.Clone(target[key].(map[string]any))
		target[key] = child
		target = child
	}
	key := path[len(path)-1].(string)
	if remove {
		delete(target, key)
	} else {
		target[key] = params["replacement"]
	}
	return root
}
