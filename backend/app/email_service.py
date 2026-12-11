from __future__ import annotations

import logging
import smtplib
import ssl
from email.message import EmailMessage

import httpx
from sqlalchemy import select
from sqlalchemy.orm import Session

from .config import Settings
from .database import SessionLocal
from .models import Inquiry, InquiryEmailReceipt

logger = logging.getLogger(__name__)


def smtp_is_configured(settings: Settings) -> bool:
    return bool(settings.smtp_user.strip() and settings.smtp_pass.strip())


def mail_is_configured(settings: Settings) -> bool:
    if settings.quote_mail_url:
        return settings.quote_mail_url.startswith("https://") and bool(settings.quote_mail_token)
    return smtp_is_configured(settings)


def quote_message(inquiry: Inquiry, recipient: str, settings: Settings) -> EmailMessage:
    part = inquiry.category.replace("-", " ").capitalize()
    details = f"Part: {part}\n\n{inquiry.message}"
    msg = EmailMessage()
    msg["From"] = settings.smtp_user or settings.company_email
    if recipient == "customer":
        msg["To"] = inquiry.email
        msg["Reply-To"] = settings.company_email
        msg["Subject"] = f"Your Crown Carbon Brush quote request #{inquiry.id}"
        msg.set_content(
            f"Hello {inquiry.name},\n\nWe received your quote request #{inquiry.id}. "
            f"Our workshop will review the details and reply with pricing.\n\n"
            f"Your request\n{details}\n\nYou can reply to this email with any corrections.\n"
            "Best regards,\nCrown Carbon Brush\n"
            f"{settings.company_email} | https://crowncarbonbrush.in\n"
            "+91 74002 02234 | +91 92242 45981"
        )
    else:
        msg["To"] = settings.company_email
        msg["Reply-To"] = inquiry.email
        msg["Subject"] = f"New Crown Carbon Brush quote request #{inquiry.id}"
        msg.set_content(
            f"Name: {inquiry.name}\nEmail: {inquiry.email}\n"
            f"Phone: {inquiry.phone or 'Not provided'}\nCompany: {inquiry.company or 'Not provided'}\n\n{details}"
        )
    return msg


def send_message(msg: EmailMessage, settings: Settings) -> None:
    if settings.quote_mail_url:
        if not mail_is_configured(settings):
            raise ValueError("Incomplete HTTPS mail configuration")
        res = httpx.post(
            settings.quote_mail_url, timeout=35, follow_redirects=False,
            headers={"Authorization": f"Bearer {settings.quote_mail_token}"},
            json={"to": str(msg["To"]), "replyTo": str(msg["Reply-To"]),
                  "subject": str(msg["Subject"]), "text": msg.get_content()},
        )
        res.raise_for_status()
        if res.json().get("accepted") is not True:
            raise ValueError("Mail relay did not acknowledge the message")
        return

    with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=15) as server:
        server.starttls(context=ssl.create_default_context())
        server.login(settings.smtp_user, settings.smtp_pass)
        server.send_message(msg)


class QuoteMailError(Exception):
    pass


def deliver_quote_email(db: Session, inquiry_id: int, recipient: str, settings: Settings) -> str:
    # Serialize sends for one quote, including an admin retry during a background send.
    inquiry = db.scalar(select(Inquiry).where(Inquiry.id == inquiry_id).with_for_update())
    if inquiry is None:
        return "missing"
    if inquiry.email_sent or db.get(InquiryEmailReceipt, (inquiry_id, recipient)):
        return "already_sent"
    try:
        send_message(quote_message(inquiry, recipient, settings), settings)
    except Exception as exc:
        inquiry.email_error = f"{recipient.capitalize()} email failed ({type(exc).__name__})"
        db.commit()
        raise QuoteMailError(inquiry_id) from exc

    db.add(InquiryEmailReceipt(inquiry_id=inquiry_id, recipient=recipient))
    other = "workshop" if recipient == "customer" else "customer"
    inquiry.email_sent = db.get(InquiryEmailReceipt, (inquiry_id, other)) is not None
    if inquiry.email_sent:
        inquiry.email_error = None
    elif not (inquiry.email_error or "").startswith(f"{other.capitalize()} email failed"):
        inquiry.email_error = f"{other.capitalize()} email pending"
    db.commit()
    return "sent"


def send_inquiry_emails_task(inquiry_id: int, settings: Settings) -> None:
    for recipient in ("customer", "workshop"):
        with SessionLocal() as db:
            try:
                deliver_quote_email(db, inquiry_id, recipient, settings)
            except QuoteMailError:
                logger.warning("Failed to send %s email for inquiry %s", recipient, inquiry_id)
