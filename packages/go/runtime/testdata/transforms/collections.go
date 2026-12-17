package transforms

import (
	"fmt"
	"slices"
)

var collections = map[string]func(any, map[string]any) (any, error){
	"unique-stable": func(input any, _ map[string]any) (any, error) {
		out := []any{}
		for _, value := range input.([]any) {
			if !slices.Contains(out, value) {
				out = append(out, value)
			}
		}
		return out, nil
	},
	"flatten-one": func(input any, _ map[string]any) (any, error) {
		out := []any{}
		for _, row := range input.([]any) {
			out = append(out, row.([]any)...)
		}
		return out, nil
	},
	"last": func(input any, _ map[string]any) (any, error) {
		list := input.([]any)
		return list[len(list)-1], nil
	},
	"zip":           zipArrays,
	"zip-to-object": zipToObject,
	"group-sum":     groupSum,
	"index-by":      indexBy,
}

func zipArrays(input any, options map[string]any) (any, error) {
	if options["unequalLength"] != "null-pad" {
		return nil, fmt.Errorf("expected null-pad")
	}
	columns := input.([]any)
	length := 0
	for _, column := range columns {
		length = max(length, len(column.([]any)))
	}
	rows := make([]any, length)
	for i := range rows {
		row := make([]any, len(columns))
		for j, column := range columns {
			items := column.([]any)
			if i < len(items) {
				row[j] = items[i]
			}
		}
		rows[i] = row
	}
	return rows, nil
}

func zipToObject(input any, options map[string]any) (any, error) {
	source := input.(map[string]any)
	keys, values := source["headers"].([]any), source["values"].([]any)
	if len(keys) != len(values) && !(options["unequalLength"] == "null-pad" && len(values) < len(keys)) {
		return nil, fmt.Errorf("unequal header and value lengths")
	}
	output := make(map[string]any, len(keys))
	for i, item := range keys {
		key := item.(string)
		if _, exists := output[key]; exists {
			return nil, fmt.Errorf("duplicate key %q", key)
		}
		output[key] = nil
		if i < len(values) {
			output[key] = values[i]
		}
	}
	return output, nil
}

func groupSum(input any, options map[string]any) (any, error) {
	output := map[string]any{}
	for _, item := range input.([]any) {
		record := item.(map[string]any)
		key := record[options["key"].(string)].(string)
		total, _ := output[key].(float64)
		output[key] = total + record[options["amount"].(string)].(float64)
	}
	return output, nil
}

func indexBy(input any, options map[string]any) (any, error) {
	if options["onDuplicate"] != "error" {
		return nil, fmt.Errorf("expected duplicate-key error policy")
	}
	output := map[string]any{}
	for _, item := range input.([]any) {
		record := item.(map[string]any)
		key := record[options["key"].(string)].(string)
		if _, exists := output[key]; exists {
			return nil, fmt.Errorf("duplicate key %q", key)
		}
		output[key] = record[options["value"].(string)]
	}
	return output, nil
}
