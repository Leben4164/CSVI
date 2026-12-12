# CSVI (CSV Visualizer)

**CSV vIsualizer** — 가벼운 CSV 데이터 프로파일링 및 품질 분석 도구
<center><img src="https://github.com/Leben4164/CSVI/blob/main/web/csvi/assets/logo.png?raw=true" width="400" height="300"></center>

CSVI 는 CSV 파일을 업로드하면 데이터의 구조와 품질을 자동으로 분석하고, 그 결과를 시각적으로 확인할 수 있도록 돕는 오픈소스 데이터 프로파일링 도구입니다.

데이터 분석이나 머신러닝 프로젝트를 시작하기 전, 데이터의 크기와 자료형, 결측값, 중복 데이터 및 기초 통계 등을 빠르게 파악하는 것을 목표로 합니다.

---

## 1. 프로젝트 소개 (Project Overview)

CSVI 는 단순한 CSV 뷰어가 아닌, 데이터 분석 전 단계에서 활용할 수 있는 데이터 탐색 및 품질 검사 도구입니다.

사용자는 CSV 파일을 입력하고, 분석 결과를 웹 대시보드에서 확인할 수 있습니다.

### 주요 목표

- CSV 데이터의 구조와 특성을 자동으로 파악합니다.
- 결측값 및 중복 데이터 등 데이터 품질 문제를 탐지합니다.
- 각 열의 기초 통계와 데이터 분포를 확인할 수 있습니다.
- 분석 결과를 직관적인 웹 인터페이스로 제공합니다.
- 분석 엔진을 독립적으로 구성하여 다른 프로그램에서도 재사용할 수 있도록 설계합니다.

---

## 2. 주요 기능 (Core Features)

| 기능 | 설명 |
|---|---|
| CSV Upload | CSV 파일 업로드 및 분석 |
| Data Overview | 전체 행과 열의 개수 확인 |
| Type Detection | 각 열의 데이터 타입 자동 판별 (integer, float, string, unknown) |
| Missing Values | 열별 결측값 개수 및 비율 분석 |
| Duplicate Detection | 중복 행 탐지 |
| Basic Statistics | 숫자 열의 평균, 최솟값, 최댓값 등 계산 |
| Issue Detection | 결측값, 유효하지 않은 값, 중복 행 등의 문제 탐지 |
| Data Visualization | 분석 결과를 웹 대시보드와 그래프로 시각화 |

---

## 3. 아키텍처 (Architecture)

CSVI 는 웹 애플리케이션과 데이터 분석 엔진을 분리한 구조로 설계되었습니다.

```
CSVI
│
├── web/
│   └── Next.js Application
│       ├── Frontend UI (React)
│       ├── API Route Handlers
│       └── C Engine Integration
│
└── engine/
    └── C Analysis Engine
        ├── CSV Parser (UTF-8, quoted fields)
        ├── Data Type Detection
        ├── Data Analyzer
        ├── Statistics
        └── JSON Output
```

### 동작 방식 (How It Works)

```
       User
        │
        ▼
  CSV File Upload
        │
        ▼
  Next.js Web Application
        │
        ▼
  C Analysis Engine
        │
        ▼
  JSON Analysis Result
        │
        ▼
  Web Dashboard
```

1. 사용자가 웹 인터페이스에서 CSV 파일을 업로드합니다.
2. Next.js Route Handler 가 파일을 전달받고 입력을 검증합니다.
3. 서버는 C 로 작성된 독립 실행형 분석 엔진을 실행합니다.
4. C 엔진은 CSV 데이터를 분석하고 JSON 형식으로 결과를 출력합니다.
5. Next.js 는 JSON 결과를 전달받아 웹 대시보드에 표시합니다.

---

## 4. 기술 스택 (Tech Stack)

| 영역 | 기술 |
|---|---|
| Frontend | Next.js (App Router), React 19 |
| Language | TypeScript / C11 |
| Styling | CSS, Ant Design |
| Backend | Next.js Route Handlers |
| Analysis Engine | C (외부 라이브러리 불필요) |
| Communication | CLI + JSON (v1.1) |
| Visualization | Ant Design 표·통계 카드·비율 막대 |
| Version Control | Git / GitHub |
| Build Tools | Make, npm |

---

## 5. 프로젝트 구조 (Project Structure)

