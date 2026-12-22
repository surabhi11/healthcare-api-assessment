import { apiRequest } from "./httpClient.js";
import type { AssessmentResult } from "../types.js";

export async function submitAssessment(result: AssessmentResult) {
  return apiRequest("/submit-assessment", {
    method: "POST",
    body: JSON.stringify(result),
  });
}
