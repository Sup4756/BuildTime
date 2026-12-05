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


def test_search_vietnamese_case_insensitive():
    lower = client.get("/api/products?search=s%E1%BA%A1c").json()
    upper = client.get("/api/products?search=S%E1%BA%A0C").json()
    assert [p["id"] for p in lower] == ["d09"]
    assert lower == upper

    lower = client.get("/api/products?search=th%E1%BA%BF").json()
    upper = client.get("/api/products?search=TH%E1%BA%BE").json()
    assert lower == upper


def test_invalid_product_rejected_and_not_stored():
    bad_payloads = [
        {
            "name": "  ",
            "category": "phu-kien",
            "grade": "A",
            "price": 1000,
        },  # blank name
        {
            "name": "X",
            "category": "loai-la",
            "grade": "A",
            "price": 1000,
        },  # unknown category
        {
            "name": "X",
            "category": "phu-kien",
            "grade": "Z",
            "price": 1000,
        },  # unknown grade
        {
            "name": "X",
            "category": "phu-kien",
            "grade": "A",
            "price": -5,
        },  # negative price
        {
            "name": "X",
            "category": "phu-kien",
            "grade": "A",
            "price": 1000,
            "stock": -1,
        },  # negative stock
        {
            "name": "X",
            "category": "laptop",
            "grade": "A",
            "battery": None,
            "price": 1000,
        },  # laptop needs battery
        {
            "name": "X",
            "category": "phu-kien",
            "grade": "A",
            "battery": 50,
            "price": 1000,
        },  # accessory must not have battery
    ]
    for payload in bad_payloads:
        res = client.post("/api/products", json=payload)
        assert res.status_code == 422, payload
    # nothing extra stored
    all_products = client.get("/api/products").json()
    assert len(all_products) == 10


def test_update_rejects_invalid_payload():
    res = client.put(
        "/api/products/d01",
        json={
            "name": "MacBook Air M1",
            "category": "laptop",
            "grade": "Q",
            "battery": 92,
            "price": 14900000,
            "stock": 4,
        },
    )
    assert res.status_code == 422
    got = client.get("/api/products/d01").json()
    assert got["grade"] == "A"
