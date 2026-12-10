from __future__ import annotations

from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


ALLOWED_SECTIONS = ("product", "hero", "about", "delivery")
ALLOWED_CATEGORIES = (
    "carbon-brushes",
    "brush-holders",
    "slip-rings",
    "springs",
    "custom-solution",
)


class MediaAssetOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    section: str
    slot_key: str
    title: str
    alt_text: str
    storage_backend: str
    storage_key: str
    url: str
    mime_type: str
    size_bytes: int
    sort_order: int
    updated_at: datetime


LeadSource = Literal["google", "google_business_profile", "other_search", "linkedin", "indiamart",
                     "tradeindia", "whatsapp", "email", "referral", "direct_unknown"]


class QuoteAttribution(BaseModel):
    model_config = ConfigDict(extra="forbid")

    source: LeadSource
    consent: Literal[True]
    notice_version: Literal["v1"]


class InquiryCreate(BaseModel):
    attribution: Optional[QuoteAttribution] = None
    name: str = Field(..., min_length=1, max_length=120)
    company: Optional[str] = Field(default=None, max_length=160)
    email: EmailStr
    phone: Optional[str] = Field(default=None, max_length=40)
    category: str = Field(default="carbon-brushes", max_length=80)
    message: str = Field(..., min_length=5, max_length=5000)

    @field_validator("name", "message", "category")
    @classmethod
    def strip_required_text(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Field cannot be blank")
        return cleaned

    @field_validator("company", "phone")
    @classmethod
    def strip_optional_text(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None

    @field_validator("category")
    @classmethod
    def validate_category(cls, value: str) -> str:
        normalized = value.lower().strip()
        return normalized if normalized in ALLOWED_CATEGORIES else "custom-solution"


class InquiryResponse(BaseModel):
    id: int
    status: str
    message: str
    email_queued: bool


class InquiryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    company: Optional[str]
    email: str
    phone: Optional[str]
    category: str
    message: str
    email_sent: bool
    email_error: Optional[str]
    created_at: datetime
