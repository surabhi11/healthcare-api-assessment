export function parseNumericValue(value: unknown): number | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  if (typeof value !== "number" && typeof value !== "string") {
    return null;
  }

  if (typeof value === "string" && value.trim() === "") {
    return null;
  }

  const parsed = Number(value);

  if (!Number.isFinite(parsed)) {
    return null;
  }

  return parsed;
}

export function parseBloodPressure(
  value: unknown,
): { systolic: number; diastolic: number } | null {
  if (typeof value !== "string") {
    return null;
  }

  const parts = value.split("/");

  if (parts.length !== 2) {
    return null;
  }

  const systolic = parseNumericValue(parts[0]);
  const diastolic = parseNumericValue(parts[1]);

  if (systolic === null || diastolic === null) {
    return null;
  }

  return { systolic, diastolic };
}
