from fastapi import APIRouter, HTTPException, Depends, status
from sqlalchemy.orm import Session

from database import SessionLocal
from models.product import Product
from schemas.product import ProductCreate, ProductResponse

router = APIRouter(
    tags=["Products"]
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post(
    "/products",
    response_model=ProductResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a product"
)
def create_product(
    product: ProductCreate,
    db: Session = Depends(get_db)
):
    existing = (
        db.query(Product)
        .filter(Product.sku == product.sku)
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="SKU already exists"
        )

    new_product = Product(
        product_name=product.product_name,
        sku=product.sku,
        price=product.price,
        quantity_in_stock=product.quantity_in_stock
    )

    db.add(new_product)
    db.commit()
    db.refresh(new_product)

    return new_product


@router.get(
    "/products",
    response_model=list[ProductResponse],
    summary="Get all products"
)
def get_products(
    db: Session = Depends(get_db)
):
    return db.query(Product).all()


@router.get(
    "/products/{id}",
    response_model=ProductResponse,
    summary="Get product by ID"
)
def get_product(
    id: int,
    db: Session = Depends(get_db)
):
    product = (
        db.query(Product)
        .filter(Product.id == id)
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )

    return product


@router.put(
    "/products/{id}",
    response_model=ProductResponse,
    summary="Update a product"
)
def update_product(
    id: int,
    updated_product: ProductCreate,
    db: Session = Depends(get_db)
):
    product = (
        db.query(Product)
        .filter(Product.id == id)
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )

    existing_product = (
        db.query(Product)
        .filter(
            Product.sku == updated_product.sku,
            Product.id != id
        )
        .first()
    )

    if existing_product:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="SKU already exists on another product"
        )

    product.product_name = updated_product.product_name
    product.sku = updated_product.sku
    product.price = updated_product.price
    product.quantity_in_stock = updated_product.quantity_in_stock

    db.commit()
    db.refresh(product)

    return product


@router.delete(
    "/products/{id}",
    status_code=status.HTTP_200_OK,
    summary="Delete a product"
)
def delete_product(
    id: int,
    db: Session = Depends(get_db)
):
    product = (
        db.query(Product)
        .filter(Product.id == id)
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )

    db.delete(product)
    db.commit()

    return {
        "message": f"Product {id} deleted successfully"
    }