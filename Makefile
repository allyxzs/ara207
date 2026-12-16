.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara207 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara207 demo

grafico:
	./bin/ara207 grafico > assets/grafico.svg

serve:
	./bin/ara207 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara207 grafico > /tmp/ara207-grafico-check.svg
	diff assets/grafico.svg /tmp/ara207-grafico-check.svg
	./bin/ara207 demo > /dev/null
	./bin/ara207 analisar exemplo/reuniao-exemplo.json > /dev/null

clean:
	rm -rf node_modules dist
