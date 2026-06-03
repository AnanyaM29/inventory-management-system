from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import String

from database import Base

from sqlalchemy.orm import relationship


class Customer(Base):

    __tablename__ = "customers"

    id = Column(Integer, primary_key=True)

    full_name = Column(String, nullable=False)

    email = Column(String, unique=True, nullable=False)

    phone_number = Column(String, nullable=False)

    orders = relationship("Order", back_populates="customer")
    