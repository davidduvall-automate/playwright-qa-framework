# Playwright QA Automation Framework

> **Modern Python + Playwright UI & REST API contract automation with Page Object Model, JSON Schema validation, self-contained HTML reports, and AI-assisted test planning**

This repository demonstrates a production-style QA automation architecture built around:
- **Self-contained full-stack test target** (`app/server.mjs`) — zero external service flakiness; `pytest` manages server startup/teardown automatically.
- **Playwright UI automation** (`tests/ui/`) using the **Page Object Model** (`pages/`), AAA step structure, and `data-testid` locators.
- **REST API contract validation** (`tests/api/`) enforcing HTTP semantics and **JSON Schema** conformance (`schemas/work_order.schema.json`).
- **AI-assisted test planning** (`.claude/agents/playwright-test-planner.md`) pairing Playwright MCP exploration with deterministic assertions.
- **GitHub Actions CI quality gate** (`.github/workflows/ci.yml`) running headless Chromium + API tests and archiving HTML reports and failure traces.

---

## Project Structure

```text
.
├── .claude/agents/playwright-test-planner.md   # AI test-planner agent prompt (Playwright MCP)
├── .github/workflows/ci.yml                    # CI pipeline with HTML report & trace artifacts
├── app/server.mjs                              # Zero-dependency Node.js portal + REST API
├── pages/work_orders_page.py                   # Page Object Model
├── schemas/work_order.schema.json              # API response JSON Schema contract
├── tests/
│   ├── conftest.py                             # Session-scoped local server lifecycle fixture
│   ├── api/test_work_orders_api.py             # API & schema contract tests
│   └── ui/test_work_orders_ui.py               # Playwright E2E UI tests
├── pytest.ini
├── requirements.txt
└── LICENSE
```

---

## Quick Start

```bash
git clone https://github.com/davidduvall-automate/playwright-qa-framework.git
cd playwright-qa-framework

python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python -m playwright install chromium

pytest --html=reports/report.html --self-contained-html
```

---

## License

MIT — see [`LICENSE`](LICENSE).
