import "dotenv/config";

const API_BASE_URL = process.env.API_BASE_URL;
const API_KEY = process.env.API_KEY;

if (!API_BASE_URL || !API_KEY) {
  throw new Error("Missing API configuration");
}

const apiKey: string = API_KEY;

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "x-api-key": apiKey,
      "Content-Type": "application/json",
      ...options.headers,
    },
    signal: options.signal ?? AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    const error = new Error(`API request failed: ${response.status}`);
    Object.assign(error, {
      status: response.status,
      retryAfter: response.headers.get("retry-after"),
    });
    throw error;
  }

  return response.json() as Promise<T>;
}
