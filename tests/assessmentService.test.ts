import { describe, it, expect } from "vitest";
import { generateAssessment } from "../src/services/assessmentService.js";
import type { Patient } from "../src/types.js";

describe("generateAssessment", () => {
  it("generates all three output arrays correctly", () => {
    const patients: Patient[] = [
      {
        patient_id: "P1",
        age: 70,
        blood_pressure: "145/95",
        temperature: 101.5,
      },
      {
        patient_id: "P2",
        age: 30,
        blood_pressure: "115/75",
        temperature: 98.6,
      },
      {
        patient_id: "P3",
        age: 45,
        blood_pressure: "120/75",
        temperature: 100,
      },
      {
        patient_id: "P4",
        age: 50,
        blood_pressure: "invalid",
        temperature: 98.6,
      },
    ];

    const result = generateAssessment(patients);

    expect(result).toEqual({
      high_risk_patients: ["P1"],
      fever_patients: ["P1", "P3"],
      data_quality_issues: ["P4"],
    });
  });

  it("includes a patient with total risk exactly 4", () => {
    const patients: Patient[] = [
      {
        patient_id: "P5",
        age: 70,
        blood_pressure: "130/75",
        temperature: 98.6,
      },
    ];

    const result = generateAssessment(patients);

    expect(result.high_risk_patients).toContain("P5");
  });

  it("flags missing age, BP, and temperature", () => {
    const patients: Patient[] = [
      {
        patient_id: "P6",
        age: undefined,
        blood_pressure: "120/80",
        temperature: 98.6,
      },
      {
        patient_id: "P7",
        age: 30,
        blood_pressure: undefined,
        temperature: 98.6,
      },
      {
        patient_id: "P8",
        age: 30,
        blood_pressure: "120/80",
        temperature: undefined,
      },
    ];

    const result = generateAssessment(patients);

    expect(result.data_quality_issues).toEqual(["P6", "P7", "P8"]);
  });

  it("does not add duplicate patient IDs to output arrays", () => {
    const patients: Patient[] = [
      {
        patient_id: "P9",
        age: 70,
        blood_pressure: "145/95",
        temperature: 101,
      },
      {
        patient_id: "P9",
        age: 70,
        blood_pressure: "145/95",
        temperature: 101,
      },
    ];

    const result = generateAssessment(patients);

    expect(result.high_risk_patients).toEqual(["P9"]);
    expect(result.fever_patients).toEqual(["P9"]);
  });

  it("skips patients without a valid patient ID", () => {
    const patients: Patient[] = [
      {
        patient_id: "",
        age: 70,
        blood_pressure: "145/95",
        temperature: 101,
      },
      {
        age: 70,
        blood_pressure: "145/95",
        temperature: 101,
      },
    ];

    const result = generateAssessment(patients);

    expect(result).toEqual({
      high_risk_patients: [],
      fever_patients: [],
      data_quality_issues: [],
    });
  });
});
