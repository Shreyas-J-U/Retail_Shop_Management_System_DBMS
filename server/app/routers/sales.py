from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from decimal import Decimal
from typing import Optional
from ..deps import get_db, get_current_user
from .. import models
from ..schemas import SaleCreate, SaleOut, SaleItemOut, PaymentIn

router = APIRouter(prefix="/api/sales", tags=["Sales"])


# ---------------------------
# Helper: Remove stock safely
# ---------------------------
def remove_stock(db: Session, product_id: int, quantity: int):
    inv = db.query(models.Inventory).filter(models.Inventory.product_id == product_id).first()
    if not inv:
        raise HTTPException(status_code=400, detail=f"Product {product_id} not found in inventory")
    if inv.quantity < quantity:
        raise HTTPException(status_code=400, detail=f"Not enough stock for product {product_id}")
    inv.quantity -= quantity
    db.commit()
    return inv


# ---------------------------
# Create Sale (All Roles Allowed)
# ---------------------------
@router.post("", response_model=SaleOut)
def create_sale(payload: SaleCreate, db: Session = Depends(get_db), user: models.User = Depends(get_current_user)):
    # ✅ Allow all roles: owner, manager, staff
    if user.role.name not in ("owner", "manager", "staff"):
        raise HTTPException(status_code=403, detail="Not authorized")

    if not payload.items:
        raise HTTPException(status_code=400, detail="No items provided")

    # NOTE: Removed created_by=user.id because Sale model has no created_by column
    sale = models.Sale(
        customer_id=payload.customer_id,
        sale_date=datetime.utcnow(),
        status="draft",
        subtotal=Decimal("0.00"),
        tax_total=Decimal("0.00"),
        grand_total=Decimal("0.00"),
        paid_amount=Decimal("0.00"),
    )
    db.add(sale)
    db.flush()

    subtotal = Decimal("0.00")
    tax_total = Decimal("0.00")

    for it in payload.items:
        # Safely reduce stock
        remove_stock(db, it.product_id, it.quantity)

        # Ensure Decimal math
        unit_price = Decimal(str(it.unit_price))
        tax_rate = Decimal(str(it.tax_rate))

        line_sub = unit_price * Decimal(it.quantity)
        line_tax = line_sub * (tax_rate / Decimal("100"))
        subtotal += line_sub
        tax_total += line_tax

        db.add(models.SaleItem(
            sale_id=sale.id,
            product_id=it.product_id,
            quantity=it.quantity,
            unit_price=unit_price,
            tax_rate=tax_rate
        ))

    sale.subtotal = subtotal
    sale.tax_total = tax_total
    sale.grand_total = subtotal + tax_total
    sale.status = "completed"

    db.commit()
    db.refresh(sale)

    items = db.query(models.SaleItem).filter(models.SaleItem.sale_id == sale.id).all()
    sale_items_out = [SaleItemOut.from_orm(item) for item in items]
    customer_name = sale.customer.name if sale.customer else None

    return SaleOut(
        id=sale.id,
        customer_id=sale.customer_id,
        customer_name=customer_name,
        sale_date=sale.sale_date,
        subtotal=sale.subtotal,
        tax_total=sale.tax_total,
        grand_total=sale.grand_total,
        paid_amount=sale.paid_amount,
        status=sale.status,
        items=sale_items_out
    )


# ---------------------------
# Add Payment to Sale
# ---------------------------
@router.post("/{sale_id}/payments")
def add_payment(
    sale_id: int,
    payload: PaymentIn,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user)
):
    # ✅ Allow all roles to record payments
    if user.role.name not in ("owner", "manager", "staff"):
        raise HTTPException(status_code=403, detail="Not authorized")

    sale = db.query(models.Sale).filter(models.Sale.id == sale_id).first()
    if not sale:
        raise HTTPException(status_code=404, detail="Sale not found")

    amount = Decimal(str(payload.amount))

    pay = models.Payment(
        sale_id=sale.id,
        amount=amount,
        method=payload.method
    )

    sale.paid_amount = (sale.paid_amount or Decimal("0.00")) + amount
    db.add(pay)
    db.commit()
    db.refresh(sale)

    due = sale.grand_total - sale.paid_amount
    return {
        "detail": "Payment recorded",
        "paid_amount": str(sale.paid_amount),
        "due": str(due)
    }


# ---------------------------
# Get Sales History
# ---------------------------
@router.get("/history")
def get_sales_history(
    start: Optional[str] = None,
    end: Optional[str] = None,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user)
):
    # ✅ Allow all roles to view sales
    if user.role.name not in ("owner", "manager", "staff"):
        raise HTTPException(status_code=403, detail="Not authorized")

    query = db.query(models.Sale)
    if start:
        query = query.filter(models.Sale.sale_date >= datetime.fromisoformat(start))
    if end:
        query = query.filter(models.Sale.sale_date <= datetime.fromisoformat(end))

    sales = query.order_by(models.Sale.sale_date.desc()).all()
    result = []

    for s in sales:
        items = db.query(models.SaleItem).filter(models.SaleItem.sale_id == s.id).all()
        sale_items_out = [SaleItemOut.from_orm(i) for i in items]
        result.append({
            "id": s.id,
            "customer_id": s.customer_id,
            "customer_name": s.customer.name if s.customer else "",
            "sale_date": s.sale_date,
            "subtotal": float(s.subtotal),
            "tax_total": float(s.tax_total),
            "grand_total": float(s.grand_total),
            "paid_amount": float(s.paid_amount),
            "status": s.status,
            "items": sale_items_out
        })
    return result
