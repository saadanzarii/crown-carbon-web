from __future__ import annotations

import shutil
from pathlib import Path
from typing import Dict, List

from sqlalchemy.orm import Session

from .config import BACKEND_ROOT, Settings
from .models import MediaAsset
from .storage import ALLOWED_EXTENSIONS

PUBLIC_DIR = BACKEND_ROOT.parent / "public"

DEFAULT_SEED_MEDIA: List[Dict[str, object]] = [
    {
        "section": "product",
        "slot_key": "carbon-brushes",
        "title": "Carbon Brush",
        "alt_text": "Precision machined industrial carbon brush with copper shunt",
        "source_rel": "product-imgs/carbon_brush.png",
        "sort_order": 1,
    },
    {
        "section": "product",
        "slot_key": "brush-holders",
        "title": "Carbon Brush Holder",
        "alt_text": "Cast brass and bronze carbon brush holder assembly",
        "source_rel": "product-imgs/holder.jpeg",
        "sort_order": 2,
    },
    {
        "section": "product",
        "slot_key": "slip-rings",
        "title": "Slip Ring Units",
        "alt_text": "Industrial slip ring unit for rotary power and signal transfer",
        "source_rel": "product-imgs/slip_ring_unit.png",
        "sort_order": 3,
    },
    {
        "section": "product",
        "slot_key": "springs",
        "title": "Springs",
        "alt_text": "Constant force stainless steel spring for brush holders",
        "source_rel": "product-imgs/spring.jpg",
        "sort_order": 4,
    },
    {
        "section": "hero",
        "slot_key": "hero-1",
        "title": "Industrial Manufacturing Facility 1",
        "alt_text": "Crown Carbon Brush manufacturing facility",
        "source_rel": "assets/carbon_image/carbonheader.jpeg",
        "sort_order": 1,
    },
    {
        "section": "hero",
        "slot_key": "hero-2",
        "title": "Industrial Manufacturing Facility 2",
        "alt_text": "Precision carbon brush machining and testing",
        "source_rel": "assets/carbon_image/carbon2.jpeg",
        "sort_order": 2,
    },
    {
        "section": "hero",
        "slot_key": "hero-3",
        "title": "Industrial Manufacturing Facility 3",
        "alt_text": "Industrial carbon component quality inspection",
        "source_rel": "assets/carbon_image/carbon3.jpeg",
        "sort_order": 3,
    },
    {
        "section": "about",
        "slot_key": "about-main",
        "title": "Laboratory Grade Calibration",
        "alt_text": "Crown Carbon Brush sample replication and testing",
        "source_rel": "assets/carbon_image/carbon3.jpeg",
        "sort_order": 1,
    },
]


def seed_default_media(db: Session, settings: Settings) -> None:
    """Populate media_assets from existing frontend public images if DB is empty."""
    existing_count = db.query(MediaAsset).count()
    if existing_count > 0:
        # Restore packaged photos after an ephemeral API host restarts.
        for item in DEFAULT_SEED_MEDIA:
            src = PUBLIC_DIR / str(item["source_rel"])
            key = f"seeded/{item['section']}-{item['slot_key']}{src.suffix.lower()}"
            target = Path(settings.upload_dir) / key
            if src.is_file() and not target.exists():
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(src, target)
        return

    upload_root = Path(settings.upload_dir).resolve()
    upload_root.mkdir(parents=True, exist_ok=True)

    for item in DEFAULT_SEED_MEDIA:
        src_path = PUBLIC_DIR / str(item["source_rel"])
        if not src_path.is_file():
            continue

        ext = src_path.suffix.lower()
        mime_type = ALLOWED_EXTENSIONS.get(ext, "image/jpeg")
        storage_key = f"seeded/{item['section']}-{item['slot_key']}{ext}"
        dest_path = upload_root / storage_key
        dest_path.parent.mkdir(parents=True, exist_ok=True)
        if not dest_path.exists():
            shutil.copy2(src_path, dest_path)

        asset = MediaAsset(
            section=str(item["section"]),
            slot_key=str(item["slot_key"]),
            title=str(item["title"]),
            alt_text=str(item["alt_text"]),
            storage_backend="local",
            storage_key=storage_key,
            public_url=f"/uploads/{storage_key}",
            mime_type=mime_type,
            size_bytes=dest_path.stat().st_size,
            sort_order=int(item["sort_order"]),
        )
        db.add(asset)

    db.commit()
