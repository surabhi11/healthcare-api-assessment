import { describe, it, expect } from "vitest";
import {
  parseNumericValue,
  parseBloodPressure,
} from "../src/utils/validation.js";

describe("parseNumericValue", () => {
  it.each([
    [35, 35],
    ["45", 45],
    ["99.6", 99.6],
    [0, 0],
    [null, null],
    [undefined, null],
    ["", null],
    ["   ", null],
    ["abc", null],
    [Infinity, null],
  ])("parses %s correctly", (input, expected) => {
    expect(parseNumericValue(input)).toBe(expected);
  });
});

describe("parseBloodPressure", () => {
  it.each([
    ["120/80", { systolic: 120, diastolic: 80 }],
    ["120 / 80", { systolic: 120, diastolic: 80 }],
    ["140/90", { systolic: 140, diastolic: 90 }],
    ["120/", null],
    ["/80", null],
    ["120/80/70", null],
    ["abc/80", null],
    ["120/abc", null],
    [null, null],
    [120, null],
  ])("parses BP value %s correctly", (input, expected) => {
    expect(parseBloodPressure(input)).toEqual(expected);
  });
});
