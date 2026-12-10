#ifndef CSVI_CSV_H
#define CSVI_CSV_H
#include "csvi_analysis.h"

/* 파서가 문자열·셀·타입을 소유합니다. 분석 결과 사용 후 해제합니다. */
typedef struct {
    char *buffer;
    char **fields;
    CsviType *types;
    CsviTable table;
} CsviCsv;
const char *csvi_csv_load(const char *path, CsviCsv *csv);
void csvi_csv_free(CsviCsv *csv);
#endif
