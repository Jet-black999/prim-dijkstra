NODE = node
PYTHON = python3
PORT ?= 8001

.PHONY: all test check serve clean

all: test

test:
	$(NODE) --test tests/*.test.js

check:
	@for arquivo in $$(find frontend/js tests -name '*.js' -type f); do \
		$(NODE) --check "$$arquivo" || exit 1; \
	done

serve:
	$(PYTHON) -m http.server $(PORT) --directory frontend

clean:
	find . -name '*.log' -type f -delete
