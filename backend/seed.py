import json
import sys

from sqlalchemy import delete, func, insert, select

from .app.db import ROOT, engine, order_items, orders, products


def load(force: bool = False) -> None:
    with engine.begin() as conn:
        count = conn.execute(select(func.count()).select_from(products)).scalar()
        if count and not force:
            return
        if force:
            conn.execute(order_items.delete())
            conn.execute(orders.delete())
            conn.execute(products.delete())
        data = json.loads(
            (ROOT / "seed" / "seed-products.json").read_text(encoding="utf-8")
        )
        for p in data["products"]:
            conn.execute(
                products.insert().values(
                    id=p["id"],
                    name=p["name"],
                    category=p["category"],
                    grade=p["grade"],
                    battery=p["battery"],
                    price=p["price"],
                    stock=p["stock"],
                    description=p["description"],
                    image=p["image"],
                )
            )


if __name__ == "__main__":
    load(force="--reset" in sys.argv)
    print("Seed complete.")
