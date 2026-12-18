package handlers

// Context provides the scope and operations available to each handler.
type Context struct {
	Root         any
	Index        *int
	EvaluateItem func(expression, scope any, location string, index int) (any, error)
	Transforms   map[string]Transform
	Scope        any
	Location     string
	Evaluate     func(expression, scope any, location string) (any, error)
}

// Transform applies an application-supplied operation to a decoded value.
type Transform func(input any, params map[string]any) (any, error)

// Handler evaluates the argument of one query keyword.
type Handler func(argument any, context Context) (any, error)

var keywordHandlers = map[string]Handler{
	"$literal":   evaluateLiteral,
	"$each":      evaluateEach,
	"$exists":    evaluateExists,
	"$get":       evaluateGet,
	"$if":        evaluateIf,
	"$and":       evaluateAnd,
	"$is":        evaluateIs,
	"$lookup":    evaluateLookup,
	"$count":     evaluateCount,
	"$filter":    evaluateFilter,
	"$multiply":  evaluateMultiply,
	"$not":       evaluateNot,
	"$or":        evaluateOr,
	"$divide":    evaluateDivide,
	"$subtract":  evaluateSubtract,
	"$round":     evaluateRound,
	"$sort":      evaluateSort,
	"$sum":       evaluateSum,
	"$transform": evaluateTransform,
}

// Lookup finds the handler registered for a query keyword.
func Lookup(word string) (Handler, bool) {
	handler, ok := keywordHandlers[word]
	return handler, ok
}
