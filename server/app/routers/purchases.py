from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import date
from ..deps import get_db, get_current_user
from .. import models
from ..schemas import PurchaseCreate, PurchaseOut

router = APIRouter(prefix="/api/purchases", tags=["Purchases"])


# --- Helper to add stock
def add_stock(db: Session, product_id: int, qty: int):
    inv = db.query(models.Inventory).filter(models.Inventory.product_id == product_id).first()
    if not inv:
        inv = models.Inventory(product_id=product_id, quantity=0)
        db.add(inv)
    inv.quantity += qty
    db.commit()
    return inv


# --- Create a new purchase (staff can now also add stock)
@router.post("", response_model=PurchaseOut)
def create_purchase(
    payload: PurchaseCreate,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user)
):
    # ✅ Allow owner, manager, and staff to record purchases
    if user.role.name not in ("owner", "manager", "staff"):
        raise HTTPException(status_code=403, detail="Not authorized")

    if not payload.items:
        raise HTTPException(status_code=400, detail="No items provided")

    # Validate supplier
    supplier = db.query(models.Supplier).filter(models.Supplier.id == payload.supplier_id).first()
    if not supplier:
        raise HTTPException(status_code=400, detail="Supplier does not exist")

    # Create PurchaseOrder
    po = models.PurchaseOrder(
        supplier_id=supplier.id,
        supplier_name=supplier.name,
        status="ordered",
        order_date=payload.order_date or date.today(),
        notes=payload.notes
    )
    db.add(po)
    db.flush()  # Get po.id

    # Add PurchaseItems
    for it in payload.items:
        product = db.query(models.Product).filter(models.Product.id == it.product_id).first()
        if not product:
            raise HTTPException(status_code=400, detail=f"Product with id {it.product_id} does not exist")

        db.add(models.PurchaseItem(
            order_id=po.id,
            product_id=it.product_id,
            quantity=it.qty,
            unit_price=it.unit_cost
        ))

    db.commit()
    db.refresh(po)
    return po


# --- Receive purchase (add stock)
@router.post("/{purchase_id}/receive", response_model=PurchaseOut)
def receive_purchase(
    purchase_id: int,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user)
):
    # ✅ Staff can also receive stock
    if user.role.name not in ("owner", "manager", "staff"):
        raise HTTPException(status_code=403, detail="Not authorized")

    po = db.query(models.PurchaseOrder).filter(models.PurchaseOrder.id == purchase_id).first()
    if not po:
        raise HTTPException(status_code=404, detail="Purchase not found")

    if po.status == "received":
        return po

    # Update stock and product cost
    items = db.query(models.PurchaseItem).filter(models.PurchaseItem.order_id == po.id).all()
    for it in items:
        add_stock(db, it.product_id, it.quantity)
        prod = db.query(models.Product).filter(models.Product.id == it.product_id).first()
        if prod:
            prod.cost_price = it.unit_price

    po.status = "received"
    po.received_date = date.today()
    db.commit()
    db.refresh(po)
    return po
