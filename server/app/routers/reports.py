# app/routers/reports.py

from sqlalchemy import text

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import date, datetime
from ..deps import get_db, get_current_user
from .. import models

router = APIRouter(prefix="/api/reports", tags=["reports"])
# -------------------------------
# Low Stock Report
# -------------------------------
@router.get("/low-stock")
def low_stock(
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    if user.role.name not in ("owner", "manager"):
        raise HTTPException(status_code=403, detail="Not authorized")

    rows = (
        db.query(
            models.Product.id,
            models.Product.sku,
            models.Product.name,
            func.min(models.Inventory.quantity).label("quantity"),
            func.min(models.Inventory.reorder_level).label("reorder_level"),
        )
        .join(models.Inventory, models.Product.id == models.Inventory.product_id)
        .group_by(models.Product.id, models.Product.sku, models.Product.name)
        .having(func.min(models.Inventory.quantity) <= func.min(models.Inventory.reorder_level))
        .order_by(func.min(models.Inventory.quantity).asc())
        .all()
    )

    return [
        {
            "id": r.id,
            "sku": r.sku,
            "name": r.name,
            "quantity": int(r.quantity or 0),
            "reorder_level": int(r.reorder_level or 0),
        }
        for r in rows
    ]
# -------------------------------
# Daily Sales Report
# -------------------------------
@router.get("/sales/daily")
def daily_sales(
    day: str = None,  # 'YYYY-MM-DD'
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user)
):
    if day is None:
        day = date.today().isoformat()

    rows = db.execute(text("""
        SELECT DATE(sale_date) AS day,
               COUNT(*) AS bills,
               SUM(grand_total) AS revenue,
               SUM(paid_amount) AS paid
        FROM sales
        WHERE status = 'completed' AND DATE(sale_date) = :d
        GROUP BY DATE(sale_date)
        ORDER BY DATE(sale_date) ASC
    """), {"d": day}).mappings().all()

    return [dict(r) for r in rows]

# -------------------------------
# Sales Summary Report
# -------------------------------
@router.get("/sales/summary")
def sales_summary(
    start_date: date = Query(..., description="YYYY-MM-DD"),
    end_date: date = Query(..., description="YYYY-MM-DD"),
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user)
):
    if user.role.name not in ("owner", "manager"):
        raise HTTPException(403, "Not authorized")
    rows = db.query(
        func.count(models.Sale.id).label("total_sales"),
        func.sum(models.Sale.subtotal).label("subtotal"),
        func.sum(models.Sale.tax_total).label("tax_total"),
        func.sum(models.Sale.grand_total).label("grand_total"),
        func.sum(models.Sale.paid_amount).label("paid_total")
    ).filter(
        models.Sale.status == "completed",
        models.Sale.sale_date >= start_date,
        models.Sale.sale_date <= end_date
    ).first()
    due = (rows.grand_total or 0) - (rows.paid_total or 0)
    return {
        "total_sales": rows.total_sales or 0,
        "subtotal": float(rows.subtotal or 0),
        "tax_total": float(rows.tax_total or 0),
        "grand_total": float(rows.grand_total or 0),
        "paid_total": float(rows.paid_total or 0),
        "due_total": float(due)
    }

# -------------------------------
# Purchase Report
# -------------------------------
@router.get("/purchases")
def purchase_report(
    start_date: date = Query(..., description="YYYY-MM-DD"),
    end_date: date = Query(..., description="YYYY-MM-DD"),
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user)
):
    if user.role.name not in ("owner", "manager"):
        raise HTTPException(403, "Not authorized")
    rows = db.query(
        models.PurchaseOrder.id,
        models.PurchaseOrder.supplier_name,
        models.PurchaseOrder.order_date,
        models.PurchaseOrder.status,
        models.PurchaseOrder.received_date,
        models.PurchaseOrder.total_amount
    ).filter(
        models.PurchaseOrder.order_date >= start_date,
        models.PurchaseOrder.order_date <= end_date
    ).all()
    return [{
        "id": r.id,
        "supplier": r.supplier_name,
        "order_date": r.order_date,
        "status": r.status,
        "received_date": r.received_date,
        "total_amount": float(r.total_amount or 0)
    } for r in rows]

# -------------------------------
# Stock Movement Report
# -------------------------------
@router.get("/stock-movements")
def stock_movement_report(
    product_id: int = Query(...),
    start_date: date = Query(..., description="YYYY-MM-DD"),
    end_date: date = Query(..., description="YYYY-MM-DD"),
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user)
):
    if user.role.name not in ("owner", "manager"):
        raise HTTPException(403, "Not authorized")
    rows = db.query(
        models.StockMovement.date,
        models.Product.name.label("product_name"),
        models.StockMovement.change_qty,
        models.StockMovement.reason,
        models.StockMovement.ref_type,
        models.StockMovement.ref_id
    ).join(models.Product, models.Product.id == models.StockMovement.product_id)\
     .filter(
        models.StockMovement.product_id == product_id,
        models.StockMovement.date >= start_date,
        models.StockMovement.date <= end_date
    ).order_by(models.StockMovement.date.asc()).all()
    return [{
        "date": r.date,
        "product": r.product_name,
        "change_qty": r.change_qty,
        "reason": r.reason,
        "ref_type": r.ref_type,
        "ref_id": r.ref_id
    } for r in rows]
