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

export function subtract(from: Decimal, amounts: Decimal[]) {
  return reduceDecimal(
    [from, ...amounts.map(({ digits, scale }) => ({ digits: -digits, scale }))],
    "sum",
  );
}

export function divide(a: Decimal, b: Decimal, location: string) {
  if (b.digits === 0n) throw new Error(location + ": division by zero");
  const scale = b.scale - a.scale;
  const sign = a.digits < 0n !== b.digits < 0n ? -1 : 1;
  const numerator =
    (a.digits < 0n ? -a.digits : a.digits) * power(Math.max(scale, 0));
  const denominator =
    (b.digits < 0n ? -b.digits : b.digits) * power(Math.max(-scale, 0));
  return sign * ratioAsNumber(numerator, denominator, location);
}

// Round the exact rational once to binary64, matching Fraction and big.Rat.
function ratioAsNumber(n: bigint, d: bigint, location: string) {
  if (!n) return 0;
  let exponent = n.toString(2).length - d.toString(2).length;
  if (n << BigInt(-exponent) < d) exponent--;
  // Use 53 significant bits, respecting the minimum subnormal step.
  const step = Math.max(exponent - 52, -1074);
  const numerator = n << BigInt(Math.max(0, -step));
  const denominator = d << BigInt(Math.max(0, step));
  let units = numerator / denominator;
  const twiceRemainder = 2n * (numerator % denominator);
  if (
    twiceRemainder > denominator ||
    (twiceRemainder === denominator && units % 2n)
  )
    units++;
  const result = Number(units) * 2 ** step;
  if (!Number.isFinite(result))
    throw new Error(
      location + ": numeric result exceeds the JSON number range",
    );
  return result;
}

/** Compare two exact decimals without converting to binary64. */
export function compareDecimal(a: Decimal, b: Decimal): number {
  const scale = Math.max(a.scale, b.scale);
  const left = a.digits * power(scale - a.scale);
  const right = b.digits * power(scale - b.scale);
  return left < right ? -1 : left > right ? 1 : 0;
}
