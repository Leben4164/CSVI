# 데이터 품질 분석 및 기초 통계 모듈

Issue #1의 v1.1 피드백을 반영한 독립 C11 분석 모듈입니다.
파싱된 셀 배열과 이미 판별된 열 타입을 받아 통계와 문제 위치를 계산하고 주석 없는 JSON을 출력합니다.

CSV 파일을 읽는 CLI가 이 모듈에 연결되어 있습니다. UTF-8 CSV를 파싱하고 열 타입을
판별한 뒤 v1.1 JSON을 출력합니다. 웹의 `/api/analyze`가 CLI를 호출합니다.
JSON 및 입력 구조의 추가 변경은 팀원과 협의해 주세요.

## 실행

C11 컴파일러(Clang/GCC), Make가 필요합니다. Python 3는 JSON 검증에 사용합니다.
외부 C 라이브러리는 필요 없습니다.

```sh
cd engine
make           # build/csvi 실행 파일 빌드
./build/csvi ../tests/normal.csv
make test
make integration-test # 실제 CSV 파싱·타입·오류·대량 행 검증
make demo       # 하드코딩된 예제 데이터의 v1.1 JSON 출력
make sanitize   # AddressSanitizer + UndefinedBehaviorSanitizer
make json-test  # 실제 출력 JSON을 파싱하여 값·위치·개수 확인
```

`make demo`는 CSV 파일을 읽는 CLI가 아닙니다. JSON만 필요하면 `./build/demo`를 실행합니다.

## 파일

- `main.c`: CSV 파일 경로를 받는 CLI. 성공 시 종료 코드 0, 오류 시 JSON과 종료 코드 1
- `include/csvi_csv.h`, `src/csvi_csv.c`: UTF-8 CSV 파서와 타입 판별
- `include/csvi_analysis.h`: 입력 및 출력 구조체, 분석/해제/출력 함수
- `src/csvi_analysis.c`: 결측값, 중복, 유효 숫자 통계, issue 위치 수집
- `src/csvi_json.c`: 조장 수정안의 v1.1 JSON 형식 출력
- `examples/demo.c`: 파서가 제공할 입력을 흉내 낸 사용 예
- `examples/analysis_result.v1.1.json`: 데모의 실제 출력 예시
- `examples/analysis_error.v1.1.json`: 엔진 오류 응답 제안 예시
- `tests/`: C 경계 조건 테스트 및 실제 JSON 출력 검증

## 입력·메모리 계약

헤더를 제외한 셀 배열 `cells[행 * 열 수 + 열]`과 열별 타입을 전달합니다.
NULL이 아닌 셀은 유효한 NUL 종료 문자열이어야 합니다. 행별 셀 수는 파서가 검증합니다.
타입은 `CSVI_INTEGER`, `CSVI_FLOAT`, `CSVI_STRING`, `CSVI_UNKNOWN`입니다.
분석 함수는 타입을 추론하거나 입력 문자열을 수정/해제하지 않습니다.

단순 개수/통계만 필요하면 기존 `csvi_analyze()`에 호출자 소유 결과 배열을 전달합니다.
위치와 JSON까지 필요하면 다음 흐름을 사용합니다.

```c
CsviReport report = {0};
CsviStatus status = csvi_build_report(&table, &report);
if (status == CSVI_OK) {
    int result = csvi_report_json(stdout, &table, file_name, column_names, &report);
    /* result == -1이면 출력 실패 처리 */
    (void)result;
}
csvi_report_free(&report);
```

`csvi_build_report`는 열 결과, issue 목록 및 행 인덱스를 할당합니다.
실패하면 내부 할당을 정리합니다. 성공 후에는 반드시 `csvi_report_free()`를 호출하며,
이미 결과가 있는 report를 재사용할 때도 먼저 해제합니다.
JSON 출력에는 report 생성에 사용한 것과 동일한 table/열 순서를 전달해야 합니다.
입력 문자열은 UTF-8, 숫자 로케일은 C를 전제로 합니다.

## 피드백 반영 및 잠정 기준

- `schema_version`: `1.1`.
- `summary.issue_count`: **issues 배열 길이**. 문제가 있는 셀 수의 합이 아닙니다.
- `columns`: 모든 열을 원본 순서대로 출력하며 길이는 `column_count`와 같습니다.
- `row_indices`: **헤더를 제외한 데이터 행의 0 기반 인덱스**입니다.
  원본 파일의 물리적 줄 번호가 아닙니다. 따옴표 내부 줄바꿈이 있어도 데이터 행 기준입니다.
- `missing_value`: 열별 1개 issue, severity `warning`.
- `invalid_value`: 지정된 숫자 타입에 맞지 않는 비결측값을 열별 1개 issue로 묶고
  severity `error`로 표시합니다. 이 값은 결측값 수에 포함하지 않고 통계에서 제외합니다.
  타입 판별 담당자와 문법/판정 기준을 맞춰야 합니다.
- `duplicate_row`: 전체 테이블에 1개 issue, severity `warning`.
  `column_index`와 `column_name`은 `null`, `count`는 최초 행을 제외한 중복 행 수입니다.
- 각 issue의 `count`는 `row_indices` 길이와 일치하며 위치는 오름차순입니다.
- `status: success`는 분석 수행 성공입니다. 품질 issue에 severity `error`가 있어도
  분석 자체가 완료됐다면 최상위 `error`는 `null`입니다.
- `outlier`: 기준과 담당자가 정해지지 않아 아직 탐지하지 않습니다.
- `.jsonc`는 설명용이며 실제 출력에는 주석을 넣지 않습니다.

