# app/routers/catalog.py
from fastapi import APIRouter, Depends, HTTPException, Query # type: ignore
from sqlalchemy.orm import Session # type: ignore
from sqlalchemy import or_ # type: ignore
from ..deps import get_db, get_current_user
from .. import models, schemas

router = APIRouter(prefix="/api", tags=["Catalog"])

# =========================================================
# 🔹 CATEGORY ROUTES
# =========================================================
@router.post("/categories", response_model=schemas.CategoryOut, status_code=201)
def create_category(
    payload: schemas.CategoryBase,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    if user.role.name not in ("owner", "manager"):
        raise HTTPException(status_code=403, detail="Not authorized")

    existing = db.query(models.Category).filter(models.Category.name == payload.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Category with this name already exists")

    c = models.Category(name=payload.name, description=payload.description)
    db.add(c)
    db.commit()
    db.refresh(c)
    return c


@router.get("/categories", response_model=list[schemas.CategoryOut])
def list_categories(
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    return db.query(models.Category).order_by(models.Category.name).all()


@router.get("/categories/{category_id}", response_model=schemas.CategoryOut)
def get_category(
    category_id: int,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    c = db.query(models.Category).filter(models.Category.id == category_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Category not found")
    return c


@router.put("/categories/{category_id}", response_model=schemas.CategoryOut)
def update_category(
    category_id: int,
    payload: schemas.CategoryBase,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    c = db.query(models.Category).filter(models.Category.id == category_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Category not found")

    c.name = payload.name
    c.description = payload.description
    db.commit()
    db.refresh(c)
    return c


@router.delete("/categories/{category_id}")
def delete_category(
    category_id: int,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    c = db.query(models.Category).filter(models.Category.id == category_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Category not found")

    db.delete(c)
    db.commit()
    return {"detail": "Category deleted successfully"}


# =========================================================
# 🔹 SUPPLIER ROUTES
# =========================================================
@router.post("/suppliers", response_model=schemas.SupplierOut, status_code=201)
def create_supplier(
    payload: schemas.SupplierBase,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    if user.role.name not in ("owner", "manager"):
        raise HTTPException(status_code=403, detail="Not authorized")

    existing = db.query(models.Supplier).filter(models.Supplier.name == payload.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Supplier with this name already exists")

    supplier = models.Supplier(
        name=payload.name,
        contact_info=payload.contact_info,
    )
    db.add(supplier)
    db.commit()
    db.refresh(supplier)
    return supplier


@router.get("/suppliers", response_model=list[schemas.SupplierOut])
def list_suppliers(db: Session = Depends(get_db), user: models.User = Depends(get_current_user)):
    return db.query(models.Supplier).order_by(models.Supplier.name).all()


@router.get("/suppliers/{supplier_id}", response_model=schemas.SupplierOut)
def get_supplier(
    supplier_id: int,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    supplier = db.query(models.Supplier).filter(models.Supplier.id == supplier_id).first()
    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")
    return supplier


@router.put("/suppliers/{supplier_id}", response_model=schemas.SupplierOut)
def update_supplier(
    supplier_id: int,
    payload: schemas.SupplierBase,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    supplier = db.query(models.Supplier).filter(models.Supplier.id == supplier_id).first()
    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")

    supplier.name = payload.name
    supplier.contact_info = payload.contact_info
    db.commit()
    db.refresh(supplier)
    return supplier


@router.delete("/suppliers/{supplier_id}")
def delete_supplier(
    supplier_id: int,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    supplier = db.query(models.Supplier).filter(models.Supplier.id == supplier_id).first()
    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")

    db.delete(supplier)
    db.commit()
    return {"detail": "Supplier deleted successfully"}


# =========================================================
# 🔹 CUSTOMER ROUTES
# =========================================================
@router.post("/customers", response_model=schemas.CustomerOut, status_code=201)
def create_customer(
    payload: schemas.CustomerBase,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    existing = db.query(models.Customer).filter(models.Customer.name == payload.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Customer with this name already exists")

    c = models.Customer(
        name=payload.name,
        contact_info=payload.contact_info,
    )
    db.add(c)
    db.commit()
    db.refresh(c)
    return c


@router.get("/customers", response_model=list[schemas.CustomerOut])
def list_customers(
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    return db.query(models.Customer).order_by(models.Customer.name).all()


@router.put("/customers/{customer_id}", response_model=schemas.CustomerOut)
def update_customer(
    customer_id: int,
    payload: schemas.CustomerBase,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    c = db.query(models.Customer).filter(models.Customer.id == customer_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Customer not found")

    c.name = payload.name
    c.contact_info = payload.contact_info
    db.commit()
    db.refresh(c)
    return c


@router.delete("/customers/{customer_id}")
def delete_customer(
    customer_id: int,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    c = db.query(models.Customer).filter(models.Customer.id == customer_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Customer not found")

    db.delete(c)
    db.commit()
    return {"detail": "Customer deleted successfully"}


# =========================================================
# 🔹 PRODUCT ROUTES
# =========================================================
@router.post("/products", response_model=schemas.ProductOut, status_code=201)
def create_product(
    payload: schemas.ProductCreate,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    if user.role.name not in ("owner", "manager"):
        raise HTTPException(status_code=403, detail="Not authorized")

    category = db.query(models.Category).filter(models.Category.id == payload.category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")

    supplier = db.query(models.Supplier).filter(models.Supplier.id == payload.supplier_id).first()
    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")

    existing = db.query(models.Product).filter(models.Product.sku == payload.sku).first()
    if existing:
        raise HTTPException(status_code=400, detail="Product with this SKU already exists")

    p = models.Product(
        sku=payload.sku,
        name=payload.name,
        description=payload.description,
        category_id=payload.category_id,
        supplier_id=payload.supplier_id,
        cost_price=payload.cost_price,
        sell_price=payload.sell_price,
        tax_rate=payload.tax_rate,
        is_active=payload.is_active,
    )
    db.add(p)
    db.flush()

    inv = models.Inventory(product_id=p.id, quantity=0, reorder_level=payload.reorder_level)
    db.add(inv)
    db.commit()
    db.refresh(p)

    return schemas.ProductOut(
        id=p.id,
        sku=p.sku,
        name=p.name,
        description=p.description,
        category_id=p.category_id,
        supplier_id=p.supplier_id,
        cost_price=p.cost_price,
        sell_price=p.sell_price,
        tax_rate=p.tax_rate,
        is_active=p.is_active,
        quantity=inv.quantity,
        reorder_level=inv.reorder_level,
    )


@router.get("/products", response_model=list[schemas.ProductOut])
def list_products(
    q: str | None = Query(default=None, description="Search by SKU/Name"),
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    query = db.query(models.Product).filter(models.Product.is_active == True)
    if q:
        like = f"%{q}%"
        query = query.filter(or_(models.Product.name.ilike(like), models.Product.sku.ilike(like)))

    products = query.order_by(models.Product.created_at.desc()).all()
    result = []
    for p in products:
        qty = p.inventory.quantity if p.inventory else 0
        rl = p.inventory.reorder_level if p.inventory else 5
        result.append(
            schemas.ProductOut(
                id=p.id,
                sku=p.sku,
                name=p.name,
                description=p.description,
                category_id=p.category_id,
                supplier_id=p.supplier_id,
                cost_price=p.cost_price,
                sell_price=p.sell_price,
                tax_rate=p.tax_rate,
                is_active=p.is_active,
                quantity=qty,
                reorder_level=rl,
            )
        )
    return result


# =========================================================
# 🔹 DELETE PRODUCT ROUTE
# =========================================================
@router.delete("/products/{product_id}")
def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    if user.role.name not in ("owner", "manager"):
        raise HTTPException(status_code=403, detail="Not authorized")

    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    # Instead of deleting, mark as inactive
    product.is_active = False
    db.commit()
    db.refresh(product)

    return {"detail": f"Product '{product.name}' deactivated successfully"}
