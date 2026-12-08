package commonquery

import "encoding/json"

type jsonCodec struct{}

func (jsonCodec) Decode(source []byte) (any, error) {
	var value any
	if err := json.Unmarshal(source, &value); err != nil {
		return nil, err
	}
	return value, nil
}

func (jsonCodec) Encode(value any) ([]byte, error) {
	return json.Marshal(value)
}
