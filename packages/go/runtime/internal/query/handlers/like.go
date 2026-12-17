package handlers

import (
	"fmt"
	"regexp"
	"strings"
)

func like(text, pattern string) (bool, error) {
	var expression strings.Builder
	expression.WriteString("(?s)^")
	escaped := false
	for _, char := range pattern {
		switch {
		case escaped:
			expression.WriteString(regexp.QuoteMeta(string(char)))
			escaped = false
		case char == '\\':
			escaped = true
		case char == '%':
			expression.WriteString(".*")
		case char == '_':
			expression.WriteString(".")
		default:
			expression.WriteString(regexp.QuoteMeta(string(char)))
		}
	}
	if escaped {
		return false, fmt.Errorf("trailing escape in like pattern")
	}
	expression.WriteString("$")
	return regexp.MatchString(expression.String(), text)
}
