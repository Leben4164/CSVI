import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { analyze } from "../src/lib/analyze.ts";

const enginePath = fileURLToPath(new URL("../../../engine/build/csvi", import.meta.url));
function upload(content = "name,score\na,10\nb,20\n", name = "sample.csv") {
  const form = new FormData();
  form.append("file", new File([content], name));
  return new Request("http://localhost/api/analyze", { method: "POST", body: form });
}
async function check(request, expectedStatus, expectedCode, options = {}) {
  const tempRoot = await mkdtemp(path.join(tmpdir(), "csvi-api-test-"));
  try {
    const response = await analyze(request, { enginePath, tempRoot, ...options });
    const body = await response.json();
    assert.equal(response.status, expectedStatus, JSON.stringify(body));
    assert.equal(body.schema_version, "1.1");
    if (expectedCode) assert.equal(body.error.code, expectedCode);
    assert.deepEqual(await readdir(tempRoot), [], "임시 업로드가 정리되어야 함");
    return body;
  } finally { await rm(tempRoot, { recursive: true, force: true }); }
}

test("실제 엔진의 결과와 원래 파일명을 반환", async () => {
  const result = await check(upload(undefined, "한글 이름.csv"), 200);
  assert.equal(result.file_name, "한글 이름.csv");
  assert.equal(result.summary.row_count, 2);
  assert.equal(result.columns[1].statistics.mean, 15);
});
test("동시에 보낸 업로드는 서로 섞이지 않음", async () => {
  const [a, b] = await Promise.all([check(upload("v\n1\n"), 200), check(upload("v\n9\n"), 200)]);
  assert.equal(a.columns[0].statistics.mean, 1);
  assert.equal(b.columns[0].statistics.mean, 9);
});
test("엔진의 잘못된 CSV 및 빈 파일 오류를 보존", async () => {
  await check(upload("a,b\n1\n"), 422, "INVALID_CSV");
  await check(upload(""), 422, "EMPTY_FILE");
  await check(upload(new Uint8Array([0xff])), 422, "UNSUPPORTED_ENCODING");
});
test("파일 누락, 잘못된 확장자, 잘못된 multipart, 용량을 검증", async () => {
  await check(new Request("http://localhost", { method: "POST", body: new FormData() }), 400, "MISSING_FILE");
  await check(upload("a", "test.txt"), 400, "INVALID_EXTENSION");
  await check(new Request("http://localhost", { method: "POST", body: "bad" }), 400, "INVALID_UPLOAD");
  await check(new Request("http://localhost", { method: "POST", headers: { "content-length": String(202 * 1024 * 1024) }, body: "" }), 413, "FILE_TOO_LARGE");
  const form = new FormData(); form.append("file", new File(["a"], "a.csv")); form.append("file", new File(["b"], "b.csv"));
  await check(new Request("http://localhost", { method: "POST", body: form }), 400, "MISSING_FILE");
});
test("실행 파일이 없으면 서버 오류와 정리", async () => {
  await check(upload(), 500, "ENGINE_EXEC_FAILED", { enginePath: "/nonexistent/csvi" });
});
test("임시 저장 실패도 JSON으로 반환", async () => {
  const response = await analyze(upload(), { enginePath, tempRoot: "/nonexistent/csvi-dir" });
  assert.equal(response.status, 500);
  assert.equal((await response.json()).error.code, "TEMP_WRITE_FAILED");
});
test("잘못된 엔진 응답·구버전·시간 초과를 구분", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "csvi-fake-engine-"));
  try {
    const fake = path.join(dir, "engine");
    for (const content of ["console.log('not json')", "console.log(JSON.stringify({schema_version:'1.0',status:'success'}))", "console.log('{}'); process.exit(1)"] ) {
      await writeFile(fake, `#!${process.execPath}\n${content}\n`, { mode: 0o755 });
      await check(upload(), 502, "INVALID_ENGINE_RESPONSE", { enginePath: fake });
    }
    await writeFile(fake, `#!${process.execPath}\nprocess.kill(process.pid, 'SIGTERM');\n`, { mode: 0o755 });
    await check(upload(), 500, "ENGINE_EXEC_FAILED", { enginePath: fake });
    await writeFile(fake, `#!${process.execPath}\nsetTimeout(() => {}, 10000);\n`, { mode: 0o755 });
    await check(upload(), 504, "ENGINE_TIMEOUT", { enginePath: fake, timeout: 100 });
  } finally { await rm(dir, { recursive: true, force: true }); }
});
