import "server-only";
import nodemailer from "nodemailer";
import { workshopEmail } from "@/lib/workshop";

const zohoServers = new Set(["smtp.zoho.in", "smtppro.zoho.in", "smtp.zoho.com", "smtppro.zoho.com"]);

export function workshopMailer() {
  const zohoHost = process.env.ZOHO_SMTP_HOST?.trim().toLowerCase();
  const zohoPassword = process.env.ZOHO_SMTP_PASSWORD?.trim();
  let host, user, pass;
  if (zohoHost && zohoPassword) {
    if (!zohoServers.has(zohoHost)) return null;
    host = zohoHost;
    user = workshopEmail;
    pass = zohoPassword;
  } else {
    host = "smtp.gmail.com";
    user = process.env.EMAIL_USER?.trim();
    pass = process.env.EMAIL_PASS?.replace(/\s/g, "");
  }
  if (!user || !pass) return null;
  return {
    from: { name: "Crown Carbon Brush", address: user },
    transport: nodemailer.createTransport({
      host, port: 465, secure: true, auth: { user, pass },
      connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 15000,
    }),
  };
}
