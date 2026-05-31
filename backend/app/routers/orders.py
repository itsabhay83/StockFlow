from collections import Counter

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session, joinedload

from .. import models, schemas
from ..database import get_db


router = APIRouter(prefix="/orders", tags=["orders"])


def order_query(db: Session):
    return db.query(models.Order).options(
        joinedload(models.Order.customer),
        joinedload(models.Order.items).joinedload(models.OrderItem.product),
    )


def get_order_or_404(db: Session, order_id: int) -> models.Order:
    order = order_query(db).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order


@router.post("", response_model=schemas.OrderOut, status_code=status.HTTP_201_CREATED)
def create_order(payload: schemas.OrderCreate, db: Session = Depends(get_db)):
    if not db.get(models.Customer, payload.customer_id):
        raise HTTPException(status_code=404, detail="Customer not found")

    quantities = Counter()
    for item in payload.items:
        quantities[item.product_id] += item.quantity

    products = (
        db.query(models.Product)
        .filter(models.Product.id.in_(quantities.keys()))
        .with_for_update()
        .all()
    )
    products_by_id = {product.id: product for product in products}
    missing = [product_id for product_id in quantities if product_id not in products_by_id]
    if missing:
        raise HTTPException(status_code=404, detail=f"Product {missing[0]} not found")

    for product_id, quantity in quantities.items():
        product = products_by_id[product_id]
        if product.quantity < quantity:
            raise HTTPException(status_code=400, detail=f"Insufficient stock for {product.name}")

    order = models.Order(customer_id=payload.customer_id, status=models.OrderStatus.pending)
    db.add(order)
    total = 0.0
    for product_id, quantity in quantities.items():
        product = products_by_id[product_id]
        product.quantity -= quantity
        total += quantity * product.price
        order.items.append(
            models.OrderItem(product_id=product_id, quantity=quantity, unit_price=product.price)
        )
    order.total_amount = round(total, 2)
    db.commit()
    return get_order_or_404(db, order.id)


@router.get("", response_model=list[schemas.OrderOut])
def list_orders(db: Session = Depends(get_db)):
    return order_query(db).order_by(models.Order.created_at.desc()).all()


@router.get("/{order_id}", response_model=schemas.OrderOut)
def get_order(order_id: int, db: Session = Depends(get_db)):
    return get_order_or_404(db, order_id)


@router.delete("/{order_id}", response_model=schemas.OrderOut)
def cancel_order(order_id: int, db: Session = Depends(get_db)):
    order = db.query(models.Order).filter(models.Order.id == order_id).with_for_update().first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order.status == models.OrderStatus.cancelled:
        raise HTTPException(status_code=400, detail="Order is already cancelled")

    # Lock inventory rows separately; PostgreSQL rejects FOR UPDATE on the
    # nullable side of the outer joins produced by eager relationship loading.
    product_ids = [item.product_id for item in order.items]
    products = (
        db.query(models.Product)
        .filter(models.Product.id.in_(product_ids))
        .with_for_update()
        .all()
    )
    products_by_id = {product.id: product for product in products}
    for item in order.items:
        products_by_id[item.product_id].quantity += item.quantity
    order.status = models.OrderStatus.cancelled
    db.commit()
    return get_order_or_404(db, order.id)
