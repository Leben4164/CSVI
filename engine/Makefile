CC = cc
CPPFLAGS = -Iinclude
CFLAGS = -std=c11 -Wall -Wextra -Wpedantic -Werror -O2
LDLIBS = -lm

.PHONY: all test demo sanitize clean json-test integration-test
all: build/csvi

build:
	mkdir -p build

build/test_analysis: src/csvi_analysis.c src/csvi_json.c tests/test_analysis.c include/csvi_analysis.h | build
	$(CC) $(CPPFLAGS) $(CFLAGS) src/csvi_analysis.c src/csvi_json.c tests/test_analysis.c $(LDLIBS) -o $@

build/demo: src/csvi_analysis.c src/csvi_json.c examples/demo.c include/csvi_analysis.h | build
	$(CC) $(CPPFLAGS) $(CFLAGS) src/csvi_analysis.c src/csvi_json.c examples/demo.c $(LDLIBS) -o $@

test: build/test_analysis
	./build/test_analysis

demo: build/demo
	./build/demo

sanitize: | build
	$(CC) $(CPPFLAGS) -std=c11 -Wall -Wextra -Wpedantic -Werror -g -O1 -fsanitize=address,undefined -fno-omit-frame-pointer src/csvi_analysis.c src/csvi_json.c tests/test_analysis.c $(LDLIBS) -o build/test_sanitize
	./build/test_sanitize
	$(CC) $(CPPFLAGS) -std=c11 -Wall -Wextra -Wpedantic -Werror -g -O1 -fsanitize=address,undefined -fno-omit-frame-pointer $(CLI_SOURCES) $(LDLIBS) -o build/csvi_sanitize
	CSVI_BINARY=build/csvi_sanitize python3 tests/test_cli.py

clean:
	rm -f build/test_analysis build/demo build/test_sanitize build/csvi build/csvi_sanitize

json-test: build/demo
	python3 tests/test_json.py

CLI_SOURCES = main.c src/csvi_csv.c src/csvi_analysis.c src/csvi_json.c
build/csvi: $(CLI_SOURCES) include/csvi_csv.h include/csvi_analysis.h | build
	$(CC) $(CPPFLAGS) $(CFLAGS) $(CLI_SOURCES) $(LDLIBS) -o $@

integration-test: build/csvi
	python3 tests/test_cli.py
