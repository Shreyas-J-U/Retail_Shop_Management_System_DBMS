from sqlalchemy.orm import Session
from . import models
from .auth import get_password_hash
from datetime import datetime
from sqlalchemy import select
from .models import Product, Inventory, StockMovement, PurchaseOrder, PurchaseItem, Sale, SaleItem, Payment

def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()

def create_user(db: Session, name: str, email: str, password: str, role_name: str):
    role = db.query(models.Role).filter(models.Role.name == role_name).first()
    if not role:
        raise ValueError("Role not found")
    hashed = get_password_hash(password)
    user = models.User(name=name, email=email, password_hash=hashed, role_id=role.id)
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

def delete_user(db: Session, user_id: int):
    user = db.query(models.User).get(user_id)
    if not user:
        return False
    db.delete(user)
    db.commit()
    return True

def get_product(db: Session, pid: int):
    return db.query(models.Product).filter(models.Product.id == pid).first()

def ensure_inventory_row(db: Session, product_id: int):
    inv = db.query(models.Inventory).filter(models.Inventory.product_id == product_id).first()
    if not inv:
        inv = models.Inventory(product_id=product_id, quantity=0, reorder_level=5)
        db.add(inv)
        db.flush()
    return inv

def add_stock(db: Session, product_id: int, qty: int, reason: str, ref_type=None, ref_id=None):
    inv = ensure_inventory_row(db, product_id)
    inv.quantity += qty
    db.add(models.StockMovement(
        product_id=product_id, change_qty=qty, reason=reason, ref_type=ref_type, ref_id=ref_id
    ))

def remove_stock(db: Session, product_id: int, qty: int, reason: str, ref_type=None, ref_id=None):
    inv = ensure_inventory_row(db, product_id)
    if inv.quantity < qty:
        raise ValueError("Insufficient stock")
    inv.quantity -= qty
    db.add(models.StockMovement(
        product_id=product_id, change_qty=-qty, reason=reason, ref_type=ref_type, ref_id=ref_id
    ))