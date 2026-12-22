# Healthcare API Assessment

A TypeScript-based healthcare API integration project that retrieves patient records, handles pagination and transient API failures, validates inconsistent patient data, and calculates patient risk categories.

**Assessment result: 100/100 — PASS**

## Overview

The application integrates with the DemoMed Healthcare API to retrieve patient records and generate three assessment categories:

- **High-risk patients:** Patients whose combined risk score is 4 or higher.
- **Fever patients:** Patients with a temperature of 99.6°F or higher.
- **Data-quality issues:** Patients with missing or invalid blood pressure, temperature, or age values.

The final assessment payload is submitted to the API's `/submit-assessment` endpoint.

## Tech Stack

- Node.js
- TypeScript
- Native Fetch API
- Vitest
- dotenv

## Project Structure

```text
healthcare-api-assessment/
├── src/
│   ├── api/
│   │   ├── httpClient.ts
│   │   ├── patients.ts
│   │   └── submission.ts
│   ├── services/
│   │   └── assessmentService.ts
│   ├── utils/
│   │   ├── riskScoring.ts
│   │   └── validation.ts
│   ├── types.ts
│   └── index.ts
├── tests/
├── .env.example
├── .gitignore
├── package.json
└── tsconfig.json
```

## Implementation

### 1. API Integration

- Uses the native Fetch API for HTTP requests.
- Adds API authentication through the `x-api-key` header.
- Handles HTTP errors explicitly because Fetch does not automatically reject responses for HTTP error status codes.
- Uses a request timeout to prevent requests from hanging indefinitely.

### 2. Pagination and Retry Handling

- Fetches patient records using pagination with a maximum page size of 20.
- Continues fetching pages based on the API's `hasNext` pagination property.
- Implements retry handling for HTTP 429, 500, and 503 responses.
- Uses exponential backoff when the API does not provide a `Retry-After` header.
- Stops retrying after the configured maximum number of retries.

### 3. Data Validation

Patient data can contain inconsistent or malformed values.

The validation layer handles:

- Missing and invalid numeric values.
- Numeric strings.
- Invalid blood pressure formats.
- Missing systolic or diastolic readings.
- Non-numeric values.

Invalid readings contribute zero to the corresponding risk score and cause the patient to be flagged for data-quality issues.

### 4. Risk Scoring

**Blood Pressure**

| Category | Condition                                        | Score |
| -------- | ------------------------------------------------ | ----: |
| Normal   | Systolic below 120 AND diastolic below 80        |     0 |
| Elevated | Systolic 120–129 AND diastolic below 80          |     1 |
| Stage 1  | Systolic 130–139 OR diastolic 80–89              |     2 |
| Stage 2  | Systolic 140 or higher OR diastolic 90 or higher |     3 |

When systolic and diastolic readings fall into different categories, the higher score is used.

**Temperature**

| Temperature     | Score |
| --------------- | ----: |
| 99.5°F or lower |     0 |
| 99.6°F–100.9°F  |     1 |
| 101°F or higher |     2 |

**Age**

| Age      | Score |
| -------- | ----: |
| Below 40 |     0 |
| 40–65    |     1 |
| Above 65 |     2 |

The total risk score is calculated by adding the blood pressure, temperature, and age scores.

Patients with a total score of 4 or higher are classified as high risk.

## Setup and Execution

### Prerequisites

- Node.js 18 or later
- npm

### Installation

Clone the repository:

```bash
git clone https://github.com/surabhi11/healthcare-api-assessment.git
cd healthcare-api-assessment
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the project root using `.env.example` as a template:

```env
API_BASE_URL=https://assessment.ksensetech.com/api
API_KEY=your_actual_api_key
SUBMIT_ASSESSMENT=false
```

Replace the placeholder with your assessment API key.

### Run the application

```bash
npm run dev
```

The application retrieves patient records, calculates the assessment categories, and prints the final submission payload.

### Run tests

```bash
npm test
```

### Run TypeScript checks

```bash
npm run typecheck
```

## How I Verified This

### Automated Testing

Created automated tests using Vitest covering:

- Blood pressure scoring across normal, elevated, Stage 1, and Stage 2 boundaries.
- Different systolic and diastolic severity levels.
- Temperature scoring boundaries.
- Age scoring boundaries.
- Invalid blood pressure formats.
- Invalid numeric values.
- Data-quality identification.
- Pagination behavior.
- Retry behavior for rate limits and server errors.

**Verification results:**

- 74 automated tests passed.
- TypeScript type checking passed.

### Manual Verification

- Retrieved patient records from the live assessment API.
- Verified pagination across all three pages.
- Processed 47 patient records.
- Inspected the generated assessment payload.
- Verified the resulting patient classifications against the returned API data.
- Submitted the assessment and inspected the server response.

### Final Assessment Result

| Category            |   Correct |       Score |
| ------------------- | --------: | ----------: |
| High-risk patients  |     20/20 |       50/50 |
| Fever patients      |       9/9 |       25/25 |
| Data-quality issues |       8/8 |       25/25 |
| **Total**           | **37/37** | **100/100** |

**Final status: PASS**

### What I Would Test Next

With additional time, I would extend the integration tests to cover:

- More malformed API response envelopes.
- HTTP-date formats in the `Retry-After` header.
- Network timeouts and connection failures.
- Duplicate patient records across pages.
- Larger datasets and concurrent request handling.

## AI Usage

**Tool used:** ChatGPT.

AI assistance was used for:

- Reviewing implementation approaches and project structure.
- Understanding TypeScript typing and API validation.
- Discussing pagination, retries, and HTTP error handling.
- Reviewing scoring logic and identifying boundary cases.
- Developing and reviewing automated tests.
- Debugging TypeScript compilation and runtime issues.

**An example of a change made after reviewing AI guidance:**

During the TypeScript review, an initial suggestion was to narrow test inputs to match the declared interface types. I questioned whether this would remove useful invalid-data test cases. The actual API response contained malformed values, including a non-numeric age and an invalid temperature string. This highlighted the distinction between declared TypeScript types and actual runtime API data.

I reviewed the validation and test strategy accordingly and verified the final implementation using automated tests and the live assessment API.

AI was used as a development assistant; implementation decisions, code changes, test execution, and final assessment verification were reviewed and performed by me.
