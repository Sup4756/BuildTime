import secrets
from contextlib import asynccontextmanager
from datetime import datetime

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, field_validator
from sqlalchemy import select, update

from .db import ROOT, engine, order_items, orders, products
from .rules import battery_error, shipping_fee, stock_error
from ..seed import load as load_seed

CATEGORIES = ["laptop", "dien-thoai", "may-tinh-bang", "phu-kien"]
GRADES = ["A", "B", "C", "Parts"]


@asynccontextmanager
async def lifespan(_: FastAPI):
    load_seed()
    yield


app = FastAPI(title="Take Ownership", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)
app.mount("/seed", StaticFiles(directory=ROOT / "seed"), name="seed")


class Item(BaseModel):
    product_id: str
    qty: int

    @field_validator("qty")
    @classmethod
    def qty_valid(cls, v: int) -> int:
        if v < 1:
            raise ValueError("Số lượng phải là số nguyên dương.")
        return v


class OrderIn(BaseModel):
    name: str
    phone: str
    email: str
    address: str
    items: list[Item]


class ProductIn(BaseModel):
    name: str
    category: str
    grade: str
    battery: int | None = None
    price: int
    stock: int = 0
    description: str = ""
    image: str | None = None

    @field_validator("name")
    @classmethod
    def name_not_blank(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Tên không được để trống.")
        return v

    @field_validator("category")
    @classmethod
    def category_valid(cls, v: str) -> str:
        if v not in CATEGORIES:
            raise ValueError("Loại không hợp lệ.")
        return v

    @field_validator("grade")
    @classmethod
    def grade_valid(cls, v: str) -> str:
        if v not in GRADES:
            raise ValueError("Grade không hợp lệ.")
        return v

    @field_validator("price", "stock")
    @classmethod
    def not_negative(cls, v: int) -> int:
        if v < 0:
            raise ValueError("Giá và tồn kho không được âm.")
        return v


def product_row(row) -> dict:
    return {
        "id": row.id,
        "name": row.name,
        "category": row.category,
        "grade": row.grade,
        "battery": row.battery,
        "price": row.price,
        "stock": row.stock,
        "description": row.description,
        "image": row.image,
    }


@app.get("/api/meta")
def meta():
    return {
        "categories": [
            {"slug": "laptop", "name": "Laptop"},
            {"slug": "dien-thoai", "name": "Điện thoại"},
            {"slug": "may-tinh-bang", "name": "Máy tính bảng"},
            {"slug": "phu-kien", "name": "Phụ kiện"},
        ],
        "grades": [
            {"code": "A", "name": "Như mới"},
            {"code": "B", "name": "Trầy nhẹ"},
            {"code": "C", "name": "Trầy rõ"},
            {"code": "Parts", "name": "Lấy linh kiện"},
        ],
    }


@app.get("/api/products")
def list_products(search: str = "", category: str = "", grade: str = ""):
    """Search is case-insensitive including Vietnamese, so it is done in Python."""
    q = select(products)
    if category:
        q = q.where(products.c.category == category)
    if grade:
        q = q.where(products.c.grade == grade)
    with engine.connect() as conn:
        rows = [product_row(r) for r in conn.execute(q)]
    if search:
        needle = search.strip().lower()
        rows = [r for r in rows if needle in r["name"].lower()]
    return rows


@app.get("/api/products/{pid}")
def get_product(pid: str):
    with engine.connect() as conn:
        row = conn.execute(
            select(products).where(products.c.id == pid)
        ).first()
    if not row:
        raise HTTPException(404, "Không tìm thấy sản phẩm")
    return product_row(row)


def next_product_id(conn) -> str:
    n = 1
    while conn.execute(
        select(products).where(products.c.id == f"p{n}")
    ).first():
        n += 1
    return f"p{n}"


@app.post("/api/products", status_code=201)
def create_product(p: ProductIn):
    err = battery_error(p.category, p.battery)
    if err:
        raise HTTPException(422, err)
    with engine.begin() as conn:
        pid = next_product_id(conn)
        conn.execute(
            products.insert().values(
                id=pid,
                name=p.name.strip(),
                category=p.category,
                grade=p.grade,
                battery=p.battery,
                price=p.price,
                stock=p.stock,
                description=p.description,
                image=p.image,
            )
        )
    return {"id": pid}


@app.put("/api/products/{pid}")
def update_product(pid: str, p: ProductIn):
    err = battery_error(p.category, p.battery)
    if err:
        raise HTTPException(422, err)
    with engine.begin() as conn:
        cur = conn.execute(
            select(products).where(products.c.id == pid)
        ).first()
        if not cur:
            raise HTTPException(404, "Không tìm thấy sản phẩm")
        conn.execute(
            update(products)
            .where(products.c.id == pid)
            .values(
                name=p.name.strip(),
                category=p.category,
                grade=p.grade,
                battery=p.battery,
                price=p.price,
                stock=p.stock,
                description=p.description,
                image=p.image,
            )
        )
    return {"id": pid}


def order_row(row, items: list[dict]) -> dict:
    return {
        "code": row.code,
        "customer": {
            "name": row.customer_name,
            "phone": row.phone,
            "email": row.email,
            "address": row.address,
        },
        "shipping": row.shipping,
        "total": row.total,
        "status": row.status,
        "created": row.created,
        "items": items,
    }


def items_for(conn, code: str) -> list[dict]:
    return [
        {
            "product_id": r.product_id,
            "name": r.name,
            "qty": r.qty,
            "unit_price": r.unit_price,
        }
        for r in conn.execute(
            select(order_items).where(order_items.c.order_code == code)
        )
    ]


@app.post("/api/orders", status_code=201)
def place_order(o: OrderIn):
    for field in ("name", "phone", "email", "address"):
        if not getattr(o, field).strip():
            raise HTTPException(422, "Vui lòng điền đầy đủ thông tin.")
    if not o.items:
        raise HTTPException(422, "Giỏ hàng trống.")

    # merge duplicate product lines, then validate stock per product
    merged: dict[str, int] = {}
    for it in o.items:
        merged[it.product_id] = merged.get(it.product_id, 0) + it.qty

    with engine.begin() as conn:
        lines = []
        for pid, qty in merged.items():
            row = conn.execute(
                select(products).where(products.c.id == pid)
            ).first()
            if not row:
                raise HTTPException(422, f"Sản phẩm {pid} không tồn tại.")
            err = stock_error(row.stock, qty)
            if err:
                raise HTTPException(422, f"{row.name}: {err}")
            lines.append((row, qty))

        subtotal = sum(r.price * q for r, q in lines)
        shipping = shipping_fee(subtotal)
        total = subtotal + shipping
        code = "TO-" + secrets.token_hex(3).upper()
        conn.execute(
            orders.insert().values(
                code=code,
                customer_name=o.name.strip(),
                phone=o.phone.strip(),
                email=o.email.strip(),
                address=o.address.strip(),
                shipping=shipping,
                total=total,
                status="New",
                created=datetime.now().isoformat(timespec="seconds"),
            )
        )
        for row, qty in lines:
            conn.execute(
                order_items.insert().values(
                    order_code=code,
                    product_id=row.id,
                    name=row.name,
                    qty=qty,
                    unit_price=row.price,
                )
            )
            conn.execute(
                update(products)
                .where(products.c.id == row.id)
                .values(stock=row.stock - qty)
            )
    return {"code": code, "total": total}


@app.get("/api/orders")
def list_orders():
    with engine.connect() as conn:
        rows = conn.execute(
            select(orders).order_by(orders.c.created.desc())
        ).fetchall()
        return [order_row(r, items_for(conn, r.code)) for r in rows]


@app.get("/api/orders/{code}")
def get_order(code: str):
    with engine.connect() as conn:
        row = conn.execute(
            select(orders).where(orders.c.code == code)
        ).first()
        if not row:
            raise HTTPException(404, "Không tìm thấy đơn hàng")
        return order_row(row, items_for(conn, code))
