"""API contract and JSON Schema validation tests."""

import json
from pathlib import Path

import jsonschema
import requests

SCHEMA_PATH = Path(__file__).resolve().parents[2] / "schemas" / "work_order.schema.json"
WORK_ORDER_SCHEMA = json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))


def test_health_endpoint_returns_ok(base_url: str) -> None:
    resp = requests.get(f"{base_url}/api/health", timeout=5)
    assert resp.status_code == 200
    body = resp.json()
    assert body["status"] == "ok"
    assert body["count"] >= 2


def test_list_work_orders_matches_contract_schema(base_url: str) -> None:
    resp = requests.get(f"{base_url}/api/work-orders", timeout=5)
    assert resp.status_code == 200
    items = resp.json()["items"]
    assert len(items) >= 2
    for item in items:
        jsonschema.validate(instance=item, schema=WORK_ORDER_SCHEMA)


def test_create_work_order_rejects_short_title(base_url: str) -> None:
    resp = requests.post(
        f"{base_url}/api/work-orders",
        json={"title": "ab", "category": "Roofing", "priority": "Major"},
        timeout=5,
    )
    assert resp.status_code == 400
    assert "at least 3 characters" in resp.json()["error"]


def test_create_and_update_work_order_lifecycle(base_url: str) -> None:
    create_resp = requests.post(
        f"{base_url}/api/work-orders",
        json={"title": "Seal skylight flashing", "category": "Roofing", "priority": "Critical"},
        timeout=5,
    )
    assert create_resp.status_code == 201
    created = create_resp.json()
    jsonschema.validate(instance=created, schema=WORK_ORDER_SCHEMA)
    assert created["status"] == "Open"

    patch_resp = requests.patch(
        f"{base_url}/api/work-orders/{created['id']}",
        json={"status": "In Progress"},
        timeout=5,
    )
    assert patch_resp.status_code == 200
    assert patch_resp.json()["status"] == "In Progress"


def test_patch_unknown_work_order_returns_404(base_url: str) -> None:
    resp = requests.patch(
        f"{base_url}/api/work-orders/99999",
        json={"status": "Completed"},
        timeout=5,
    )
    assert resp.status_code == 404
