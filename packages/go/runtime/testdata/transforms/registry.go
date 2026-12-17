// Package transforms provides the host operations used by the shared fixtures.
package transforms

// Lookup finds an application transform by its fixture name.
func Lookup(name string) func(any, map[string]any) (any, error) {
	for _, group := range []map[string]func(any, map[string]any) (any, error){collections, objects, textTransforms} {
		if transform := group[name]; transform != nil {
			return transform
		}
	}
	return nil
}
