from datetime import datetime
from pathlib import Path
import re
from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, File, Form, HTTPException, Response, UploadFile
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload

from .config import get_settings
from .database import get_db
from .pagination import PageNumber, page_result, page_rows
from .models import MediaAsset, PastOrder
from .schemas import ALLOWED_CATEGORIES
from .storage import delete_stored_file, resolve_public_url, save_upload


def serialize(asset, private=False):
    order = asset.past_order
    # Older deliveries stored a free-form caption, sometimes prefixed with quantity and month.
    size, month, caption = None, None, asset.alt_text
    if not order:
        fields = caption.split(" · ", 2)
        match = re.fullmatch(r"([\d,]+) pieces", fields[0])
        if match and len(fields) > 1:
            try:
                month = datetime.strptime(fields[1], "%B %Y").strftime("%Y-%m")
                size = int(match.group(1).replace(",", ""))
                caption = fields[2] if len(fields) > 2 else ""
            except ValueError:
                pass
    result = dict(id=asset.id, title=asset.title, image_url=resolve_public_url(asset.public_url, get_settings()),
                  category=order.category if order else None, description=order.description if order else caption,
                  batch_size=order.batch_size if order else size, dispatch_month=order.dispatch_month if order else month,
                  is_sample=asset.slot_key == "local-preview-carbon-brush-sample")
    if private:
        result["user_id"] = order.user_id if order else None
    return result


def list_orders(db, page, private=False, category=""):
    rows = db.query(MediaAsset).options(joinedload(MediaAsset.past_order)).filter_by(section="delivery")
    if category:
        rows = rows.join(MediaAsset.past_order).filter(PastOrder.category == category)
    items, more = page_rows(rows.order_by(MediaAsset.updated_at.desc(), MediaAsset.id.desc()), page)
    return page_result([serialize(row, private) for row in items], more, page)


def past_orders_router(require_admin):
    router = APIRouter(prefix="/api")
    protected = [Depends(require_admin)]

    @router.get("/past-orders")
    def published(response: Response, page: PageNumber = None, category: str = "", db: Session = Depends(get_db)):
        response.headers["Cache-Control"] = "no-store"
        return list_orders(db, page, category=category)

    @router.get("/admin/past-orders", dependencies=protected)
    def managed(response: Response, page: PageNumber = None, db: Session = Depends(get_db)):
        response.headers["Cache-Control"] = "private, no-store"
        return list_orders(db, page, private=True)

    @router.post("/admin/past-orders", dependencies=protected, status_code=201)
    async def publish(request_id: UUID = Form(...), title: str = Form(..., max_length=160),
                      category: str = Form(...), batch_size: int = Form(..., ge=1, le=999999999),
                      dispatch_month: str = Form(..., pattern=r"^[0-9]{4}-(0[1-9]|1[0-2])$"),
                      description: str = Form("", max_length=2000), user_id: Optional[str] = Form(None, max_length=120),
                      file: UploadFile = File(...), db: Session = Depends(get_db)):
        if not title.strip() or category not in ALLOWED_CATEGORIES:
            raise HTTPException(422, "Enter a title and choose a category.")
        if Path(file.filename or "").suffix.lower() not in (".png", ".jpg", ".jpeg", ".webp"):
            raise HTTPException(422, "Choose a JPEG, PNG or WebP image.")
        slot = str(request_id)
        def existing():
            return db.query(MediaAsset).filter_by(section="delivery", slot_key=slot).first()
        previous = existing()
        if previous:
            return serialize(previous, True)
        settings = get_settings()
        stored = await save_upload(file, "delivery", slot, settings)
        asset = MediaAsset(section="delivery", slot_key=slot, title=title.strip(), alt_text=title.strip(),
                           storage_backend=stored.storage_backend, storage_key=stored.storage_key,
                           public_url=stored.public_url, mime_type=stored.mime_type, size_bytes=stored.size_bytes)
        asset.past_order = PastOrder(category=category, description=description.strip(), batch_size=batch_size,
                                     dispatch_month=dispatch_month, user_id=(user_id or "").strip() or None)
        db.add(asset)
        try:
            db.commit()
        except Exception as error:
            db.rollback()
            delete_stored_file(stored.storage_backend, stored.storage_key, settings)
            if isinstance(error, IntegrityError):
                winner = existing()
                if winner:
                    return serialize(winner, True)
            raise
        return serialize(asset, True)

    return router
