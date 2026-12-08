interface Decimal {
  digits: bigint;
  scale: number;
}

export function decimal(value: unknown, location: string): Decimal {
  const text =
    (typeof value === "number" && Number.isFinite(value)) ||
    typeof value === "string"
      ? String(value)
      : "";
  const match = /^([+-]?)(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i.exec(text);
  if (!match || Math.abs(Number(match[4] ?? 0)) > 308)
    throw new Error(`${location}: expected a decimal number`);
  const fraction = match[3] ?? "";
  return {
    digits: BigInt(match[1] + match[2] + fraction),
    scale: fraction.length - Number(match[4] ?? 0),
  };
}

export function reduceDecimal(
  values: Decimal[],
  operation: "sum" | "product",
): number {
  if (operation === "product") {
    const result = values.reduce(
      ({ digits, scale }, item) => ({
        digits: digits * item.digits,
        scale: scale + item.scale,
      }),
      { digits: 1n, scale: 0 },
    );
    return numberFrom(result);
  }
  const scale = values.reduce((max, item) => Math.max(max, item.scale), 0);
  const digits = values.reduce(
    (sum, item) => sum + item.digits * power(scale - item.scale),
    0n,
  );
  return numberFrom({ digits, scale });
}

export function roundDecimal(
  { digits, scale }: Decimal,
  places: number,
): number {
  if (scale <= places) return numberFrom({ digits, scale });
  const unit = power(scale - places);
  const sign = digits < 0n ? -1n : 1n;
  const absolute = digits * sign;
  return numberFrom({
    digits: sign * ((absolute + unit / 2n) / unit),
    scale: places,
  });
}

function power(exponent: number): bigint {
  return 10n ** BigInt(exponent);
}

function numberFrom({ digits, scale }: Decimal): number {
  const result = Number(`${digits}e${-scale}`);
  if (!Number.isFinite(result))
    throw new Error("Numeric result exceeds the JSON number range");
  return result;
}
