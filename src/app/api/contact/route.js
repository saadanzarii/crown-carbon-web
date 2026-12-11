import nodemailer from "nodemailer";
import { leadSources } from "@/lib/lead-source";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(request) {
  try {
    const body = await request.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const company = typeof body?.company === "string" ? body.company.trim() : "";
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
    const category = typeof body?.category === "string" ? body.category.trim() : "custom-solution";
    const message = typeof body?.message === "string" ? body.message.trim() : "";

    if (!name || !email || !message) {
      return Response.json(
        { error: "Name, email, and message are required." },
        { status: 400 }
      );
    }

    if (!EMAIL_PATTERN.test(email)) {
      return Response.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    // Optional server-side forward to FastAPI if BACKEND_URL is set
    const backendUrl = (process.env.BACKEND_URL || (process.env.VERCEL === "1" ? "https://crown-carbon-api.onrender.com" : "")).trim().replace(/\/$/, "");
    if (backendUrl) {
      const forwardRes = await fetch(`${backendUrl}/api/inquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, company, email, phone, category, message, attribution: body.attribution }),
      });
      const forwardBody = await forwardRes.json().catch(() => ({}));
      return Response.json(forwardBody, { status: forwardRes.status });
    }

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      return Response.json(
        {
          error:
            "Contact backend is not configured yet. Start the FastAPI backend or configure EMAIL_USER and EMAIL_PASS in .env.local.",
        },
        { status: 503 }
      );
    }

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const safeName = escapeHtml(name);
    const safeCompany = escapeHtml(company || "Not provided");
    const safeEmail = escapeHtml(email);
    const safePhone = escapeHtml(phone || "Not provided");
    const safeMessage = escapeHtml(message).replace(/\n/g, "<br>");

    const attribution = body.attribution;
    const sourceLabel = attribution?.consent === true && attribution.notice_version === "v1"
      && typeof attribution.source === "string" && Object.hasOwn(leadSources, attribution.source)
      ? leadSources[attribution.source] : null;

    const companyMailOptions = {
      from: process.env.EMAIL_USER,
      to: "crowncarbonbrush@gmail.com",
      replyTo: email,
      subject: `New Contact Form Submission from ${name}`,
      html: `
        <h2>New Contact Form Submission</h2>
        <p><strong>Name:</strong> ${safeName}</p>
        <p><strong>Company:</strong> ${safeCompany}</p>
        <p><strong>Email:</strong> ${safeEmail}</p>
        <p><strong>Phone:</strong> ${safePhone}</p>
        ${sourceLabel ? "<p><strong>Enquiry source:</strong> " + sourceLabel + "</p>" : ""}
        <p><strong>Message:</strong></p>
        <p>${safeMessage}</p>
      `,
    };

    const customerMailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Thank you for contacting Crown Carbon Brush",
      html: `
        <h2>Thank you for your inquiry</h2>
        <p>Dear ${safeName},</p>
        <p>Thank you for contacting Crown Carbon Brush. We have received your inquiry and will get back to you within 24 hours.</p>
        <p><strong>Your message:</strong></p>
        <p>${safeMessage}</p>
        <br>
        <p>Best regards,<br>Crown Carbon Brush Team</p>
        <hr>
        <p style="color: #666; font-size: 12px;">
          Crown Carbon Brush<br>
          Malad West, Mumbai, 400095, India<br>
          Phone: +91 7400202234 | +91 9224245981
        </p>
      `,
    };

    await transporter.sendMail(companyMailOptions);
    await transporter.sendMail(customerMailOptions);

    return Response.json(
      { message: "Email sent successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error processing contact form:", error);
    return Response.json(
      { error: "Failed to process inquiry. Please try again later." },
      { status: 500 }
    );
  }
}
