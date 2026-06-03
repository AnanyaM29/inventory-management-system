from pydantic import BaseModel, Field
from schemas.customer import CustomerResponse  
from schemas.product import ProductResponse

class OrderCreate(BaseModel):
    customer_id: int
    product_id: int
    quantity_ordered: int = Field(gt=0)


class OrderResponse(BaseModel):
    id: int
    customer_id: int
    product_id: int
    quantity_ordered: int
    total_amount: float
    
    customer: CustomerResponse
    product: ProductResponse

    class Config:
        from_attributes = True 