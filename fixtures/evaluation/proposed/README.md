# Proposed evaluation cases

These cases describe expected behavior for capabilities still under design.

- [Calculate dependent invoice fields](calculate-dependent-fields/README.md) (object → object)
  Calculate a subtotal, total, and balance in dependency order.
- [Return calculated rows and sum their values](sum-output-row-values/README.md) (object → object)
  Calculate a total from the line values already produced in the same query.
- [Letter activity rows](letter-activity-rows/README.md) (object → array)
  Use the position in the source list to label each mapped row.
- [Reject a cycle between output fields](cyclic-output-fields.json)
  Report a cycle when the total depends on the subtotal and the subtotal depends on the total.
