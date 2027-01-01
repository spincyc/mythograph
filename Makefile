SHELL := /bin/bash
.SHELLFLAGS := -euo pipefail -c
.DEFAULT_GOAL := site
.DELETE_ON_ERROR:
# Low priority, so that a full run leaves the machine usable.
NODE ?= nice -n 10 node
PYTHON ?= python3
# Several suites each load the entire corpus or start Chromium. Keep their
# subprocesses bounded while Make also runs the independent sheet jobs.
TEST_JOBS ?= 3
STAGE ?= live
# The site shows the books in data/site.json. BOOKS=all builds the whole library.
BOOKS ?= site
export PYTHON STAGE BOOKS
SITE ?= _site
BUILD := .build
EMIT := $(NODE) tools/emit.js
ENGINE := $(wildcard engine/*.js engine/*.json engine/styles/*.json)
RENDER := $(wildcard atlas/render/*.js) atlas/cartography.js atlas/journeys.js
JS := $(RENDER) $(wildcard atlas/canvas/*.js atlas/reader/*.js)
CSS := $(wildcard atlas/*.css atlas/reader/*.css)
COMPILER := $(ENGINE) atlas/render/base.js atlas/render/timeline-layout.js tools/inventory.js data/selection-identity.json
BUILDER := tools/emit.js tools/build.js tools/data.js tools/site-books.js tools/editions.js tools/library.js tools/catalog-meta.js tools/web-artifacts.py tools/bible.js data/publication-dates.json
REGISTER := $(wildcard data/*.json data/works/*.json data/figures/*.json data/plates/*.json data/bible/*.json \
  docs/*.html studies/*/* atlas/bible/* assets/plates/* research/volume-review/*.json)
FONTS := $(wildcard assets/*.woff2) assets/OFL.txt
ASSETS := $(BUILD)/assets/app.min.js $(BUILD)/assets/app.min.css
DEPS := $(BUILD)/deps.mk
STAGE_STAMP := $(BUILD)/stage.stamp

ifneq ($(MAKECMDGOALS),clean)
STAGE_LIST := $(STAGE):$(BOOKS):$(sort $(wildcard data/*/STAGE))
$(shell mkdir -p $(BUILD) && tmp="$(STAGE_STAMP).tmp.$$$$" && printf '%s\n' '$(STAGE_LIST)' > "$$tmp" && (cmp -s "$$tmp" $(STAGE_STAMP) 2>/dev/null && rm -f "$$tmp" || mv "$$tmp" $(STAGE_STAMP)))
include $(DEPS)
endif

$(DEPS): $(STAGE_STAMP) data/collection.json data/site.json sources/registry.json tools/make-deps.js tools/site-books.js tools/editions.js $(ENGINE) $(wildcard data/*/STAGE data/*/map.json data/*/geography.json data/*/land.json)
	@mkdir -p $(@D)
	@tmp="$@.tmp.$$$$"; $(NODE) tools/make-deps.js > "$$tmp" && (cmp -s "$$tmp" $@ 2>/dev/null && rm -f "$$tmp" || mv "$$tmp" $@)

WORLDS := $(SHEETS:%=$(BUILD)/worlds/%.json)
# Keep the editable sheets available to the register, generators and tests.
# A site edition is compiled separately, including its thumbnails and offline reader.
EDITION_WORLDS := $(EDITION_SHEETS:%=$(BUILD)/editions/%.json)
site-world = $(BUILD)/$(if $(filter $(1),$(EDITION_SHEETS)),editions,worlds)/$(1).json
THUMBS := $(SITE_SHEETS:%=$(SITE)/thumbs/%.svg.json)
JSONS := $(SITE_SHEETS:%=$(SITE)/data/%.json)
TERRAIN := $(SITE_LAND_SHEETS:%=$(SITE)/relief/%.webp) $(SITE_LAND_SHEETS:%=$(SITE)/relief-hd/%.webp)
STATE := $(BUILD)/$(SITE)/site.json
INDEXES := $(addprefix $(SITE)/data/,manifest.json search.json links.json) $(STATE)
ifneq ($(wildcard $(STATE)),)
INDEXES += $(addprefix $(SITE)/,$(shell $(NODE) -p 'JSON.parse(require("fs").readFileSync("$(STATE)")).extras.join(" ")'))
endif
SHELL_FILES := $(addprefix $(SITE)/,index.html sw.js app.js app.css icon.svg favicon.svg favicon.ico apple-touch-icon.png icon-192.png icon-512.png og-image.png site.webmanifest manifest.webmanifest)
FONT_FILES := $(SITE)/fonts/fonts.css $(patsubst assets/%,$(SITE)/fonts/%,$(FONTS))
RASTER := tools/relief.py requirements-terrain.txt engine/relief.js
CHECKS := $(SHEETS:%=$(BUILD)/checks/%.ok)
EXAMPLES := $(shell find examples -type f ! -name atlas.html)
STATIC := atlas/index.html atlas/icon.svg atlas/symbols.svg

