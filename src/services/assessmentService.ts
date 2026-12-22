import type { Patient, AssessmentResult } from "../types.js";

import {
  getBloodPressureScore,
  getTemperatureScore,
  getAgeScore,
} from "../utils/riskScoring.js";

export function generateAssessment(patients: Patient[]): AssessmentResult {
  const highRiskPatients = new Set<string>();
  const feverPatients = new Set<string>();
  const dataQualityIssues = new Set<string>();

  for (const patient of patients) {
    const patientId = patient.patient_id;

    if (!patientId || !patientId.trim()) {
      console.warn("Skipping patient with missing patient_id");
      continue;
    }

    // get all scores
    const bpResult = getBloodPressureScore(patient.blood_pressure);
    const temperatureResult = getTemperatureScore(patient.temperature);
    const ageResult = getAgeScore(patient.age);

    // calculate total score
    const totalScore =
      bpResult.score + temperatureResult.score + ageResult.score;

    const hasDataQualityIssue =
      !bpResult.isValid || !temperatureResult.isValid || !ageResult.isValid;

    const hasFever =
      temperatureResult.isValid &&
      temperatureResult.value !== undefined &&
      temperatureResult.value >= 99.6;

    if (totalScore >= 4) {
      highRiskPatients.add(patientId);
    }

    if (hasFever) {
      feverPatients.add(patientId);
    }

    if (hasDataQualityIssue) {
      dataQualityIssues.add(patientId);
    }
  }

  return {
    high_risk_patients: [...highRiskPatients],
    fever_patients: [...feverPatients],
    data_quality_issues: [...dataQualityIssues],
  };
}
