from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import Base, engine

from models.product import Product
from models.customer import Customer
from models.order import Order

from routers.products import router as product_router
from routers.customers import router as customer_router
from routers.orders import router as order_router
from routers.dashboard import router as dashboard_router

app = FastAPI(
    title="Inventory Management API",
    description="Backend API for managing products, customers, and order logs.",
    version="1.0.0"
)

Base.metadata.create_all(bind=engine)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(customer_router, tags=["Customers"])
app.include_router(product_router, tags=["Products"])
app.include_router(order_router, tags=["Orders"])
app.include_router(dashboard_router, tags=["Dashboard"])


@app.get("/", tags=["Root"])
def home():
    return {
        "status": "Healthy",
        "message": "Inventory Management API is fully operational",
        "documentation": "/docs"
    }
    