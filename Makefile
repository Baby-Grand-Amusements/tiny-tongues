.PHONY: site test
site:
	python3 site/build.py

test:
	@for d in entries/*/; do python3 kit/weigh.py $$d || exit 1; done
	node site/test.cjs
