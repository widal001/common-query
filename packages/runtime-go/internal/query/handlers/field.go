package handlers

import (
	"encoding/json"
	"fmt"
	"regexp"
	"strconv"
	"strings"

	"github.com/widal001/common-query/packages/runtime-go/internal/query/value"
)

var scopePrefix = regexp.MustCompile(`^\$\$(ROOT|CURRENT)(\.|\[|$)`)
var fieldStep = regexp.MustCompile(`^([^.\[\]$]+)|^\[("(?:[^"\\]|\\.)*")\]|^\[(-?\d+)\]|^\[(-?\d+)?:(-?\d+)?\]`)

// evaluateField reads a path from the item scope or the original input.
func evaluateField(argument any, context Context) (any, error) {
	path, ok := argument.(string)
	if !ok {
		return nil, fmt.Errorf("%s: expected a field path", context.Location)
	}
	invalid := func() (any, error) {
		return nil, fmt.Errorf("%s: unsupported field path %q", context.Location, path)
	}
	if path == "" || strings.HasPrefix(path, ".") {
		return invalid()
	}
	scope, offset := context.Scope, 0
	if prefix := scopePrefix.FindStringSubmatch(path); prefix != nil {
		offset = 2 + len(prefix[1])
		if prefix[1] == "ROOT" {
			scope = context.Root
		}
	}
	for offset < len(path) {
		separator := path[offset]
		dotted := separator == '.'
		if offset != 0 && !dotted && separator != '[' {
			return invalid()
		}
		if dotted {
			offset++
		}
		match := fieldStep.FindStringSubmatch(path[offset:])
		if match == nil || dotted && match[1] == "" {
			return invalid()
		}
		offset += len(match[0])
		key, quoted, index := match[1], match[2], match[3]
		switch {
		case key != "" || quoted != "":
			if quoted != "" && json.Unmarshal([]byte(quoted), &key) != nil {
				return invalid()
			}
			object, _ := scope.(map[string]any)
			next, found := object[key]
			if !found {
				next = value.Missing
			}
			scope = next
		case index != "":
			list, ok := scope.([]any)
			i, err := strconv.Atoi(index)
			if i < 0 {
				i += len(list)
			}
			scope = value.Missing
			if ok && err == nil && i >= 0 && i < len(list) {
				scope = list[i]
			}
		default:
			if offset != len(path) {
				return invalid()
			}
			list, ok := scope.([]any)
			if !ok {
				return value.Missing, nil
			}
			start, end := sliceBound(match[4], 0, len(list)), sliceBound(match[5], len(list), len(list))
			return list[start:max(start, end)], nil
		}
	}
	return scope, nil
}

func sliceBound(text string, fallback, n int) int {
	if text == "" {
		return fallback
	}
	index, err := strconv.Atoi(text)
	if err != nil {
		if strings.HasPrefix(text, "-") {
			return 0
		}
		return n
	}
	if index < 0 {
		index += n
	}
	return min(max(index, 0), n)
}
