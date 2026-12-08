// Package commonquery provides the Go runtime for CommonQuery.
package commonquery

// DataDecoder decodes a source into a JSON-compatible value.
type DataDecoder interface {
	Decode(source []byte) (any, error)
}

// DataEncoder encodes a JSON-compatible value.
type DataEncoder interface {
	Encode(value any) ([]byte, error)
}

// ParseData decodes a JSON value.
func ParseData(source []byte) (any, error) {
	return ParseDataWith(source, jsonCodec{})
}

// ParseDataWith decodes a value using the supplied decoder.
func ParseDataWith(source []byte, codec DataDecoder) (any, error) {
	return codec.Decode(source)
}

// SerializeData encodes a value as JSON.
func SerializeData(value any) ([]byte, error) {
	return SerializeDataWith(value, jsonCodec{})
}

// SerializeDataWith encodes a value using the supplied encoder.
func SerializeDataWith(value any, codec DataEncoder) ([]byte, error) {
	return codec.Encode(value)
}