```
CSVI/
├── README.md                    # 이 파일
├── LICENSE                      # MIT 라이선스
├── engine/                      # C 분석 엔진
│   ├── Makefile                 # 빌드 스크립트
│   ├── README.md               # 엔진 문서
│   ├── main.c                   # CLI 메인
│   ├── src/
│   │   ├── csvi_csv.c          # CSV 파서
│   │   ├── csvi_analysis.c     # 분석 로직
│   │   └── csvi_json.c         # JSON 출력
│   ├── include/
│   │   ├── csvi_csv.h          # 파서 헤더
│   │   └── csvi_analysis.h     # 분석 헤더
│   ├── examples/                # 예제 코드
│   └── tests/                   # C 엔진 테스트
├── web/
│   └── csvi/                    # 웹 애플리케이션
│       ├── src/
│       │   ├── app/            # Next.js 앱
│       │   │   ├── page.tsx    # 메인 페이지
│       │   │   ├── analyze/    # 분석 결과 페이지
│       │   │   └── api/        # API handlers
│       │   ├── lib/            # 유틸리티
│       │   ├── types/          # TypeScript 타입
│       │   └── components/     # React 컴포넌트
│       ├── assets/             # 정적 파일
│       ├── tests/              # 웹 테스트
│       └── package.json        # Node.js 의존성
└── tests/                      # 통합 테스트용 CSV 데이터
    ├── README.md
    ├── normal.csv              # 정상 CSV
    ├── missing_values.csv      # 결측치 있는 CSV
    ├── duplicates.csv          # 중복 행 있는 CSV
    └── inconsistent_columns.csv # 열 수 불일치 CSV
```

---

## 6. 설치 (Installation)

### 요구 사항

#### Windows 환경

Windows 환경 (MINGW64, WSL 등) 에서는 먼저 C 컴파일러와 Make 를 설치해야 합니다:

```bash
# winget 으로 설치 (권장)
winget install msys2
# 또는
winget install Microsoft.GCC

# choco 사용 중이면
choco install mingw make
```

#### Linux/macOS 환경

```bash
# Ubuntu/Debian
sudo apt-get update && sudo apt-get install -y build-essential

# macOS
brew install make gcc
```

### 요구 사항 (컴파일러 설치 후)

- C11 컴파일러 (Clang 또는 GCC)
- Make
- Node.js 24 LTS
- npm
- Python 3 (엔진 회귀 테스트용)

### 설치 및 빌드

저장소 클론:

```bash
git clone https://github.com/Leben4164/CSVI.git
cd CSVI
```

#### C 엔진 빌드

```bash
make -C engine
# 또는
make -C engine sanitize    # AddressSanitizer + UBSan
```

빌드 결과물: `engine/build/csvi`

### 엔진 경로 설정

웹 애플리케이션은 다음 순서로 엔진 경로를 찾습니다:

1. `options.enginePath` 파라미터 (가장 우선)
2. 환경 변수 `CSVI_ENGINE_PATH`
3. 기본값: `../../engine/build/csvi` (프로젝트 루트 기준)

Windows 에서 엔진 경로를 설정하려면:

```powershell
$env:CSVI_ENGINE_PATH="D:/Leben/Documents/CSVI/engine/build/csvi"
```

Linux/macOS:

```bash
export CSVI_ENGINE_PATH="/path/to/engine/build/csvi"
```

#### 웹 애플리케이션 빌드

```bash
cd web/csvi
npm ci
```

---

## 7. 사용 방법 (Usage)

### 개발 서버 시작

```bash
cd web/csvi
npm run dev
```

브라우저에서 `http://localhost:3000`을 열고 CSV 파일을 업로드하면 다음 정보를 확인할 수 있습니다:

- 행·열 수
- 열 타입 (integer, float, string, unknown)
- 결측 비율 막대
- 중복 행
- 숫자 통계 (평균, 최솟값, 최댓값)
- 문제 행 위치

### 테스트 데이터

```bash
cd web/csvi
npm test
```

### 정적 파일 빌드

```bash
cd web/csvi
npm run build
npm start
```

### C 엔진 직접 실행

```bash
make -C engine
cd engine
./build/csvi ../tests/normal.csv
```

JSON 출력 예시:

```json
{
  "schema_version": "1.1",
  "status": "success",
  "file_name": "normal.csv",
  "summary": {
    "row_count": 5,
    "column_count": 4,
    "duplicate_row_count": 0,
    "duplicate_row_ratio": null,
    "issue_count": 0
  },
  "columns": [
    {
      "index": 0,
      "name": "ID",
      "data_type": "integer",
      "missing_count": 0,
      "missing_ratio": null,
      "statistics": {
        "count": 5,
        "mean": 2025.0,
        "min": 2025,
        "max": 2025
      }
    },
    ...
  ],
  "issues": []
}
```

### 환경 변수

`CSVI_ENGINE_PATH` : 분석 엔진의 절대 경로 (기본값: `../../engine/build/csvi`)

Windows 에서 엔진 경로를 설정하려면:

```powershell
# 프로젝트 루트 기준 상대 경로
$env:CSVI_ENGINE_PATH="..\engine\build\csvi"

# 또는 절대 경로
$env:CSVI_ENGINE_PATH="D:\Leben\Documents\CSVI\engine\build\csvi"
```

