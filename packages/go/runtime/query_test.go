package commonquery

import (
	"encoding/json"
	"errors"
	"os"
	"path/filepath"
	"reflect"
	"strings"
	"testing"

	fixtures "github.com/widal001/common-query/packages/go/runtime/testdata/transforms"
)

func TestRunSharedQueries(t *testing.T) {
	root := "../../../fixtures/evaluation/valid"
	queries, err := filepath.Glob(filepath.Join(root, "*", "*", "*", "query.json"))
	if err != nil || len(queries) == 0 {
		t.Fatalf("expected shared query fixtures: %v", err)
	}
	for _, path := range queries {
		directory := filepath.Dir(path)
		name, err := filepath.Rel(root, directory)
		if err != nil {
			t.Fatal(err)
		}
		t.Run(name, func(t *testing.T) {
			saved := readFixture(t, directory, "query").(map[string]any)
			input := readFixture(t, directory, "input")
			want := readFixture(t, directory, "output")
			transforms := make(map[string]Transform)
			if requirements, ok := saved["requires"].(map[string]any); ok {
				required, _ := requirements["transforms"].(map[string]any)
				for name := range required {
					transform := fixtures.Lookup(name)
					if transform == nil {
						t.Fatalf("missing fixture transform %q", name)
					}
					transforms[name] = transform
				}
			}
			got, present, err := EvaluateQuery(saved, input, EvaluateOptions{Transforms: transforms})
			if err != nil || !present {
				t.Fatalf("EvaluateQuery() = %#v, %t, %v", got, present, err)
			}
			if !reflect.DeepEqual(got, want) {
				t.Fatalf("EvaluateQuery() = %#v, want %#v", got, want)
			}
		})
	}
}

func TestEvaluateQueryAcceptsRootArray(t *testing.T) {
	got, present, err := EvaluateQuery(map[string]any{"commonQueryVersion": "0.1.0", "query": map[string]any{"$field": "$$ROOT[0]"}}, []any{"A123"})
	if err != nil || !present || got != "A123" {
		t.Fatalf("EvaluateQuery() = %#v, %t, %v", got, present, err)
	}
}

func TestEvaluateQueryDistinguishesMissingAndNull(t *testing.T) {
	query := map[string]any{"commonQueryVersion": "0.1.0", "query": map[string]any{"$field": "sku"}}
	got, present, err := EvaluateQuery(query, map[string]any{})
	if got != nil || present || err != nil {
		t.Fatalf("missing: EvaluateQuery() = %#v, %t, %v", got, present, err)
	}
	got, present, err = EvaluateQuery(query, map[string]any{"sku": nil})
	if got != nil || !present || err != nil {
		t.Fatalf("null: EvaluateQuery() = %#v, %t, %v", got, present, err)
	}
}

func readFixture(t *testing.T, directory, role string) any {
	t.Helper()
	source, err := os.ReadFile(filepath.Join(directory, role+".json"))
	if err != nil {
		t.Fatal(err)
	}
	var value any
	if err := json.Unmarshal(source, &value); err != nil {
		t.Fatal(err)
	}
	return value
}

func TestInvalidEvaluations(t *testing.T) {
	paths, err := filepath.Glob("../../../fixtures/evaluation/invalid/*.json")
	if err != nil || len(paths) == 0 {
		t.Fatalf("expected invalid evaluation fixtures: %v", err)
	}
	for _, path := range paths {
		t.Run(filepath.Base(path), func(t *testing.T) {
			data, err := os.ReadFile(path)
			if err != nil {
				t.Fatal(err)
			}
			var fixture struct {
				Query    any
				Input    any
				Error    string
				Register []string
			}
			if err := json.Unmarshal(data, &fixture); err != nil {
				t.Fatal(err)
			}
			transforms := make(map[string]Transform, len(fixture.Register))
			for _, name := range fixture.Register {
				transforms[name] = func(any, map[string]any) (any, error) {
					return nil, errors.New("invalid transform should not run")
				}
			}
			_, present, err := EvaluateQuery(fixture.Query, fixture.Input, EvaluateOptions{Transforms: transforms})
			if present || err == nil || !strings.Contains(strings.ToLower(err.Error()), fixture.Error) {
				t.Fatalf("EvaluateQuery() present = %t, error = %v; want %q", present, err, fixture.Error)
			}
		})
	}
}