위 기준은 구현을 진행하기 위한 제안이며 팀의 최종 합의가 필요합니다.

## 계산 규칙

결측값은 NULL, 빈 문자열, ASCII 공백/탭/줄바꿈만 있는 값입니다.
문자열 `NA`와 `null`은 일반 값입니다. 비율은 0~1이며 행이 없으면 JSON `null`입니다.
중복은 모든 셀을 비교하며, 결측값 표현은 동일하게 취급하고 나머지는 정확히 문자열로 비교합니다.
따라서 `01`과 `1`, `a`와 ` a`는 서로 다릅니다. 중복 행은 통계에 포함합니다.

정수 열은 부호 있는 10진 정수, 실수 열은 소수점/지수 표기를 허용합니다.
NaN, Infinity, 16진수, 표현 범위 초과·미만 및 타입에 맞지 않는 값은 invalid입니다.
`statistics.count`는 유효한 숫자 수이며 평균/최솟값/최댓값도 이 값들로만 계산합니다.
숫자 열에 유효값이 없으면 count는 0, mean/min/max는 null입니다.
문자열/unknown 열은 statistics 전체가 null입니다.
double 계산이므로 매우 큰 정수에는 정밀도 손실이 가능합니다.

## 웹 오류와 엔진 오류 역할

웹 담당: 업로드 용량/확장자, 업로드·임시 저장 실패, 실행 실패/시간 초과.
엔진 CLI·파서: 파일 없음, 읽기 실패, 0바이트 파일, 인코딩/문법/헤더 오류.
분석 모듈: 잘못된 인자(`CSVI_INVALID_ARGUMENT`), 할당 실패(`CSVI_OUT_OF_MEMORY`).
CLI는 분석 메모리 오류를 `OUT_OF_MEMORY`, 입력 오류를 `INVALID_CSV`로 반환합니다.
오류 응답에도 `issues: []`를 포함합니다.
자료형 불일치는 실행 실패 대신 `issues[].type = invalid_value`에 기록합니다.
웹 오류 코드를 이 분석 모듈에서 생성하지 않습니다.

## CSV 및 타입 판별 규칙

- 쉼표 구분, UTF-8(선택적 BOM), LF/CRLF/CR 줄바꿈을 지원합니다.
- 첫 레코드는 헤더입니다. 비어 있는 열 이름은 오류이며, 헤더 자체가 없는지는 자동 추측하지 않습니다.
  동일한 열 이름은 허용하고 열 인덱스로 구분합니다.
- 큰따옴표 안의 쉼표·줄바꿈과 `""` 이스케이프를 지원합니다.
- 잘못 닫힌 따옴표, 닫는 따옴표 뒤 공백/문자, 다른 열 개수는 `INVALID_CSV`입니다.
- 빈 줄도 하나의 빈 필드를 가진 레코드입니다. 여러 열의 CSV 중간에 빈 줄이 있으면 열 수 오류입니다.
- 모든 비결측값이 정수이면 integer, 모두 숫자이고 실수가 섞이면 float,
  숫자가 아닌 값이 하나라도 있으면 string, 전부 결측값이면 unknown입니다.
  따라서 자동 판별에서는 혼합 열을 string으로 다룹니다. `invalid_value`는
  호출자가 숫자 타입을 명시한 분석 모듈 입력에서 발생할 수 있습니다.
- 파일 없음/읽기 실패는 `FILE_READ_ERROR`, 빈 파일은 `EMPTY_FILE`, 비어 있는 헤더는
  `MISSING_HEADER`, NUL/잘못된 UTF-8은 `UNSUPPORTED_ENCODING`으로 반환합니다.

## 크기와 실행 환경

- 파일당 최대 200MB, 헤더를 포함해 최대 1,000,000개 셀을 허용합니다.
  한도 초과는 `FILE_TOO_LARGE` 또는 `TOO_MANY_CELLS`입니다.
- 중복 검사는 해시 테이블을 사용하고 충돌 시 원본 셀을 비교합니다.
  일반적인 입력에서 전체 셀 수에 비례하며, 해시 충돌이 집중되면 최악 시간은 늘어납니다.
  중복 위치를 다시 찾기 위한 전체 행 쌍 비교는 하지 않습니다.
- 파일·셀 포인터·문제 위치를 메모리에 보관합니다. 실제 지원 크기는 서버 메모리에 따라 달라집니다.
- 웹은 30초 실행 제한과 64MB JSON 응답 버퍼 제한을 둡니다. 업로드 본문은 메모리에 읽으므로
  공개 배포 시 프록시의 본문 제한과 동시 실행 제한을 별도로 설정해야 합니다.
- macOS/Clang에서 검증했습니다. Linux/Windows에서는 별도 빌드·검증이 필요합니다.
- outlier 탐지 및 값 분포 히스토그램은 구현 범위에 포함되지 않습니다.
- JSON 논의: https://github.com/Leben4164/CSVI/issues/1

## 웹 애플리케이션과의 통합

웹 애플리케이션 (`web/csvi/`) 은 엔진을 다음 기본 경로를 사용합니다:

```
../../engine/build/csvi
```

환경 변수 `CSVI_ENGINE_PATH` 를 설정하여 엔진 경로를 변경할 수 있습니다:

```bash
export CSVI_ENGINE_PATH=/path/to/csvi
# Windows PowerShell
$env:CSVI_ENGINE_PATH="/path/to/csvi"
```