Linux/macOS:

```bash
export CSVI_ENGINE_PATH="..\engine\build\csvi"
# 또는 절대 경로
export CSVI_ENGINE_PATH="/path/to/engine/build/csvi"
```

## 8. 입력 사양 (Input Specifications)

### 지원 형식

- UTF-8 CSV (쉼표 구분)
- 선택적 BOM (`\xef\xbb\xbf`)
- LF/CRLF/CR 줄바꿈
- 큰따옴표로 감싸진 필드 (쉼표/줄바꿈 포함)
- 첫 행은 헤더로 간주

### 제한 사항

- 파일 크기: 최대 200MB
- 셀 수: 헤더 포함 최대 1,000,000 개
- 인코딩: UTF-8만 지원 (NUL 문자 불가)
- 모든 비결측값이 정수이면 `integer`, 모두 숫자이고 실수가 섞이면 `float`, 숫자가 아닌 값이 하나라도 있으면 `string`, 전부 결측값이면 `unknown`

### 오류 처리

- 파일 없음/읽기 실패: `FILE_READ_ERROR`
- 빈 파일: `EMPTY_FILE`
- 비어 있는 헤더: `MISSING_HEADER`
- NUL/잘못된 UTF-8: `UNSUPPORTED_ENCODING`
- 파일 크기가 200MB 초과: `FILE_TOO_LARGE`
- 셀 수 100 만 개 초과: `TOO_MANY_CELLS`

---

## 9. 출력 형식 (Output Format)

### v1.1 JSON 스키마

엔진 출력은 다음 구조를 따릅니다:

```typescript
interface AnalysisResult {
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
    statistics: {
      count: number;
      mean: number | null;
      min: number | null;
      max: number | null;
    } | null;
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
```

#### 주요 필드 설명

| 필드 | 설명 |
|---|---|
| `schema_version` | API 스키마 버전 (현재 "1.1") |
| `status` | `"success"` 또는 `"error"` |
| `file_name` | 분석한 파일 이름 |
| `summary.row_count` | 데이터 행 수 (헤더 제외) |
| `summary.column_count` | 열 수 |
| `summary.duplicate_row_count` | 중복 행 개수 |
| `summary.duplicate_row_ratio` | 중복 행 비율 (행이 없으면 null) |
| `summary.issue_count` | 전체 이슈 개수 |
| `columns[].data_type` | 열 타입: `unknown`/`string`/`integer`/`float` |
| `columns[].missing_count` | 결측값 개수 |
| `columns[].missing_ratio` | 결측 비율 (행이 없으면 null) |
| `columns[].statistics.count` | 유효한 숫자 개수 |
| `columns[].statistics.mean` | 평균 (숫자가 없으면 null) |
| `columns[].statistics.min` | 최솟값 (숫자가 없으면 null) |
| `columns[].statistics.max` | 최댓값 (숫자가 없으면 null) |
| `issues[].type` | 이슈 유형: `missing_value`/`invalid_value`/`duplicate_row` |
| `issues[].severity` | 위험도: `warning`/`error` |
| `issues[].row_indices` | 이슈가 발생한 행 인덱스 (0 기반) |

---

## 10. 기여 (Contributing)

CSVI 는 GitHub 를 활용한 협업 기반 오픈소스 프로젝트입니다.

### 주요 협업 방식

- **Issues**: 기능 제안 및 버그 보고
- **Projects**: 작업 일정과 진행 상황 관리
- **Pull Requests**: 코드 변경 사항 검토 및 병합
- **Code Review**: 코드 품질과 구조 개선

### 개발 가이드라인

1. 각 영역은 독립적으로 개발할 수 있습니다:
   - `engine/`: C 엔진 개발 및 테스트
   - `web/csvi/`: 웹 애플리케이션 개발

2. 공통 인터페이스는 JSON 데이터 규격입니다:
   - 엔진 출력 형식은 `v1.1` 스키마를 따릅니다.
   - 웹은 엔진 출력을 파싱하여 UI 에 표시합니다.

3. 테스트:
   - 엔진: `make test`, `make integration-test`, `make json-test`
   - 웹: `npm test`, `npm run lint`, `npm run build`

---

## 11. 라이선스 (License)

This project is licensed under the MIT License.

```
MIT License

Copyright (c) 2026 Leben4164

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, subject to the conditions in LICENSE.
```

라이선스 파일은 프로젝트 저장소의 `LICENSE` 를 참고하세요.

---

## 12. 참고 (References)

- [engine/README.md](engine/README.md) — C 엔진 상세 문서
- [engine/Makefile](engine/Makefile) — 빌드 명령어
- [web/csvi/package.json](web/csvi/package.json) — 웹 애플리케이션 의존성
