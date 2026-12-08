package commonquery

import (
	"os"
	"reflect"
	"testing"
)

func TestParseData(t *testing.T) {
	source, err := os.ReadFile("../../fixtures/codecs/basic.json")
	if err != nil {
		t.Fatal(err)
	}

	document, err := ParseData(source)
	if err != nil {
		t.Fatal(err)
	}

	want := map[string]any{"title": "Inventory", "fields": []any{"sku", "quantity"}}
	if !reflect.DeepEqual(document, want) {
		t.Fatalf("ParseData() = %#v, want %#v", document, want)
	}
}

func TestParseDataRejectsInvalidInput(t *testing.T) {
	for _, source := range []string{"{", "{} {}"} {
		if _, err := ParseData([]byte(source)); err == nil {
			t.Errorf("ParseData(%q) succeeded", source)
		}
	}
}

func TestDataWithCodec(t *testing.T) {
	codec := codeCodec{}
	document, err := ParseDataWith([]byte("A123"), codec)
	if err != nil {
		t.Fatal(err)
	}
	encoded, err := SerializeDataWith(document, codec)
	if err != nil || string(encoded) != "A123" {
		t.Fatalf("SerializeDataWith() = %q, %v", encoded, err)
	}
	encoded, err = SerializeData(document)
	if err != nil || string(encoded) != `["A123"]` {
		t.Fatalf("SerializeData() = %q, %v", encoded, err)
	}
}

type codeCodec struct{}

func (codeCodec) Decode(source []byte) (any, error) {
	return []any{string(source)}, nil
}

func (codeCodec) Encode(value any) ([]byte, error) {
	return []byte(value.([]any)[0].(string)), nil
}

func TestDataRoundTripsRootArraysAndScalars(t *testing.T) {
	for _, want := range []any{[]any{"A123"}, "A123", float64(1), false, nil} {
		encoded, err := SerializeData(want)
		if err != nil {
			t.Fatal(err)
		}
		got, err := ParseData(encoded)
		if err != nil || !reflect.DeepEqual(got, want) {
			t.Errorf("ParseData(%q) = %#v, %v, want %#v", encoded, got, err, want)
		}
	}
}
