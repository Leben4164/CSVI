# Windows 환경에서 CSVI 엔진 컴파일하기

## 컴파일러 요구 사항

CSVI 엔진은 **C11** 표준에 따라 작성되어 있으며, 다음 컴파일러 중 하나를 사용할 수 있습니다:

- **GCC (MinGW-w64)** - 권장
- **Clang (LLVM)** - 권장
- **MSVC (Microsoft Visual C++)** - 지원 안됨 (Makefile 사용 불가)

---

## 설치 방법

### 방법 1: winget (권장)

Windows Package Manager 를 사용하세요:

```powershell
# MSYS2 와 GCC 설치
winget install msys2

# 또는 GCC 만 설치
winget install Microsoft.GCC

# Make 도 설치
winget install Make.Make
```

설치 후 확인:

```powershell
gcc --version
make --version
```

---

### 방법 2: Chocolatey

Chocolatey 를 사용 중이라면:

```powershell
choco install mingw make
```

---

### 방법 3: Visual Studio Build Tools

Visual Studio Build Tools 를 설치하면 GCC 와 Clang 도 포함됩니다:

1. [Visual Studio Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/) 다운로드
2. 설치 시 **"C++ x64/x84 Native Tools"** 선택
3. 추가 옵션: **"Windows 10/11 SDK"** 포함

---

### 방법 4: Scoop

Scoop 사용 중이라면:

```powershell
scoop install mingw64 make
```

---

## 환경 변수 설정

Windows 에서 엔진 경로를 환경 변수로 설정하려면:

```powershell
# PowerShell
$env:CSVI_ENGINE_PATH="D:/Leben/Documents/CSVI/engine/build/csvi"

# 또는 절대 경로로
$env:CSVI_ENGINE_PATH="C:/path/to/engine/build/csvi"
```

---

## 빌드 및 테스트

컴파일러가 설치된 후:

```bash
# 엔진 빌드
cd D:/Leben/Documents/CSVI
make -C engine

# 빌드 결과 확인
ls engine/build/

# 엔진 직접 실행
cd engine
./build/csvi ../tests/normal.csv

# 엔진 테스트
make test
make integration-test
```

---

## 문제 해결

### "gcc: command not found" 오류

GCC 가 PATH 에 포함되지 않은 경우:

```powershell
# MSYS2 설치 후
$env:PATH+=";C:/msys64/usr/bin"

# Chocolatey 설치 후
$env:PATH+=";C:/programdata/chocolatey/bin"
```

---

### "make: command not found" 오류

Make 가 설치되지 않았거나 PATH 에 포함되지 않은 경우:

```powershell
# winget 으로 설치
winget install Make.Make

# 또는 Chocolatey
choco install make
```

---

### AddressSanitizer 빌드

메모리 누수 검사를 위해:

```bash
make -C engine sanitize
```

---

## 참고

- 엔진은 외부 C 라이브러리를 사용하지 않습니다.
- Python 3 는 엔진의 JSON 검증에 필요합니다.
- 더 자세한 정보는 [README.md](README.md) 를 참조하세요.
