from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from database import get_db  
from models.product import Product
from models.customer import Customer
from models.order import Order

router = APIRouter()

@router.get("/dashboard")
def get_dashboard(db: Session = Depends(get_db)):
    

    total_products = db.query(func.count(Product.id)).scalar() or 0
    total_customers = db.query(func.count(Customer.id)).scalar() or 0
    total_orders = db.query(func.count(Order.id)).scalar() or 0

    low_stock_products = (
        db.query(Product)
        .filter(Product.quantity_in_stock < 5)
        .all()
    )

    return {
        "total_products": total_products,
        "total_customers": total_customers,
        "total_orders": total_orders,
        "low_stock_products": [
            {
                "id": p.id,
                "product_name": p.product_name,
                "quantity_in_stock": p.quantity_in_stock
            }
            for p in low_stock_products
        ]
    }