#include "csvi_csv.h"
#include <string.h>

static void json_string(const char *s)
{
    if (!s) { fputs("null", stdout); return; }
    putchar('"');
    for (; *s; ++s) {
        unsigned char c = (unsigned char)*s;
        if (c == '"' || c == '\\') { putchar('\\'); putchar(c); }
        else if (c < 32) printf("\\u%04x", c);
        else putchar(c);
    }
    putchar('"');
}

static int error_json(const char *file, const char *code)
{
    const char *message = "CSV 파일 형식과 열 개수를 확인해 주세요.";
    if (!strcmp(code, "EMPTY_FILE")) message = "CSV 파일이 비어 있습니다.";
    else if (!strcmp(code, "MISSING_HEADER")) message = "첫 행에 비어 있지 않은 열 이름이 필요합니다.";
    else if (!strcmp(code, "UNSUPPORTED_ENCODING")) message = "UTF-8 CSV 파일만 지원합니다. 인코딩과 NUL 문자를 확인해 주세요.";
    else if (!strcmp(code, "FILE_READ_ERROR")) message = "CSV 파일을 읽을 수 없습니다.";
    else if (!strcmp(code, "FILE_TOO_LARGE")) message = "파일 크기는 200MB 이하여야 합니다.";
    else if (!strcmp(code, "TOO_MANY_CELLS")) message = "헤더를 포함해 최대 1,000,000개 셀까지 분석할 수 있습니다.";
    else if (!strcmp(code, "OUT_OF_MEMORY")) message = "분석에 필요한 메모리가 부족합니다.";
    else if (!strcmp(code, "MISSING_ARGUMENT")) message = "CSV 파일 경로가 필요합니다.";
    fputs("{\"schema_version\":\"1.1\",\"status\":\"error\",\"file_name\":", stdout);
    json_string(file);
    fputs(",\"summary\":null,\"columns\":[],\"issues\":[],\"error\":{\"code\":", stdout);
    json_string(code); fputs(",\"message\":", stdout); json_string(message); fputs("}}\n", stdout);
    return 1;
}

int main(int argc, char **argv)
{
    if (argc != 2) return error_json(NULL, "MISSING_ARGUMENT");
    const char *name = argv[1];
    for (const char *p = argv[1]; *p; ++p)
        if (*p == '/' || *p == '\\') name = p + 1;
    CsviCsv csv = {0};
    const char *error = csvi_csv_load(argv[1], &csv);
    if (error) return error_json(name, error);
    CsviReport report = {0};
    CsviStatus status = csvi_build_report(&csv.table, &report);
    int result;
    if (status != CSVI_OK) result = error_json(name, status == CSVI_OUT_OF_MEMORY ? "OUT_OF_MEMORY" : "INVALID_CSV");
    else result = csvi_report_json(stdout, &csv.table, name, (const char *const *)csv.fields, &report) != 0;
    csvi_report_free(&report);
    csvi_csv_free(&csv);
    return result;
}
