import { describe, it, expect } from "vitest";
import {
  getBloodPressureScore,
  getTemperatureScore,
  getAgeScore,
} from "../src/utils/riskScoring.js";

describe("Blood Pressure Scoring", () => {
  it.each([
    ["115/75", 0],
    ["119/79", 0],
    ["120/75", 1],
    ["129/79", 1],
    ["130/75", 2],
    ["135/85", 2],
    ["115/80", 2],
    ["139/89", 2],
    ["140/75", 3],
    ["120/90", 3],
    ["145/95", 3],
  ])("scores BP %s correctly", (bp, expectedScore) => {
    expect(getBloodPressureScore(bp)).toEqual({
      score: expectedScore,
      isValid: true,
    });
  });

  it.each(["abc/80", "120/", "120/80/70", ""])(
    "rejects invalid BP %s",
    (bp) => {
      expect(getBloodPressureScore(bp)).toEqual({
        score: 0,
        isValid: false,
      });
    },
  );
});

describe("Temperature Scoring", () => {
  it.each([
    [98.6, 0],
    [99.5, 0],
    [99.6, 1],
    [100.9, 1],
    [101, 2],
    [102, 2],
  ])("scores temperature %s correctly", (temperature, expectedScore) => {
    expect(getTemperatureScore(temperature).score).toBe(expectedScore);
    expect(getTemperatureScore(temperature).isValid).toBe(true);
  });

  it.each([NaN, Infinity, -Infinity])(
    "rejects invalid temperature %s",
    (temperature) => {
      expect(getTemperatureScore(temperature)).toEqual({
        score: 0,
        isValid: false,
      });
    },
  );
});

describe("Age Scoring", () => {
  it.each([
    [0, 0],
    [39, 0],
    [40, 1],
    [65, 1],
    [66, 2],
    [90, 2],
  ])("scores age %s correctly", (age, expectedScore) => {
    expect(getAgeScore(age).score).toBe(expectedScore);
    expect(getAgeScore(age).isValid).toBe(true);
  });

  it.each([NaN, Infinity, -Infinity])("rejects invalid age %s", (age) => {
    expect(getAgeScore(age)).toEqual({
      score: 0,
      isValid: false,
    });
  });
});
