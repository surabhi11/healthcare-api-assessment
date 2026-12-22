import { getAllPatients } from "./api/patients.js";
import { generateAssessment } from "./services/assessmentService.js";
import { submitAssessment } from "./api/submission.js";

async function main() {
  try {
    console.log("\n==========Starting Healthcare API ==========");

    const patients = await getAllPatients();
    console.log("Total patients fetched:", patients.length);
    const assessment = generateAssessment(patients);

    console.log("\n========== Submission API Payload ==========");
    console.log(JSON.stringify(assessment, null, 2));

    const result = await submitAssessment(assessment);
    console.log("\n========== Submission API Response. ==========");
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error("Submission API failed:", error);
    process.exitCode = 1;
  }
}

main();
