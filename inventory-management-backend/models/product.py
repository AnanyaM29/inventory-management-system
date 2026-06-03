from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy import Float
from sqlalchemy.orm import relationship  

from database import Base

class Product(Base):

    __tablename__ = "products"

    id = Column(Integer, primary_key=True)

    product_name = Column(String, nullable=False)

    sku = Column(String, unique=True, nullable=False)

    price = Column(Float, nullable=False)

    quantity_in_stock = Column(Integer, nullable=False)

    orders = relationship("Order", back_populates="product")