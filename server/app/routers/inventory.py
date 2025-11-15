from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from ..deps import get_db, get_current_user
from .. import models

router = APIRouter(prefix="/api/inventory", tags=["Inventory"])

# ✅ Request body model
class ReduceStockRequest(BaseModel):
    product_id: int
    qty: int


@router.post("/reduce")
def reduce_stock(
    payload: ReduceStockRequest,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    if user.role.name not in ("owner", "manager", "staff"):
        raise HTTPException(status_code=403, detail="Not authorized")

    inv = (
        db.query(models.Inventory)
        .filter(models.Inventory.product_id == payload.product_id)
        .first()
    )
    if not inv:
        raise HTTPException(status_code=404, detail="Product not found in inventory")

    if payload.qty <= 0:
        raise HTTPException(status_code=400, detail="Quantity must be greater than zero")

    if inv.quantity < payload.qty:
        raise HTTPException(status_code=400, detail="Not enough stock")

    inv.quantity -= payload.qty

    # 🔹 Log movement for auditing
    db.add(
        models.StockMovement(
            product_id=payload.product_id,
            change_qty=-payload.qty,
            reason="manual_reduce",
            ref_type="inventory_adjust",
            ref_id=None,
        )
    )

    db.commit()
    db.refresh(inv)

    return {
        "detail": "Stock reduced successfully",
        "product_id": payload.product_id,
        "new_quantity": inv.quantity,
    }
