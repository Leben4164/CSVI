export interface AnalysisResult {
  schema_version: "1.1";
  status: "success";
  file_name: string;
  summary: {
    row_count: number;
    column_count: number;
    duplicate_row_count: number;
    duplicate_row_ratio: number | null;
    issue_count: number;
  };
  columns: {
    index: number;
    name: string;
    data_type: "unknown" | "string" | "integer" | "float";
    missing_count: number;
    missing_ratio: number | null;
    statistics: { count: number; mean: number | null; min: number | null; max: number | null } | null;
  }[];
  issues: {
    type: "missing_value" | "invalid_value" | "duplicate_row";
    severity: "warning" | "error";
    column_index: number | null;
    column_name: string | null;
    count: number;
    row_indices: number[];
    message: string;
  }[];
  error: null;
}

export interface AnalysisError {
  schema_version: "1.1";
  status: "error";
  file_name: string | null;
  summary: null;
  columns: [];
  issues: [];
  error: { code: string; message: string };
}
