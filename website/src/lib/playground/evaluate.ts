import { transforms } from "./transforms.ts";
import { evaluateQuery } from "@common-query/runtime";

export function evaluate(input: string, query: string) {
  let context = "Input JSON";
  try {
    const data = JSON.parse(input);
    context = "Query JSON";
    const document = JSON.parse(query);
    context = "Evaluation";
    const result = evaluateQuery(document, data, transforms);
    return result.present
      ? { status: "Ready", text: pretty(result.value) }
      : { status: "Missing", text: "No value (missing)" };
  } catch (error) {
    return { status: "Error", text: context + " — " + String(error) };
  }
}

export function pretty(value: unknown) {
  return JSON.stringify(value, null, 2);
}
