// Package commonquery provides the Go runtime for CommonQuery.
package commonquery

// DataParser parses a source into a JSON-compatible value.
type DataParser interface {
	Parse(source []byte) (any, error)
}

// DataSerializer serializes a JSON-compatible value.
type DataSerializer interface {
	Serialize(value any) ([]byte, error)
}

// Format combines both operations for bidirectional formats.
type Format interface {
	DataParser
	DataSerializer
}

// ParseData parses a JSON value.
func ParseData(source []byte) (any, error) {
	return ParseDataWith(source, JSONFormat{})
}

// ParseDataWith parses a value using the supplied parser.
func ParseDataWith(source []byte, format DataParser) (any, error) {
	return format.Parse(source)
}

// SerializeData serializes a value as JSON.
func SerializeData(value any) ([]byte, error) {
	return SerializeDataWith(value, JSONFormat{})
}

// SerializeDataWith serializes a value using the supplied serializer.
func SerializeDataWith(value any, format DataSerializer) ([]byte, error) {
	return format.Serialize(value)
}
