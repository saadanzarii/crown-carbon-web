from __future__ import annotations

import html
import logging
import smtplib
from email.message import EmailMessage

from .config import Settings
from .database import SessionLocal
from .models import Inquiry

logger = logging.getLogger(__name__)


def smtp_is_configured(settings: Settings) -> bool:
    return bool(settings.smtp_user.strip() and settings.smtp_pass.strip())


def send_inquiry_emails_task(inquiry_id: int, settings: Settings) -> None:
    """Send company notification and customer auto-reply in the background."""
    if not smtp_is_configured(settings):
        return

    db = SessionLocal()
    try:
        inquiry = db.query(Inquiry).filter(Inquiry.id == inquiry_id).first()
        if inquiry is None:
            return

        escaped_name = html.escape(inquiry.name)
        escaped_company = html.escape(inquiry.company or "Not provided")
        escaped_email = html.escape(inquiry.email)
        escaped_phone = html.escape(inquiry.phone or "Not provided")
        escaped_category = html.escape(inquiry.category)
        escaped_message = html.escape(inquiry.message).replace("\n", "<br>")

        company_msg = EmailMessage()
        company_msg["Subject"] = f"New Technical Inquiry ({inquiry.category}) from {inquiry.name}"
        company_msg["From"] = settings.smtp_user
        company_msg["To"] = settings.company_email
        company_msg["Reply-To"] = inquiry.email
        company_msg.set_content(
            f"New Contact Form Submission\n\n"
            f"Name: {inquiry.name}\n"
            f"Company: {inquiry.company or 'Not provided'}\n"
            f"Email: {inquiry.email}\n"
            f"Phone: {inquiry.phone or 'Not provided'}\n"
            f"Category: {inquiry.category}\n\n"
            f"Message:\n{inquiry.message}\n"
        )
        company_msg.add_alternative(
            f"""
            <h2>New Technical Inquiry</h2>
            <p><strong>Name:</strong> {escaped_name}</p>
            <p><strong>Company:</strong> {escaped_company}</p>
            <p><strong>Email:</strong> {escaped_email}</p>
            <p><strong>Phone:</strong> {escaped_phone}</p>
            <p><strong>Category:</strong> {escaped_category}</p>
            <p><strong>Message:</strong></p>
            <p>{escaped_message}</p>
            """,
            subtype="html",
        )

        customer_msg = EmailMessage()
        customer_msg["Subject"] = "Thank you for contacting Crown Carbon Brush"
        customer_msg["From"] = settings.smtp_user
        customer_msg["To"] = inquiry.email
        customer_msg.set_content(
            f"Dear {inquiry.name},\n\n"
            f"Thank you for contacting Crown Carbon Brush. We have received your inquiry "
            f"(Reference #{inquiry.id}) and will get back to you within 24 business hours.\n\n"
            f"Best regards,\nCrown Carbon Brush Team\n"
            f"Malad West, Mumbai, 400095, India"
        )
        customer_msg.add_alternative(
            f"""
            <h2>Thank you for your inquiry</h2>
            <p>Dear {escaped_name},</p>
            <p>Thank you for contacting Crown Carbon Brush. We have received your inquiry
            (Reference <strong>#{inquiry.id}</strong>) and will get back to you within 24 business hours.</p>
            <p><strong>Your message:</strong></p>
            <p>{escaped_message}</p>
            <br>
            <p>Best regards,<br>Crown Carbon Brush Team</p>
            <hr>
            <p style="color: #666; font-size: 12px;">
              Crown Carbon Brush<br>
              Malad West, Mumbai, 400095, India<br>
              Phone: +91 7400202234 | +91 9224245981
            </p>
            """,
            subtype="html",
        )

        with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=15) as server:
            server.ehlo()
            server.starttls()
            server.ehlo()
            server.login(settings.smtp_user, settings.smtp_pass)
            server.send_message(company_msg)
            server.send_message(customer_msg)

        inquiry.email_sent = True
        inquiry.email_error = None
        db.commit()
    except Exception as exc:  # noqa: BLE001
        logger.exception("Failed to send inquiry notification email for inquiry_id=%s", inquiry_id)
        try:
            inquiry = db.query(Inquiry).filter(Inquiry.id == inquiry_id).first()
            if inquiry is not None:
                inquiry.email_sent = False
                inquiry.email_error = str(exc)[:480]
                db.commit()
        except Exception:  # noqa: BLE001
            db.rollback()
    finally:
        db.close()
