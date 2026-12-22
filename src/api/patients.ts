import { apiRequest } from "./httpClient.js";
import type { Patient, PatientsResponse } from "../types.js";

const PAGE_LIMIT = 20;
const MAX_RETRIES = 3;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchPage(page: number): Promise<PatientsResponse> {
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      return await apiRequest<PatientsResponse>(
        `/patients?page=${page}&limit=${PAGE_LIMIT}`,
      );
    } catch (error) {
      const apiError = error as {
        status?: number;
        retryAfter?: string;
      };

      const shouldRetry = [429, 500, 503].includes(apiError.status ?? 0);

      if (!shouldRetry || attempt === MAX_RETRIES) {
        throw error;
      }

      const retrySeconds = Number(apiError.retryAfter);

      const waitTime =
        apiError.retryAfter &&
        Number.isFinite(retrySeconds) &&
        retrySeconds >= 0
          ? retrySeconds * 1000
          : 1000 * 2 ** attempt;

      console.log(`Retrying page ${page} after ${waitTime}ms`);

      await delay(waitTime);
    }
  }

  throw new Error(`Failed to fetch page ${page}`);
}

export async function getAllPatients(): Promise<Patient[]> {
  const allPatients: Patient[] = [];

  let page = 1;
  let hasNext = true;

  while (hasNext) {
    console.log(`Fetching page ${page}`);

    const response = await fetchPage(page);
    if (
      !response ||
      !Array.isArray(response.data) ||
      !response.pagination ||
      typeof response.pagination.hasNext !== "boolean"
    ) {
      console.error("Invalid API response:", response);

      throw new Error(`Invalid response for page ${page}`);
    }

    allPatients.push(...response.data);
    console.log(`Page ${page}: received ${response.data.length} patients`);
    hasNext = response.pagination.hasNext;

    page++;
  }

  return allPatients;
}
