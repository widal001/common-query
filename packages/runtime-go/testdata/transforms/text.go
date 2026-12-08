package transforms

import (
	"encoding/json"
	"fmt"
	"regexp"
	"strconv"
	"strings"
	"time"
)

var textTransforms = map[string]func(any, map[string]any) (any, error){
	"split-literal": func(value any, params map[string]any) (any, error) {
		parts := strings.Split(value.(string), params["separator"].(string))
		out := make([]any, len(parts))
		for i, part := range parts {
			out[i] = part
		}
		return out, nil
	},
	"uppercase": func(value any, _ map[string]any) (any, error) { return strings.ToUpper(value.(string)), nil },
	"lowercase": func(value any, _ map[string]any) (any, error) { return strings.ToLower(value.(string)), nil },
	"trim":      func(value any, _ map[string]any) (any, error) { return strings.TrimSpace(value.(string)), nil },
	"contains-text": func(value any, params map[string]any) (any, error) {
		return strings.Contains(value.(string), params["text"].(string)), nil
	},
	"regex-match": func(value any, params map[string]any) (any, error) {
		return regexp.MatchString(params["pattern"].(string), value.(string))
	},
	"glob-match": func(value any, params map[string]any) (any, error) {
		pattern := strings.ReplaceAll(regexp.QuoteMeta(params["pattern"].(string)), `\*`, "[^/]*")
		return regexp.MatchString("^"+pattern+"$", value.(string))
	},
	"regex-replace": replaceRegex,
	"join": func(value any, params map[string]any) (any, error) {
		items := value.([]any)
		parts := make([]string, len(items))
		for i, item := range items {
			parts[i] = item.(string)
		}
		return strings.Join(parts, params["separator"].(string)), nil
	},
	"format-template": func(value any, params map[string]any) (any, error) {
		fields := value.(map[string]any)
		return templateKey.ReplaceAllStringFunc(params["template"].(string), func(token string) string {
			return fields[token[1:len(token)-1]].(string)
		}), nil
	},
	"parse-boolean": func(value any, _ map[string]any) (any, error) {
		switch value {
		case "true":
			return true, nil
		case "false":
			return false, nil
		default:
			return nil, fmt.Errorf("expected true or false")
		}
	},
	"parse-number": func(value any, _ map[string]any) (any, error) { return parseNumber(value) },
	"parse-number-or-diagnostic": func(value any, _ map[string]any) (any, error) {
		quantity, err := parseNumber(value)
		if err != nil {
			return map[string]any{"invalid": value}, nil
		}
		return map[string]any{"quantity": quantity}, nil
	},
	"format-decimal": func(value any, params map[string]any) (any, error) {
		return strconv.FormatFloat(value.(float64), 'f', int(params["places"].(float64)), 64), nil
	},
	"parse-utc-timestamp": func(value any, _ map[string]any) (any, error) {
		stamp, err := time.Parse(time.RFC3339, value.(string))
		return float64(stamp.Unix()), err
	},
	"format-utc-date": func(value any, params map[string]any) (any, error) {
		if params["pattern"] != "yyyy-MM-dd" {
			return nil, fmt.Errorf("unexpected date pattern")
		}
		return time.Unix(int64(value.(float64)), 0).UTC().Format("2006-01-02"), nil
	},
	"format-utc-timestamp": func(value any, params map[string]any) (any, error) {
		if params["pattern"] != "MMM dd, yyyy HH:mm 'UTC'" || params["locale"] != "en" {
			return nil, fmt.Errorf("unexpected timestamp pattern or locale")
		}
		stamp, err := time.Parse(time.RFC3339, value.(string))
		return stamp.UTC().Format("Jan 02, 2006 15:04 UTC"), err
	},
}

var templateKey = regexp.MustCompile(`\{[^{}]+\}`)

func parseNumber(value any) (float64, error) {
	var decoded any
	if err := json.Unmarshal([]byte(value.(string)), &decoded); err != nil {
		return 0, err
	}
	report, ok := decoded.(float64)
	if !ok {
		return 0, fmt.Errorf("expected a JSON number")
	}
	return report, nil
}

func replaceRegex(value any, params map[string]any) (any, error) {
	pattern, err := regexp.Compile(params["pattern"].(string))
	if err != nil {
		return nil, err
	}
	text, replacement := value.(string), params["replacement"].(string)
	if params["all"] == true {
		return pattern.ReplaceAllLiteralString(text, replacement), nil
	}
	if loc := pattern.FindStringIndex(text); loc != nil {
		return text[:loc[0]] + replacement + text[loc[1]:], nil
	}
	return text, nil
}
