"""실제 CSV → CLI → JSON 회귀 검증. CSVI_BINARY로 sanitizer 바이너리도 검사합니다."""
import csv
import io
import json
import os
from pathlib import Path
import random
import subprocess
import tempfile

ENGINE = Path(__file__).resolve().parents[1]
BINARY = ENGINE / os.environ.get('CSVI_BINARY', 'build/csvi')

def run(data, code=None):
    with tempfile.TemporaryDirectory() as directory:
        path = Path(directory) / '한글 "sample.csv'
        path.write_bytes(data.encode() if isinstance(data, str) else data)
        result = subprocess.run([BINARY, path], capture_output=True, timeout=15)
    assert not result.stderr, result.stderr.decode(errors='replace')
    output = json.loads(result.stdout)
    assert output['schema_version'] == '1.1'
    assert output['file_name'] == path.name
    if code:
        assert result.returncode == 1 and output['status'] == 'error', output
        assert output['error']['code'] == code, output
    else:
        assert result.returncode == 0 and output['status'] == 'success', output
    return output

normal = run((ENGINE.parent / 'tests/normal.csv').read_bytes())
assert normal['summary']['row_count'] == 5
assert normal['columns'][3]['statistics'] == {'count': 5, 'mean': 84, 'min': 70, 'max': 95}
missing = run((ENGINE.parent / 'tests/missing_values.csv').read_bytes())
assert sum(c['missing_count'] for c in missing['columns']) == 3
dup = run((ENGINE.parent / 'tests/duplicates.csv').read_bytes())
assert dup['summary']['duplicate_row_count'] == 1
run((ENGINE.parent / 'tests/inconsistent_columns.csv').read_bytes(), 'INVALID_CSV')
run(b'', 'EMPTY_FILE')
quoted = run('\ufeff이름,설명,점수\r\n"가,나","첫 줄\r\n둘째 ""말""",1.5\r\n다,빈칸,\r\n')
assert quoted['summary']['row_count'] == 2
assert quoted['columns'][2]['data_type'] == 'float'
assert quoted['columns'][2]['statistics']['mean'] == 1.5
assert quoted['issues'][0]['row_indices'] == [1]
assert run('a,b\n')['summary']['row_count'] == 0
assert run('a,b')['summary']['row_count'] == 0
assert run('a,b\n1,')['columns'][1]['missing_count'] == 1
assert run('a\n\n')['columns'][0]['missing_count'] == 1
assert run('a\n""')['columns'][0]['missing_count'] == 1
for data in ['a,b\n1', 'a\n"abc', 'a\na"b', 'a\n"ab"x', 'a,b\n\n']:
    run(data, 'INVALID_CSV')
for data in ['\n', 'a,\n', '\ufeff']:
    run(data, 'MISSING_HEADER')
for data in [b'a\n\xff', b'a\n\xc0\xaf', b'a\n\xed\xa0\x80', b'a\n\xf4\x90\x80\x80', b'a\n\x00']:
    run(data, 'UNSUPPORTED_ENCODING')
types = run('int,float,mixed,blank\n1,2.5,3,\n-2,1e2,hello, \n')
assert [c['data_type'] for c in types['columns']] == ['integer', 'float', 'string', 'unknown']
assert run('a\nNaN\nInfinity\n')['columns'][0]['data_type'] == 'string'
assert run('a\n' + 'x' * 70000)['summary']['row_count'] == 1
# Python csv.writer로 생성한 인용/개행/중복 데이터와 원본 행을 대조합니다.
rng = random.Random(42)
rows = [[rng.choice(['한글', 'a,b', 'a"b', 'a\nb', '', ' ', '3']) for _ in range(3)] for _ in range(200)]
buf = io.StringIO(newline=''); writer = csv.writer(buf); writer.writerow(['a','b','c']); writer.writerows(rows)
output = run(buf.getvalue())
normalized = [tuple('' if not c.strip() else c for c in row) for row in rows]
seen = set(); expected = []
for i, row in enumerate(normalized):
    if row in seen: expected.append(i)
    seen.add(row)
assert output['summary']['row_count'] == len(rows)
assert output['summary']['duplicate_row_count'] == len(expected)
assert next(i for i in output['issues'] if i['type'] == 'duplicate_row')['row_indices'] == expected
# 이전 이중 행 비교로는 느렸던 고유 행 입력도 제한 시간 안에 분석됩니다.
large = run('id\n' + ''.join(f'{i}\n' for i in range(50000)))
assert large['summary']['duplicate_row_count'] == 0
assert large['columns'][0]['statistics']['mean'] == 24999.5
run('a\n' + '\n' * 1000000, 'TOO_MANY_CELLS')
missing_file = subprocess.run([BINARY, '/no-such-csvi-input.csv'], capture_output=True)
assert json.loads(missing_file.stdout)['error']['code'] == 'FILE_READ_ERROR'
print('PASS: CSV fixtures, quotes/newlines/BOM/UTF-8, types, errors, duplicates, 50k rows and cell limit')
