CC = gcc
CFLAGS = -std=c11 -Wall -Wextra -Wpedantic
DEBUG_FLAGS = -g -O0 -fsanitize=address,undefined,leak -fno-omit-frame-pointer

TARGET = prim
DEBUG_TARGET = prim_debug
TEST_TARGET = testes
TEST_DEBUG_TARGET = testes_debug

APP_OBJS = main.o grafo.o prim.o
TEST_OBJS = testes.o grafo.o prim.o
ANALYZE_OBJS = /tmp/projeto_prim_v1_main_analyze.o \
	/tmp/projeto_prim_v1_testes_analyze.o \
	/tmp/projeto_prim_v1_grafo_analyze.o \
	/tmp/projeto_prim_v1_prim_analyze.o

.PHONY: all run debug run-debug test test-debug analyze check clean

all: $(TARGET)

$(TARGET): $(APP_OBJS)
	$(CC) $(CFLAGS) -o $(TARGET) $(APP_OBJS)

$(TEST_TARGET): $(TEST_OBJS)
	$(CC) $(CFLAGS) -o $(TEST_TARGET) $(TEST_OBJS)

main.o: main.c grafo.h prim.h
	$(CC) $(CFLAGS) -c main.c

testes.o: testes.c grafo.h prim.h
	$(CC) $(CFLAGS) -c testes.c

grafo.o: grafo.c grafo.h
	$(CC) $(CFLAGS) -c grafo.c

prim.o: prim.c prim.h grafo.h
	$(CC) $(CFLAGS) -c prim.c

run: $(TARGET)
	./$(TARGET)

debug:
	$(CC) $(CFLAGS) $(DEBUG_FLAGS) -o $(DEBUG_TARGET) main.c grafo.c prim.c

run-debug: debug
	./$(DEBUG_TARGET)

test: $(TEST_TARGET)
	./$(TEST_TARGET)

test-debug:
	$(CC) $(CFLAGS) $(DEBUG_FLAGS) -o $(TEST_DEBUG_TARGET) \
		testes.c grafo.c prim.c
	./$(TEST_DEBUG_TARGET)

analyze:
	$(CC) $(CFLAGS) -fanalyzer -c main.c -o /tmp/projeto_prim_v1_main_analyze.o
	$(CC) $(CFLAGS) -fanalyzer -c testes.c -o /tmp/projeto_prim_v1_testes_analyze.o
	$(CC) $(CFLAGS) -fanalyzer -c grafo.c -o /tmp/projeto_prim_v1_grafo_analyze.o
	$(CC) $(CFLAGS) -fanalyzer -c prim.c -o /tmp/projeto_prim_v1_prim_analyze.o

check: all test analyze

clean:
	rm -f $(TARGET) $(DEBUG_TARGET) $(TEST_TARGET) $(TEST_DEBUG_TARGET) \
		$(APP_OBJS) testes.o $(ANALYZE_OBJS)
