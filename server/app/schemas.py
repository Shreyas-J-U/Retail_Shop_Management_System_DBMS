from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from decimal import Decimal
from datetime import date, datetime


# --------------------
# AUTH / TOKEN
# --------------------
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    user_id: Optional[int] = None
    role: Optional[str] = None

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    role: str

class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str

    class Config:
        from_attributes = True

class LoginIn(BaseModel):
    email: EmailStr
    password: str


# --------------------
# MASTER DATA
# --------------------
class CategoryBase(BaseModel):
    name: str
    description: Optional[str] = None

class CategoryOut(CategoryBase):
    id: int

    class Config:
        from_attributes = True

class SupplierBase(BaseModel):
    name: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    contact_info: Optional[str] = None

class SupplierOut(SupplierBase):
    id: int

    class Config:
        from_attributes = True

class CustomerBase(BaseModel):
    name: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    contact_info: Optional[str] = None

class CustomerOut(CustomerBase):
    id: int

    class Config:
        from_attributes = True


# --------------------
# PRODUCT
# --------------------
class ProductBase(BaseModel):
    sku: str
    name: str
    description: Optional[str] = None
    category_id: Optional[int] = None
    supplier_id: Optional[int] = None
    cost_price: Decimal = Field(0, ge=0)
    sell_price: Decimal = Field(0, ge=0)
    tax_rate: Decimal = Field(0, ge=0)
    is_active: bool = True
    reorder_level: int = 5

class ProductCreate(ProductBase):
    pass

class ProductOut(ProductBase):
    id: int
    quantity: int = 0

    class Config:
        from_attributes = True


# --------------------
# PURCHASE
# --------------------
class PurchaseItemIn(BaseModel):
    product_id: int
    qty: int
    unit_cost: Decimal

class PurchaseCreate(BaseModel):
    supplier_id: int
    order_date: Optional[date] = None
    notes: Optional[str] = None
    items: List[PurchaseItemIn]

class PurchaseOut(BaseModel):
    id: int
    status: str
    supplier_id: int
    order_date: Optional[date]
    received_date: Optional[date]
    notes: Optional[str]

    class Config:
        from_attributes = True


# --------------------
# SALE
# --------------------
class SaleItemIn(BaseModel):
    product_id: int
    quantity: int = Field(..., ge=1)
    unit_price: Decimal = Field(..., ge=0)
    tax_rate: Decimal = Field(0, ge=0)

class SaleItemOut(SaleItemIn):
    id: int

    class Config:
        from_attributes = True

class SaleCreate(BaseModel):
    customer_id: Optional[int] = None
    items: List[SaleItemIn]

class SaleOut(BaseModel):
    id: int
    customer_id: Optional[int]
    customer_name: Optional[str]
    sale_date: Optional[datetime]
    subtotal: Decimal
    tax_total: Decimal
    grand_total: Decimal
    paid_amount: Decimal
    status: str
    items: List[SaleItemOut] = []

    class Config:
        from_attributes = True


# --------------------
# PAYMENT
# --------------------
class PaymentIn(BaseModel):
    amount: Decimal = Field(..., ge=0)
    method: str = "cash"

class PaymentOut(PaymentIn):
    id: int
    payment_date: datetime

    class Config:
        from_attributes = True
