import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { apiRequest } from "../src/api/httpClient.js";
import { getAllPatients } from "../src/api/patients.js";
import type { PatientsResponse } from "../src/types.js";

vi.mock("../src/api/httpClient.js", () => ({
  apiRequest: vi.fn(),
}));

const mockedApiRequest = vi.mocked(apiRequest);

function createPage(
  patientIds: string[],
  page: number,
  hasNext: boolean,
): PatientsResponse {
  return {
    data: patientIds.map((id) => ({
      patient_id: id,
      age: 40,
      blood_pressure: "120/80",
      temperature: 98.6,
    })),
    pagination: {
      page,
      limit: 20,
      total: 0,
      totalPages: 1,
      hasNext,
      hasPrevious: page > 1,
    },
  };
}

function createApiError(status: number) {
  return Object.assign(new Error(`API request failed: ${status}`), { status });
}

describe("getAllPatients", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("fetches a single page when hasNext is false", async () => {
    mockedApiRequest.mockResolvedValueOnce(createPage(["P1", "P2"], 1, false));

    const resultPromise = getAllPatients();
    await vi.runAllTimersAsync();

    await expect(resultPromise).resolves.toHaveLength(2);

    expect(mockedApiRequest).toHaveBeenCalledTimes(1);
    expect(mockedApiRequest).toHaveBeenCalledWith("/patients?page=1&limit=20");
  });

  it("fetches multiple pages until hasNext is false", async () => {
    mockedApiRequest
      .mockResolvedValueOnce(createPage(["P1", "P2"], 1, true))
      .mockResolvedValueOnce(createPage(["P3", "P4"], 2, true))
      .mockResolvedValueOnce(createPage(["P5"], 3, false));

    const resultPromise = getAllPatients();
    await vi.runAllTimersAsync();

    const patients = await resultPromise;

    expect(patients).toHaveLength(5);
    expect(patients.map((patient) => patient.patient_id)).toEqual([
      "P1",
      "P2",
      "P3",
      "P4",
      "P5",
    ]);

    expect(mockedApiRequest).toHaveBeenCalledTimes(3);
  });

  it.each([429, 500, 503])("retries HTTP %i and succeeds", async (status) => {
    mockedApiRequest
      .mockRejectedValueOnce(createApiError(status))
      .mockResolvedValueOnce(createPage(["P1"], 1, false));

    const resultPromise = getAllPatients();
    await vi.runAllTimersAsync();

    const patients = await resultPromise;

    expect(patients).toHaveLength(1);
    expect(mockedApiRequest).toHaveBeenCalledTimes(2);
  });

  it("does not retry HTTP 400", async () => {
    mockedApiRequest.mockRejectedValueOnce(createApiError(400));

    const resultPromise = getAllPatients();

    const assertion = expect(resultPromise).rejects.toThrow(
      "API request failed: 400",
    );

    await vi.runAllTimersAsync();
    await assertion;

    expect(mockedApiRequest).toHaveBeenCalledTimes(1);
  });

  it("stops after the maximum number of retries", async () => {
    mockedApiRequest.mockRejectedValue(createApiError(503));

    const resultPromise = getAllPatients();

    const assertion = expect(resultPromise).rejects.toThrow(
      "API request failed: 503",
    );

    await vi.runAllTimersAsync();
    await assertion;

    expect(mockedApiRequest).toHaveBeenCalledTimes(4);
  });

  it("does not retry a network error", async () => {
    mockedApiRequest.mockRejectedValueOnce(new TypeError("Failed to fetch"));

    const resultPromise = getAllPatients();

    const assertion = expect(resultPromise).rejects.toThrow("Failed to fetch");

    await vi.runAllTimersAsync();
    await assertion;

    expect(mockedApiRequest).toHaveBeenCalledTimes(1);
  });

  it("rejects a malformed API response", async () => {
    mockedApiRequest.mockResolvedValueOnce({
      data: "not-an-array",
      pagination: {
        hasNext: false,
      },
    } as unknown as PatientsResponse);

    const resultPromise = getAllPatients();

    const assertion = expect(resultPromise).rejects.toThrow(
      "Invalid response for page 1",
    );

    await vi.runAllTimersAsync();
    await assertion;
  });

  it("rejects pagination with a missing hasNext value", async () => {
    mockedApiRequest.mockResolvedValueOnce({
      data: [],
      pagination: {},
    } as unknown as PatientsResponse);

    const resultPromise = getAllPatients();

    const assertion = expect(resultPromise).rejects.toThrow(
      "Invalid response for page 1",
    );

    await vi.runAllTimersAsync();
    await assertion;
  });
});
