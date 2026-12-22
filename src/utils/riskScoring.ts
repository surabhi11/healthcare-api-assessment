import type { ScoreResult } from "../types.js";
import { parseNumericValue, parseBloodPressure } from "./validation.js";

export function getBloodPressureScore(value: string | undefined): ScoreResult {
  const readings = parseBloodPressure(value);

  if (!readings) return { score: 0, isValid: false };

  const { systolic, diastolic } = readings;
  let score = 0;

  if (systolic >= 140 || diastolic >= 90) {
    score = 3;
  } else if (
    (systolic >= 130 && systolic <= 139) ||
    (diastolic >= 80 && diastolic <= 89)
  ) {
    score = 2;
  } else if (systolic >= 120 && systolic <= 129 && diastolic < 80) {
    score = 1;
  }

  return { score, isValid: true };
}

export function getTemperatureScore(value: number | undefined): ScoreResult {
  const temperature = parseNumericValue(value);

  if (temperature === null) return { score: 0, isValid: false };

  let score = 0;

  if (temperature >= 101) {
    score = 2;
  } else if (temperature >= 99.6) {
    score = 1;
  }

  return { score, isValid: true, value: temperature };
}

export function getAgeScore(value: number | undefined): ScoreResult {
  const age = parseNumericValue(value);

  if (age === null) return { score: 0, isValid: false };

  let score = 0;

  if (age > 65) {
    score = 2;
  } else if (age >= 40) {
    score = 1;
  }

  return { score, isValid: true };
}
