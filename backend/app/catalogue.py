import json
from pathlib import Path
from uuid import UUID

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from sqlalchemy.orm.exc import StaleDataError
from pydantic import BaseModel, ConfigDict, Field, ValidationError

from .config import get_settings
from .database import get_db
from .models import MediaAsset, Product
from .schemas import ALLOWED_CATEGORIES
from .storage import save_upload, delete_stored_file, resolve_public_url


class Details(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")
    category: str
    name: str = Field(min_length=1, max_length=160)
    description: str = Field(min_length=1, max_length=4000)
    specifications: str = Field(default="", max_length=4000)
    name_hi: str = Field(default="", max_length=160)
    description_hi: str = Field(default="", max_length=4000)
    specifications_hi: str = Field(default="", max_length=4000)
    published: bool


def seed_products(db):
    rows = json.loads(Path(__file__).with_name("catalogue_seed.json").read_text())
    if db.query(Product.id).first():
        # Upgrade only the original seed text; owners can edit or remove any grade.
        brush = db.get(Product, "carbon-brushes")
        seed = next(row for row in rows if row["id"] == "carbon-brushes")
        if brush:
            for field in ("specifications", "specifications_hi"):
                updated = seed[field]
                if getattr(brush, field) == updated.replace("EG224, ", "", 1):
                    setattr(brush, field, updated)
            if db.is_modified(brush):
                db.commit()
        return
    db.add_all(Product(**row) for row in rows)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        if not db.query(Product.id).first():
            raise


def products(db, public):
    query = db.query(Product)
    if public:
        query = query.filter(Product.published.is_(True))
    settings = get_settings()
    media = {a.slot_key: a for a in db.query(MediaAsset).filter_by(section="product")}
    result = []
    for row in query.order_by(Product.position, Product.name, Product.id):
        image = row.image_url
        if not row.image_key and row.id in media and not media[row.id].storage_key.startswith("seeded/"):
            image = resolve_public_url(media[row.id].public_url, settings)
        elif row.image_key:
            image = resolve_public_url(image, settings)
        result.append({**{k: getattr(row, k) for k in Details.model_fields},
                       "id": row.id, "image_url": image, "revision": row.revision})
    return result


def catalogue_router(require_admin):
    router = APIRouter(prefix="/api")

    @router.get("/products")
    def public_list(db: Session = Depends(get_db)):
        return products(db, True)

    @router.get("/admin/products", dependencies=[Depends(require_admin)])
    def admin_list(db: Session = Depends(get_db)):
        return products(db, False)

    @router.put("/admin/products/{product_id}", dependencies=[Depends(require_admin)])
    async def save(product_id: str, details: str = Form(...), revision: int = Form(...),
                   photo: UploadFile = File(None), db: Session = Depends(get_db)):
        try:
            data = Details.model_validate_json(details)
        except ValidationError:
            raise HTTPException(422, "Check the name, description and field lengths.")
        if data.category not in ALLOWED_CATEGORIES:
            raise HTTPException(422, "Choose a product category.")
        row = db.get(Product, product_id)
        if (row.revision if row else 0) != revision:
            raise HTTPException(409, "This item changed. Reload the catalogue before editing.")
        if not row:
            try:
                UUID(product_id)
            except ValueError:
                raise HTTPException(422, "Invalid product identifier.")
            if not photo:
                raise HTTPException(422, "Choose a product photo.")
            row = Product(id=product_id)
            db.add(row)
        stored = None
        settings = get_settings()
        old_key, old_backend = row.image_key, row.image_backend
        if photo:
            if Path(photo.filename or "").suffix.lower() not in (".png", ".jpg", ".jpeg", ".webp"):
                raise HTTPException(422, "Choose a JPEG, PNG or WebP photo.")
            stored = await save_upload(photo, "catalogue", product_id, settings)
            row.image_url, row.image_key, row.image_backend = stored.public_url, stored.storage_key, stored.storage_backend
        for key, value in data.model_dump().items():
            setattr(row, key, value)
        try:
            db.commit()
        except Exception as error:
            db.rollback()
            if stored:
                delete_stored_file(stored.storage_backend, stored.storage_key, settings)
            if isinstance(error, (StaleDataError, IntegrityError)):
                raise HTTPException(409, "This item changed. Reload the catalogue before editing.")
            raise
        if stored and old_key:
            delete_stored_file(old_backend, old_key, settings)
        return {"id": row.id, "revision": row.revision}

    return router
