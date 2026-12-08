// Package value defines missing and blank values during query evaluation.
package value

type missing struct{}

// Missing marks the absence of a value independently of JSON null.
var Missing = missing{}

// IsBlank reports whether an operator should treat the value as blank.
func IsBlank(value any) bool {
	switch item := value.(type) {
	case nil, missing:
		return true
	case string:
		return item == ""
	case []any:
		return len(item) == 0
	default:
		return false
	}
}

// ArrayItem turns a missing item into null without shifting array positions.
func ArrayItem(value any) any {
	if value == Missing {
		return nil
	}
	return value
}
