export interface Patient {
  patient_id?: string;
  name?: string;
  age?: number;
  gender?: string;
  blood_pressure?: string;
  temperature?: number;
  visit_date?: string;
  diagnosis?: string;
  medications?: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface PatientsResponse {
  data: Patient[];
  pagination: Pagination;
}

export interface ScoreResult {
  score: number;
  isValid: boolean;
  value?: number;
}

export interface AssessmentResult {
  high_risk_patients: string[];
  fever_patients: string[];
  data_quality_issues: string[];
}
