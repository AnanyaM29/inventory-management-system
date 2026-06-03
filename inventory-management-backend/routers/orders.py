from fastapi import APIRouter, HTTPException, Depends, status
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session, joinedload

from database import get_db
from models.customer import Customer
from models.order import Order
from models.product import Product
from schemas.order import OrderCreate, OrderResponse

router = APIRouter(
    tags=["Orders"]
)


@router.post(
    "/orders",
    response_model=OrderResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create an order"
)
def create_order(
    order_data: OrderCreate,
    db: Session = Depends(get_db)
):
    customer = (
        db.query(Customer)
        .filter(Customer.id == order_data.customer_id)
        .first()
    )

    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer not found"
        )

    product = (
        db.query(Product)
        .filter(Product.id == order_data.product_id)
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )

    if product.quantity_in_stock < order_data.quantity_ordered:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Insufficient stock. Available: {product.quantity_in_stock}"
        )

    calculated_total = product.price * order_data.quantity_ordered

    product.quantity_in_stock -= order_data.quantity_ordered

    new_order = Order(
        customer_id=order_data.customer_id,
        product_id=order_data.product_id,
        quantity_ordered=order_data.quantity_ordered,
        total_amount=calculated_total
    )

    try:
        db.add(new_order)
        db.commit()
        db.refresh(new_order)

        return new_order

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Database transaction execution dropped."
        )


@router.get(
    "/orders",
    response_model=list[OrderResponse],
    summary="Get all orders"
)
def get_orders(
    db: Session = Depends(get_db)
):
    return (
        db.query(Order)
        .options(
            joinedload(Order.customer),
            joinedload(Order.product)
        )
        .all()
    )


@router.get(
    "/orders/{id}",
    response_model=OrderResponse,
    summary="Get order by ID"
)
def get_order(
    id: int,
    db: Session = Depends(get_db)
):
    order = (
        db.query(Order)
        .options(
            joinedload(Order.customer),
            joinedload(Order.product)
        )
        .filter(Order.id == id)
        .first()
    )

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )

    return order


@router.delete(
    "/orders/{id}",
    status_code=status.HTTP_200_OK,
    summary="Delete an order"
)
def delete_order(
    id: int,
    db: Session = Depends(get_db)
):
    order = (
        db.query(Order)
        .filter(Order.id == id)
        .first()
    )

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )

    db.delete(order)
    db.commit()

    return {
        "message": f"Order {id} deleted successfully"
    }