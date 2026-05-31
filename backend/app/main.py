import os
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session, joinedload

from . import models, schemas
from .database import Base, SessionLocal, engine, get_db
from .routers import customers, orders, products


def seed_data():
    db = SessionLocal()
    try:
        if not db.query(models.Product).first():
            db.add_all(
                [
                    models.Product(name="Wireless Mouse", sku="WM-100", price=24.99, quantity=42),
                    models.Product(name="Mechanical Keyboard", sku="MK-200", price=89.99, quantity=8),
                    models.Product(name="USB-C Hub", sku="UH-300", price=44.50, quantity=15),
                    models.Product(name="Laptop Stand", sku="LS-400", price=39.00, quantity=4),
                ]
            )
        if not db.query(models.Customer).first():
            db.add_all(
                [
                    models.Customer(full_name="Ava Sharma", email="ava@example.com", phone="+91 98765 43210"),
                    models.Customer(full_name="Noah Wilson", email="noah@example.com", phone="+1 415 555 0198"),
                    models.Customer(full_name="Mia Chen", email="mia@example.com", phone="+65 8123 4567"),
                ]
            )
        db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    if os.getenv("SEED_DATA", "true").lower() == "true":
        seed_data()
    yield


app = FastAPI(title="Inventory & Order Management API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        origin.strip()
        for origin in os.getenv("FRONTEND_ORIGIN", "http://localhost:3000").split(",")
        if origin.strip()
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(products.router)
app.include_router(customers.router)
app.include_router(orders.router)


@app.get("/health", tags=["system"])
def health():
    return {"status": "ok"}


@app.get("/dashboard/summary", response_model=schemas.DashboardSummary, tags=["dashboard"])
def dashboard_summary(db: Session = Depends(get_db)):
    recent_orders = (
        db.query(models.Order)
        .options(
            joinedload(models.Order.customer),
            joinedload(models.Order.items).joinedload(models.OrderItem.product),
        )
        .order_by(models.Order.created_at.desc())
        .limit(5)
        .all()
    )
    return {
        "total_products": db.query(models.Product).count(),
        "total_customers": db.query(models.Customer).count(),
        "total_orders": db.query(models.Order).count(),
        "low_stock_products": (
            db.query(models.Product)
            .filter(models.Product.quantity < 10)
            .order_by(models.Product.quantity.asc())
            .all()
        ),
        "recent_orders": recent_orders,
    }