$(BUILD)/assets/app.min.js: $(JS) $(BUILDER)
	@$(EMIT) js $@
$(BUILD)/assets/app.min.css: $(CSS) $(BUILDER)
	@$(EMIT) css $@
$(FONT_FILES) &: $(FONTS) engine/assets.js $(BUILDER)
	@$(EMIT) fonts $(SITE)
$(BUILD)/worlds/%.json: $(COMPILER) tools/emit.js
	@$(EMIT) world $@ $*
SHEET_CHECKS := $(RENDER) $(COMPILER) $(BUILDER) $(FONTS) tools/check.js tools/export.js tools/review.js $(wildcard tools/review/*) $(wildcard tools/kit/*.js tools/kit/sheets/*.js) tools/tasks.js tools/type.js
$(BUILD)/checks/%.ok: $(BUILD)/worlds/%.json $(SHEET_CHECKS)
	@$(EMIT) check $@ $* $^ >/dev/null
ifneq ($(EDITION_WORLDS),)
$(EDITION_WORLDS) &: data/site.json sources/registry.json $(SHEET_CHECKS) tools/check-verdicts.js verdicts/rounds.jsonl $(EDITION_SHEETS:%=verdicts/%.json)
	@$(EMIT) editions
endif

# The terrain engine computes both WebP tiers together and verifies their
# content-addressed cache. Group the outputs so two jobs never render a pair.
define sheet
$(SITE)/thumbs/$(1).svg.json: $(call site-world,$(1)) $(RENDER) $(BUILDER) $(STAGE_STAMP) data/site.json
	@$$(EMIT) thumb $$@ $(1)
$(SITE)/data/$(1).json $(if $(filter $(1),$(LAND_SHEETS)),$(SITE)/relief/$(1).webp $(SITE)/relief-hd/$(1).webp) &: $(call site-world,$(1)) $(STAGE_STAMP) data/site.json $(BUILDER) $(if $(filter $(1),$(LAND_SHEETS)),$(RASTER) tools/site-relief.py)
	@$$(EMIT) sheet $$(SITE) $(1) $$(DEFAULT_LAYOUT)
endef
$(foreach id,$(SITE_SHEETS),$(eval $(call sheet,$(id))))

$(sort $(INDEXES)) &: $(JSONS) $(TERRAIN) $(THUMBS) $(REGISTER) $(BUILDER) $(FONTS) $(DEPS)
	@$(EMIT) indexes $(STATE) $(SITE)
$(SHELL_FILES) &: $(sort $(INDEXES)) $(ASSETS) $(FONT_FILES) $(STATIC) $(BUILDER)
	@$(EMIT) shell $(SITE) $(STATE)
$(SITE)/examples/index.html: $(ASSETS) $(EXAMPLES) $(STATIC) $(COMPILER) $(RASTER) $(FONTS)
	@$(EMIT) examples $(SITE)/examples

dist/mythograph-vector.html: $(BUILDER) $(COMPILER) $(ASSETS) $(STATIC) $(foreach id,$(SITE_SHEETS),$(call site-world,$(id))) $(STAGE_STAMP) $(REGISTER) $(FONTS)
	@$(EMIT) offline $@
dist/offline-%.html: $(STAGE_STAMP) data/site.json $(BUILDER) $(COMPILER) $(ASSETS) $(STATIC) $(FONTS) $(RASTER) data/citations.json data/collection.json
	@$(EMIT) offline $@ $(or $(IDS),$(error Unknown collection $*))
# The optional release packs must use the same reviewed sheets as the site.
$(foreach id,$(EDITION_SHEETS),$(eval dist/plates-$(id).tar.zst: $(BUILD)/editions/$(id).json))
dist/plates-%.tar.zst: export MYTHOGRAPH_RELEASE = 1
dist/plates-%.tar.zst: $(BUILD)/worlds/%.json data/site.json $(STAGE_STAMP) $(RASTER) $(RENDER) tools/package.sh tools/verify.py tools/world.py tools/export.js $(FONTS)
	@mkdir -p dist
	tools/package.sh --out .scratch/plates $*
	$(PYTHON) tools/verify.py --out .scratch/plates $*
	tar --format=gnu --sort=name --mtime=@0 --mode=u=rwX,go=rX --owner=0 --group=0 --numeric-owner \
	  -I "zstd -10 -T1 -q" -cf $@ -C .scratch/plates -- $*
	zstd -tq $@

# These load the whole library or start browsers. One runs at a time, at low priority, and
# none starts while agents are reading, judging or drawing, unless FORCE=1.
HEAVY := check check-sheets check-register review-library test browser-checks verify depth-audit merge-patches site budgets release-bundles plate-packs
ifneq ($(filter $(HEAVY),$(or $(MAKECMDGOALS),site)),)
ifeq ($(MAKELEVEL)$(FORCE),0)
ifeq ($(shell [ -f .build/research-until ] && [ "$$(cat .build/research-until)" -gt "$$(date +%s)" ] && echo yes),yes)
$(error Research is going on until $(shell date -d @$$(cat .build/research-until) +%H:%M) at the latest. Check only your own sheets now: node tools/check.js --id ID. FORCE=1 runs $(MAKECMDGOALS) anyway)
endif
endif
endif

.PHONY: status check check-sheets check-register check-sources check-fitness check-verdicts check-citations review-library test browser-checks verify tasks depth-audit merge-patches site budgets release-bundles plate-packs clean
status:
	@$(NODE) tools/status.js
# The suites load the whole corpus or start Chromium; under -j they must not
# compete with the sheet checks, so they start only once those have passed.
check: check-sheets check-register
	@$(MAKE) --no-print-directory test
check-sheets: $(CHECKS)
check-sources:
	$(NODE) tools/check-sources.js
check-register: $(WORLDS)
	$(EMIT) register
	$(NODE) tools/lint-canon.js
	$(NODE) tools/check-sources.js
	$(NODE) tools/check-fitness.js
	$(NODE) tools/check-ground.js
	$(NODE) tools/check-clock.js
	$(NODE) tools/check-journeys.js
	$(NODE) tools/check-verdicts.js --published
	$(NODE) tools/depth.js --check
	$(NODE) tools/check.js --spec examples/collection.json --engine examples/custom-engine
# Stages 4 to 6 of docs/algorithm.md for one group: make check-fitness GROUP=coldfire
check-fitness:
	$(NODE) tools/check-fitness.js --group $(or $(GROUP),$(error Name a group: make $@ GROUP=coldfire))
check-verdicts:
	$(NODE) tools/check-verdicts.js
check-citations:
	$(NODE) tools/cite-check.js --group $(or $(GROUP),$(error Name a group: make $@ GROUP=coldfire))
# How many faults of the full review each older sheet has. LOWER=1 writes down what has improved.
review-library:
	$(NODE) tools/review.js --library $(if $(LOWER),--lower)
test:
	$(NODE) --test --test-concurrency=$(TEST_JOBS) tests/*.test.js
# Expects an already built $(SITE) and standalone reader, so CI can run it on
# downloaded artifacts without rebuilding them.
# The two larger suites need the whole library: make browser-checks BOOKS=all SITE=.scratch/all
browser-checks:
ifeq ($(BOOKS),all)
	$(PYTHON) tests/browser_parity.py --site $(SITE)
	$(PYTHON) tests/works_browser.py --site $(SITE) --standalone dist/mythograph-vector.html
else
	$(PYTHON) tests/site_browser.py --site $(SITE) --standalone dist/mythograph-vector.html
	$(PYTHON) tests/browser_parity.py --canvas
endif
# Every gate the Pages workflow enforces before it deploys. A hand-picked subset
# of tests/ passes while CI fails, so run this in full before pushing to main.
verify: check
	@$(MAKE) --no-print-directory site budgets dist/mythograph-vector.html
	@$(MAKE) --no-print-directory browser-checks
tasks:
	$(NODE) tools/tasks.js
depth-audit:
	$(NODE) tools/depth.js $(if $(GROUP),--group $(GROUP))
merge-patches:
	$(NODE) tools/merge-patches.js
	$(MAKE) check
site: $(SHELL_FILES) $(SITE)/examples/index.html
budgets: site
	$(NODE) tools/check-budgets.js $(SITE)
release-bundles: dist/mythograph-vector.html $(COLLECTIONS:%=dist/offline-%.html)
plate-packs: $(SHEETS:%=dist/plates-%.tar.zst)
clean:
	rm -rf $(BUILD)/assets $(BUILD)/editions $(BUILD)/worlds $(BUILD)/checks $(DEPS) $(STAGE_STAMP) $(STATE) _site dist
