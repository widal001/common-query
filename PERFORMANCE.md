# Runtime performance notes

These measurements are initial local benchmarks intended to identify useful
follow-up work. They are not release performance guarantees.

## Benchmark workload

Each evaluation maps 100 records. For every record, the query reads `sku`,
`quantity`, `price`, and `active`, multiplies quantity by price, checks the
Boolean field, and constructs an output object. The decoded query and input are
reused across calls. Each runtime was warmed up before timing 10,000 calls.

Seven-run medians on the local machine were:

| Runtime | Median elapsed time | Approximate time per evaluation |
| --- | ---: | ---: |
| TypeScript | 798 ms | 0.080 ms |
| Python | 8,044 ms | 0.804 ms |
| Go | 1,955 ms | 0.196 ms |

Additional five-run Python measurements used 1,000 evaluations each:

| Workload | Median per evaluation |
| --- | ---: |
| Return the input | ~0.001 ms |
| Read one field | ~0.001 ms |
| Map 100 records into two fields | ~0.211 ms |
| Filter 100 records | ~0.191 ms |
| Map 100 records and multiply values | ~0.598 ms |

The detailed Python workload is slower than the earlier full three-runtime
workload. Timing varies between runs, so these figures should be treated as
directional. The workloads and interpreter versions should be recorded when
reproducing or extending the comparison.

## Profile observations

Python was profiled with `cProfile` over 300 evaluations of the mapping
workload. Most cumulative time was in recursive expression evaluation and
`$each`. `$multiply` and its list handling accounted for about half of the
profiled time. Decimal conversion and `Fraction` arithmetic were visible costs.
Field lookup and `$is` also recur for every row. These observations are specific
to this numeric mapping workload.

TypeScript and Go were timed with the same workload. A TypeScript CPU profile
was collected, but not analyzed. A Go CPU profile was collected, but this
environment lacks the `pprof` inspection command, so its hot functions were not
identified. The timings alone do not establish which implementation detail
accounts for the difference between TypeScript and Go.

## Potential optimization

The most promising shared direction is to separate query preparation from
repeated evaluation. The current public evaluation call prepares the document
for each call. An explicit prepared-query value could validate and set up a
query once, then evaluate it against many inputs. This could especially help
queries with declared transform contracts, whose schemas are compiled during
preparation.

A further possibility is to cache static expression work, such as handler
selection, in a prepared representation. That is a larger design change and
should only follow measurements showing a worthwhile improvement. Keeping the
interpreter direct and understandable is a priority.

Arithmetic should be considered separately by runtime. Python's exact
`Fraction` implementation appeared in the profile, while TypeScript and Go use
different numeric paths. Any faster numeric path must preserve the specified
behavior for decimal strings, large values, and rounding, with focused
correctness tests.

## Suggested next steps

1. Add repeatable benchmarks for path lookup, object construction, collection
   mapping and filtering, arithmetic, and transform contracts.
2. Add query preparation with explicit evaluation reuse as a small prototype.
3. Compare the prepared and current APIs across the same workloads in all three
   runtimes, including setup cost and repeated-call cost.
4. Inspect CPU profiles for TypeScript and Go before pursuing implementation-
   specific changes.
5. Keep or revise the API based on measured improvements and code review for
   clarity.
