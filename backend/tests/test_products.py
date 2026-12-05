from fastapi.testclient import TestClient

from backend.seed import load
from backend.app.main import app

client = TestClient(app)


def setup_function():
    load(force=True)


def test_search_is_case_insensitive():
    res = client.get("/api/products?search=macbook")
    assert res.status_code == 200
    assert [p["id"] for p in res.json()] == ["d01"]

    res = client.get("/api/products?search=MACBOOK")
    assert res.status_code == 200
    assert [p["id"] for p in res.json()] == ["d01"]


def test_filter_by_category():
    res = client.get("/api/products?category=phu-kien")
    ids = [p["id"] for p in res.json()]
    assert ids == ["d09", "d10"]


def test_filter_by_grade():
    res = client.get("/api/products?grade=Parts")
    assert [p["id"] for p in res.json()] == ["d06"]


def test_combined_filters():
    res = client.get("/api/products?category=dien-thoai&grade=A")
    assert [p["id"] for p in res.json()] == ["d04"]


def test_search_no_match_returns_empty():
    res = client.get("/api/products?search=khong-co")
    assert res.json() == []
