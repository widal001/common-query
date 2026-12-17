package commonquery

import "encoding/json"

// JSONFormat serializes and parses JSON using the standard library.
type JSONFormat struct{}

func (JSONFormat) Parse(source []byte) (any, error) {
	var value any
	if err := json.Unmarshal(source, &value); err != nil {
		return nil, err
	}
	return value, nil
}

func (JSONFormat) Serialize(value any) ([]byte, error) {
	return json.Marshal(value)
}
