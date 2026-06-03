from fastapi import APIRouter, HTTPException, Depends, status
from sqlalchemy.orm import Session

from database import SessionLocal
from models.customer import Customer
from schemas.customer import CustomerCreate, CustomerResponse

router = APIRouter(
    tags=["Customers"]
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post(
    "/customers",
    response_model=CustomerResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a customer"
)
def create_customer(
    customer: CustomerCreate,
    db: Session = Depends(get_db)
):
    existing_customer = (
        db.query(Customer)
        .filter(Customer.email == customer.email)
        .first()
    )

    if existing_customer:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already exists"
        )

    new_customer = Customer(
        full_name=customer.full_name,
        email=customer.email,
        phone_number=customer.phone_number
    )

    db.add(new_customer)
    db.commit()
    db.refresh(new_customer)

    return new_customer


@router.get(
    "/customers",
    response_model=list[CustomerResponse],
    summary="Get all customers"
)
def get_customers(
    db: Session = Depends(get_db)
):
    return db.query(Customer).all()


@router.get(
    "/customers/{id}",
    response_model=CustomerResponse,
    summary="Get customer by ID"
)
def get_customer(
    id: int,
    db: Session = Depends(get_db)
):
    customer = (
        db.query(Customer)
        .filter(Customer.id == id)
        .first()
    )

    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer not found"
        )

    return customer


@router.delete(
    "/customers/{id}",
    status_code=status.HTTP_200_OK,
    summary="Delete customer"
)
def delete_customer(
    id: int,
    db: Session = Depends(get_db)
):
    customer = (
        db.query(Customer)
        .filter(Customer.id == id)
        .first()
    )

    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer not found"
        )

    db.delete(customer)
    db.commit()

    return {
        "message": "Customer deleted successfully"
    }