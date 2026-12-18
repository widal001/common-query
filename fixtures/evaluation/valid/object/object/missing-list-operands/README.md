# Missing list operands

[TypeSpec source](query.tsp)

Generated lists preserve missing entries until consumed or returned. Boolean contexts treat missing as false, sums and deductions skip missing, and incomplete products are absent.

## Input

```json
{
  "rows": [
    {
      "ok": true,
      "amount": 10
    },
    {},
    {
      "amount": 2
    }
  ]
}
```

## Query

```json
{
  "commonQueryVersion": "0.1.0",
  "metadata": {
    "title": "Missing list operands"
  },
  "query": {
    "all": {
      "$and": {
        "$each": {
          "items": {
            "$get": "rows"
          },
          "return": {
            "$get": "ok"
          }
        }
      }
    },
    "any": {
      "$or": {
        "$each": {
          "items": {
            "$get": "rows"
          },
          "return": {
            "$get": "ok"
          }
        }
      }
    },
    "not": {
      "$not": {
        "$get": "flag"
      }
    },
    "selected": {
      "$filter": {
        "items": {
          "$get": "rows"
        },
        "where": {
          "$get": "ok"
        }
      }
    },
    "sum": {
      "$sum": {
        "$each": {
          "items": {
            "$get": "rows"
          },
          "return": {
            "$get": "amount"
          }
        }
      }
    },
    "balance": {
      "$subtract": {
        "value": 20,
        "minus": {
          "$each": {
            "items": {
              "$get": "rows"
            },
            "return": {
              "$get": "amount"
            }
          }
        }
      }
    },
    "product": {
      "$multiply": {
        "$each": {
          "items": {
            "$get": "rows"
          },
          "return": {
            "$get": "amount"
          }
        }
      }
    },
    "mixedProduct": {
      "$multiply": [
        null,
        {
          "$get": "amount"
        }
      ]
    },
    "count": {
      "$count": {
        "$each": {
          "items": {
            "$get": "rows"
          },
          "return": {
            "$get": "amount"
          }
        }
      }
    },
    "items": {
      "$each": {
        "items": {
          "$get": "rows"
        },
        "return": {
          "$get": "amount"
        }
      }
    },
    "nested": [
      [
        {
          "$get": "amount"
        },
        null
      ]
    ],
    "rounded": {
      "$round": {
        "value": 2.6,
        "places": {
          "$get": "places"
        }
      }
    },
    "missingList": {
      "$and": {
        "$get": "flags"
      }
    },
    "external": {
      "$transform": {
        "name": "last",
        "value": [
          1,
          {
            "$get": "amount"
          }
        ]
      }
    }
  },
  "requires": {
    "transforms": {
      "last": {
        "value": {
          "type": "array",
          "items": true
        }
      }
    }
  }
}
```

## Expected output

```json
{
  "all": false,
  "any": true,
  "not": true,
  "selected": [
    {
      "ok": true,
      "amount": 10
    }
  ],
  "sum": 12,
  "balance": 8,
  "count": 3,
  "items": [
    10,
    null,
    2
  ],
  "nested": [
    [
      null,
      null
    ]
  ],
  "rounded": 3,
  "external": null
}
```
