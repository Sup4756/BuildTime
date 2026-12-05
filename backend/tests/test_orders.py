from fastapi.testclient import TestClient

from backend.seed import load
from backend.app.main import app

client = TestClient(app)


def setup_function():
    load(force=True)


def test_place_order_lowers_stock_and_computes_total():
    before = client.get("/api/products/d01").json()["stock"]
    res = client.post(
        "/api/orders",
        json={
            "name": "Nguyen Van A",
            "phone": "0901234567",
            "email": "a@example.com",
            "address": "1 Le Loi",
            "items": [{"product_id": "d01", "qty": 2}],
        },
    )
    assert res.status_code == 201, res.text
    body = res.json()
    # subtotal 2 x 14,900,000 = 29,800,000 >= 500,000 so shipping free
    assert body["total"] == 29_800_000

    after = client.get("/api/products/d01").json()["stock"]
    assert after == before - 2

    order = client.get(f"/api/orders/{body['code']}").json()
    assert order["status"] == "New"
    assert order["shipping"] == 0


def test_small_order_has_shipping():
    res = client.post(
        "/api/orders",
        json={
            "name": "Nguyen Van B",
            "phone": "0901234567",
            "email": "b@example.com",
            "address": "2 Hai Ba Trung",
            "items": [{"product_id": "d09", "qty": 1}],
        },
    )
    assert res.status_code == 201
    assert res.json()["total"] == 190_000 + 30_000


def test_sold_out_cannot_be_bought():
    res = client.post(
        "/api/orders",
        json={
            "name": "C",
            "phone": "0901234567",
            "email": "c@example.com",
            "address": "x",
            "items": [{"product_id": "d03", "qty": 1}],
        },
    )
    assert res.status_code == 422


def test_over_stock_cannot_be_bought():
    res = client.post(
        "/api/orders",
        json={
            "name": "D",
            "phone": "0901234567",
            "email": "d@example.com",
            "address": "x",
            "items": [{"product_id": "d06", "qty": 99}],
        },
    )
    assert res.status_code == 422


def test_missing_fields_rejected():
    res = client.post(
        "/api/orders",
        json={"name": "", "phone": "", "email": "", "address": "", "items": []},
    )
    assert res.status_code == 422


def test_admin_create_and_edit_product():
    res = client.post(
        "/api/products",
        json={
            "name": "Tai nghe test",
            "category": "phu-kien",
            "grade": "A",
            "battery": None,
            "price": 100_000,
            "stock": 3,
            "description": "test",
            "image": None,
        },
    )
    assert res.status_code == 201
    pid = res.json()["id"]

    got = client.get(f"/api/products/{pid}").json()
    assert got["name"] == "Tai nghe test"

    res = client.put(
        f"/api/products/{pid}",
        json={
            "name": "Tai nghe test 2",
            "category": "phu-kien",
            "grade": "B",
            "battery": None,
            "price": 120_000,
            "stock": 5,
            "description": "test",
            "image": None,
        },
    )
    assert res.status_code == 200
    got = client.get(f"/api/products/{pid}").json()
    assert got["price"] == 120_000


def test_duplicate_lines_merged_and_over_stock_blocked():
    # d06 stock 2; two lines of qty 2 must merge to 4 and be rejected
    res = client.post(
        "/api/orders",
        json={
            "name": "E",
            "phone": "0901234567",
            "email": "e@example.com",
            "address": "x",
            "items": [
                {"product_id": "d06", "qty": 2},
                {"product_id": "d06", "qty": 2},
            ],
        },
    )
    assert res.status_code == 422
    # no order created, stock unchanged
    assert client.get("/api/products/d06").json()["stock"] == 2
    assert client.get("/api/orders").json() == []


def test_duplicate_lines_merged_when_in_stock():
    # d05 stock 8; 1 + 1 merges to 2
    res = client.post(
        "/api/orders",
        json={
            "name": "F",
            "phone": "0901234567",
            "email": "f@example.com",
            "address": "x",
            "items": [
                {"product_id": "d05", "qty": 1},
                {"product_id": "d05", "qty": 1},
            ],
        },
    )
    assert res.status_code == 201
    code = res.json()["code"]
    order = client.get(f"/api/orders/{code}").json()
    assert len(order["items"]) == 1
    assert order["items"][0]["qty"] == 2
    assert client.get("/api/products/d05").json()["stock"] == 6


def test_zero_qty_rejected():
    res = client.post(
        "/api/orders",
        json={
            "name": "G",
            "phone": "0901234567",
            "email": "g@example.com",
            "address": "x",
            "items": [{"product_id": "d09", "qty": 0}],
        },
    )
    assert res.status_code == 422
    assert client.get("/api/products/d09").json()["stock"] == 30
