// Package value defines missing values during query evaluation.
package value

type missing struct{}

// Missing marks the absence of a value independently of JSON null.
var Missing = missing{}

// NormalizeJSON resolves missing entries when a value crosses a JSON boundary.
func NormalizeJSON(input any) any {
	switch item := input.(type) {
	case missing:
		return nil
	case []any:
		result := make([]any, len(item))
		for i, entry := range item {
			result[i] = NormalizeJSON(entry)
		}
		return result
	case map[string]any:
		result := make(map[string]any, len(item))
		for key, entry := range item {
			if entry != Missing {
				result[key] = NormalizeJSON(entry)
			}
		}
		return result
	default:
		return input
	}
}
