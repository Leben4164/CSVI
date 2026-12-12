import { execFile } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import type { AnalysisError, AnalysisResult } from "../types/analysis";

const execFileAsync = promisify(execFile);
const MAX_BYTES = 200 * 1024 * 1024;

function failure(code: string, message: string, status: number, file: string | null = null) {
  const body: AnalysisError = {
    schema_version: "1.1", status: "error", file_name: file,
    summary: null, columns: [], issues: [], error: { code, message },
  };
  return Response.json(body, { status });
}

function object(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
const count = (v: unknown): v is number => typeof v === "number" && Number.isSafeInteger(v) && v >= 0;
const numeric = (v: unknown) => v === null || (typeof v === "number" && Number.isFinite(v));
const ratio = (v: unknown) => v === null || (typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 1);
// nullable number: number | null 을 허용하는 유틸 함수
const nullableNumber = (v: unknown) => v === null || typeof v === "number" && Number.isFinite(v);

// 실행 파일이 잘못 지정되거나 구버전일 때 UI로 불완전한 결과를 보내지 않습니다.
function validResult(value: unknown): value is AnalysisResult | AnalysisError {
  if (!object(value) || value.schema_version !== "1.1" || !Array.isArray(value.columns) || !Array.isArray(value.issues)) return false;
  if (value.status === "error") return object(value.error) && typeof value.error.code === "string" && typeof value.error.message === "string";
  if (value.status !== "success" || value.error !== null || !object(value.summary)) return false;
  const s = value.summary;
  if (!count(s.row_count) || !count(s.column_count) || !count(s.duplicate_row_count) || !count(s.issue_count) || !nullableNumber(s.duplicate_row_ratio) || s.column_count !== value.columns.length || s.issue_count !== value.issues.length) return false;
  return value.columns.every((c: unknown, i) => object(c) && c.index === i && typeof c.name === "string" &&
    ["unknown", "string", "integer", "float"].includes(String(c.data_type)) && count(c.missing_count) && nullableNumber(c.missing_ratio) &&
    (c.statistics === null || (object(c.statistics) && count(c.statistics.count) && numeric(c.statistics.mean) && numeric(c.statistics.min) && numeric(c.statistics.max)))) &&
    value.issues.every((issue: unknown) => object(issue) && ["missing_value", "invalid_value", "duplicate_row"].includes(String(issue.type)) &&
      ["warning", "error"].includes(String(issue.severity)) && (issue.column_index === null || (count(issue.column_index) && issue.column_index < (s.column_count as number))) &&
      (issue.column_name === null || typeof issue.column_name === "string") && count(issue.count) && Array.isArray(issue.row_indices) && issue.count === issue.row_indices.length &&
      issue.row_indices.every((r: unknown) => count(r) && r < (s.row_count as number)) && typeof issue.message === "string");
}

export async function analyze(request: Request, options: { enginePath?: string; timeout?: number; tempRoot?: string } = {}) {
  let tempDir: string | undefined;
  let name: string | null = null;
  try {
    // 일반 multipart 요청의 조기 거절. 실제 파일 크기도 별도로 검사합니다.
    const length = Number(request.headers.get("content-length"));
    if (length > MAX_BYTES + 1024 * 1024) return failure("FILE_TOO_LARGE", "파일 크기는 200MB 이하여야 합니다.", 413);
    let form: FormData;
    try { form = await request.formData(); }
    catch { return failure("INVALID_UPLOAD", "CSV 파일을 multipart 형식으로 업로드해 주세요.", 400); }
    const files = form.getAll("file");
    const file = files[0];
    if (files.length !== 1 || !file || typeof file === "string") return failure("MISSING_FILE", "CSV 파일 한 개를 선택해 주세요.", 400);
    name = file.name;
    if (!name.toLowerCase().endsWith(".csv")) return failure("INVALID_EXTENSION", "CSV 파일만 업로드할 수 있습니다.", 400, name);
    if (file.size > MAX_BYTES) return failure("FILE_TOO_LARGE", "파일 크기는 200MB 이하여야 합니다.", 413, name);
    try {
      tempDir = await mkdtemp(path.join(options.tempRoot ?? tmpdir(), "csvi-"));
      await writeFile(path.join(tempDir, "input.csv"), Buffer.from(await file.arrayBuffer()));
    } catch { return failure("TEMP_WRITE_FAILED", "업로드 파일을 임시 저장하지 못했습니다.", 500, name); }

    const engine = options.enginePath ?? process.env.CSVI_ENGINE_PATH ?? path.resolve(process.cwd(), "../../engine/build/csvi");
    let stdout: string;
    let exitedWithError = false;
    try {
      ({ stdout } = await execFileAsync(engine, [path.join(tempDir, "input.csv")], {
        timeout: options.timeout ?? 30000, maxBuffer: 64 * 1024 * 1024, encoding: "utf8",
        env: { ...process.env, LC_ALL: "C" },
      }));
    } catch (error) {
      const e = error as NodeJS.ErrnoException & { killed?: boolean; signal?: string; stdout?: string };
      if (e.code === "ERR_CHILD_PROCESS_STDIO_MAXBUFFER") return failure("ENGINE_OUTPUT_TOO_LARGE", "분석 결과가 너무 큽니다. 더 작은 파일로 다시 시도해 주세요.", 413, name);
      if (e.killed && e.signal === "SIGTERM") return failure("ENGINE_TIMEOUT", "분석 시간이 초과됐습니다. 더 작은 파일로 다시 시도해 주세요.", 504, name);
      // CLI는 잘못된 CSV에 JSON 오류와 종료 코드 1을 반환합니다.
      if ((e.code as unknown) === 1 && typeof e.stdout === "string" && e.stdout.trim()) {
        stdout = e.stdout; exitedWithError = true;
      } else return failure("ENGINE_EXEC_FAILED", "분석 엔진을 실행하지 못했습니다. 서버의 엔진 빌드와 경로를 확인해 주세요.", 500, name);
    }
    let result: unknown;
    try { result = JSON.parse(stdout); }
    catch { return failure("INVALID_ENGINE_RESPONSE", "분석 엔진의 응답 형식이 올바르지 않습니다.", 502, name); }
    if (!validResult(result) || (exitedWithError && result.status !== "error")) return failure("INVALID_ENGINE_RESPONSE", "분석 엔진의 응답 형식이 올바르지 않습니다.", 502, name);
    result.file_name = name;
    const status = result.status === "success" ? 200 :
      ["OUT_OF_MEMORY", "FILE_READ_ERROR"].includes(result.error.code) ? 500 :
      ["FILE_TOO_LARGE", "TOO_MANY_CELLS"].includes(result.error.code) ? 413 : 422;
    return Response.json(result, { status });
  } catch {
    return failure("ANALYSIS_FAILED", "분석 중 오류가 발생했습니다. 다시 시도해 주세요.", 500, name);
  } finally {
    if (tempDir) await rm(tempDir, { recursive: true, force: true }).catch(() => {
      console.error("CSV 임시 파일 정리에 실패했습니다.");
    });
  }
}
