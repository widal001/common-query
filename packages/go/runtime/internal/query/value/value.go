// Package value defines missing values during query evaluation.
package value

type missing struct{}

// Missing marks the absence of a value independently of JSON null.
var Missing = missing{}

// ArrayItem turns a missing item into null without shifting array positions.
func ArrayItem(value any) any {
	if value == Missing {
		return nil
	}
	return value
}
