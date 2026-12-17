package handlers

import (
	"encoding/json"
	"fmt"
	"regexp"
	"strconv"
	"strings"

	"github.com/widal001/common-query/packages/go/runtime/internal/query/value"
)

var scopePrefix = regexp.MustCompile("^[\\$]{2}(INPUT|CURRENT|INDEX)(?:$|[.\\[])")
var pathStep = regexp.MustCompile("^(?:([^.[\\]]+)|\\[(\"(?:[^\"\\\\]|\\\\.)*\")\\]|\\[(-?[0-9]+)\\])")

func evaluateGet(argument any, context Context) (any, error) {
	path, ok := argument.(string)
	invalid := func() (any, error) { return nil, fmt.Errorf("%s: invalid path %q", context.Location, argument) }
	if !ok || path == "" {
		return invalid()
	}
	current := context.Scope
	prefix := scopePrefix.FindStringSubmatch(path)
	if prefix != nil {
		path = path[2+len(prefix[1]):]
		switch prefix[1] {
		case "INPUT":
			current = context.Root
		case "INDEX":
			current = value.Missing
			if context.Index != nil {
				current = float64(*context.Index)
			}
		}
	} else if strings.HasPrefix(path, "$$") || path[0] == '.' {
		return invalid()
	}
	first := prefix == nil
	for len(path) > 0 {
		dotted := path[0] == '.'
		if !first && !dotted && path[0] != '[' {
			return invalid()
		}
		if dotted {
			path = path[1:]
		}
		step := pathStep.FindStringSubmatch(path)
		if step == nil || dotted && step[1] == "" {
			return invalid()
		}
		first = false
		path = path[len(step[0]):]
		key := step[1]
		if step[2] != "" && json.Unmarshal([]byte(step[2]), &key) != nil {
			return invalid()
		}
		current = readStep(current, key, step[3])
	}
	return current, nil
}

func readStep(current any, key, index string) any {
	if index != "" {
		list, _ := current.([]any)
		i, err := strconv.Atoi(index)
		if i < 0 {
			i += len(list)
		}
		if err == nil && i >= 0 && i < len(list) {
			return list[i]
		}
		return value.Missing
	}
	object, _ := current.(map[string]any)
	if item, ok := object[key]; ok {
		return item
	}
	return value.Missing
}
