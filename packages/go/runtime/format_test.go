package commonquery

import (
	"os"
	"reflect"
	"testing"
)

func TestParseData(t *testing.T) {
	source, err := os.ReadFile("../../../fixtures/codecs/basic.json")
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

func TestDataWithFormat(t *testing.T) {
	format := codeFormat{}
	document, err := ParseDataWith([]byte("A123"), format)
	if err != nil {
		t.Fatal(err)
	}
	serialized, err := SerializeDataWith(document, format)
	if err != nil || string(serialized) != "A123" {
		t.Fatalf("SerializeDataWith() = %q, %v", serialized, err)
	}
	serialized, err = SerializeData(document)
	if err != nil || string(serialized) != `["A123"]` {
		t.Fatalf("SerializeData() = %q, %v", serialized, err)
	}
}

type codeFormat struct{}

func (codeFormat) Parse(source []byte) (any, error) {
	return []any{string(source)}, nil
}

func (codeFormat) Serialize(value any) ([]byte, error) {
	return []byte(value.([]any)[0].(string)), nil
}

func TestDataRoundTripsRootArraysAndScalars(t *testing.T) {
	for _, want := range []any{[]any{"A123"}, "A123", float64(1), false, nil} {
		serialized, err := SerializeData(want)
		if err != nil {
			t.Fatal(err)
		}
		got, err := ParseData(serialized)
		if err != nil || !reflect.DeepEqual(got, want) {
			t.Errorf("ParseData(%q) = %#v, %v, want %#v", serialized, got, err, want)
		}
	}
}

func TestJSONFormatRoundTrip(t *testing.T) {
	var format Format = JSONFormat{}
	source, err := SerializeDataWith("item", format)
	if err != nil {
		t.Fatal(err)
	}
	value, err := ParseDataWith(source, format)
	if err != nil || value != "item" {
		t.Fatalf("round trip = %v, %v", value, err)
	}
}
