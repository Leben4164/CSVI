#include "csvi_csv.h"
#include <stdint.h>
#include <stdlib.h>
#include <string.h>

#define MAX_BYTES (200u * 1024u * 1024u)
#define MAX_CELLS 1000000u

/* NUL, 잘못된 UTF-8, UTF-16/32 입력을 거절합니다. */
static bool utf8(const unsigned char *p, size_t n)
{
    for (size_t i = 0; i < n;) {
        unsigned char c = p[i++];
        if (!c) return false;
        if (c < 0x80) continue;
        size_t extra;
        uint32_t cp, minimum;
        if (c >= 0xc2 && c <= 0xdf) { extra = 1; cp = c & 31; minimum = 0x80; }
        else if (c >= 0xe0 && c <= 0xef) { extra = 2; cp = c & 15; minimum = 0x800; }
        else if (c >= 0xf0 && c <= 0xf4) { extra = 3; cp = c & 7; minimum = 0x10000; }
        else return false;
        if (extra > n - i) return false;
        while (extra--) {
            c = p[i++];
            if ((c & 0xc0) != 0x80) return false;
            cp = (cp << 6) | (c & 63);
        }
        if (cp < minimum || cp > 0x10ffff || (cp >= 0xd800 && cp <= 0xdfff)) return false;
    }
    return true;
}

void csvi_csv_free(CsviCsv *csv)
{
    if (!csv) return;
    free(csv->buffer); free(csv->fields); free(csv->types);
    *csv = (CsviCsv){0};
}

const char *csvi_csv_load(const char *path, CsviCsv *csv)
{
    *csv = (CsviCsv){0};
    const char *error = "INVALID_CSV";
    FILE *file = fopen(path, "rb");
    if (!file) return "FILE_READ_ERROR";
    if (fseek(file, 0, SEEK_END) != 0) { fclose(file); return "FILE_READ_ERROR"; }
    long length = ftell(file);
    if (length < 0 || fseek(file, 0, SEEK_SET) != 0) { fclose(file); return "FILE_READ_ERROR"; }
    if (length == 0) { fclose(file); return "EMPTY_FILE"; }
    if ((unsigned long)length > MAX_BYTES) { fclose(file); return "FILE_TOO_LARGE"; }
    size_t n = (size_t)length;
    csv->buffer = malloc(n + 1);
    if (!csv->buffer) { fclose(file); return "OUT_OF_MEMORY"; }
    size_t got = fread(csv->buffer, 1, n, file);
    bool read_error = ferror(file) != 0;
    fclose(file);
    if (got != n || read_error) { error = "FILE_READ_ERROR"; goto fail; }
    csv->buffer[n] = '\0';
    if (!utf8((unsigned char *)csv->buffer, n)) { error = "UNSUPPORTED_ENCODING"; goto fail; }
    size_t start = n >= 3 && memcmp(csv->buffer, "\xef\xbb\xbf", 3) == 0 ? 3 : 0;
    if (start == n) { error = "MISSING_HEADER"; goto fail; }
    size_t capacity = 128, count = 0, width = 0, rows = 0, row_start = 0;
    csv->fields = malloc(capacity * sizeof *csv->fields);
    if (!csv->fields) { error = "OUT_OF_MEMORY"; goto fail; }
    char *out = csv->buffer + start, *cell = out;
    /* 0: 시작, 1: 비인용 필드, 2: 인용 필드, 3: 닫는 따옴표 이후 */
    int state = 0;
    for (size_t i = start; i <= n; ++i) {
        bool end = i == n;
        char c = end ? '\0' : csv->buffer[i];
        if (state == 2) {
            if (end) goto fail;
            if (c == '"') state = 3;
            else *out++ = c;
            continue;
        }
        if (state == 3 && c == '"') { *out++ = '"'; state = 2; continue; }
        if (c == ',' || c == '\n' || c == '\r' || end) {
            /* 마지막 줄바꿈 뒤에는 빈 행을 추가하지 않습니다. */
            if (end && state == 0 && cell == out && count == row_start) break;
            bool crlf = c == '\r' && i + 1 < n && csv->buffer[i + 1] == '\n';
            *out++ = '\0';
            if (count == MAX_CELLS) { error = "TOO_MANY_CELLS"; goto fail; }
            if (count == capacity) {
                capacity *= 2;
                char **grown = realloc(csv->fields, capacity * sizeof *grown);
                if (!grown) { error = "OUT_OF_MEMORY"; goto fail; }
                csv->fields = grown;
            }
            csv->fields[count++] = cell;
            cell = out; state = 0;
            if (c != ',') {
                size_t fields = count - row_start;
                if (!width) {
                    width = fields;
                    for (size_t col = 0; col < width; ++col)
                        if (csvi_is_missing(csv->fields[col])) { error = "MISSING_HEADER"; goto fail; }
                } else {
                    if (fields != width) goto fail;
                    ++rows;
                }
                row_start = count;
                if (crlf) ++i;
            }
            continue;
        }
        if (state == 3) goto fail;
        if (c == '"') {
            if (state != 0) goto fail;
            state = 2;
        } else { *out++ = c; state = 1; }
    }
    if (!width) { error = "MISSING_HEADER"; goto fail; }
    csv->types = calloc(width, sizeof *csv->types);
    if (!csv->types) { error = "OUT_OF_MEMORY"; goto fail; }
    for (size_t col = 0; col < width; ++col) {
        CsviType type = CSVI_UNKNOWN;
        for (size_t row = 0; row < rows; ++row) {
            const char *value = csv->fields[width + row * width + col];
            if (csvi_is_missing(value)) continue;
            double number;
            CsviType item = csvi_parse_number(value, CSVI_INTEGER, &number) ? CSVI_INTEGER :
                csvi_parse_number(value, CSVI_FLOAT, &number) ? CSVI_FLOAT : CSVI_STRING;
            if (item == CSVI_STRING) { type = CSVI_STRING; break; }
            if (item > type) type = item;
        }
        csv->types[col] = type;
    }
    csv->table = (CsviTable){.row_count = rows, .column_count = width,
        .cells = (const char *const *)(csv->fields + width), .types = csv->types};
    return NULL;
fail:
    csvi_csv_free(csv);
    return error;
}
