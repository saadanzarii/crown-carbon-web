import { createHash, timingSafeEqual } from "node:crypto";
import { workshopMailer } from "@/lib/workshop-mail";

export const runtime = "nodejs";

const digest = (value) => createHash("sha256").update(value).digest();
const mailbox = /^[^\s,@;<>]+@[^\s,@;<>]+\.[^\s,@;<>]+$/;

export async function POST(request) {
  const token = process.env.QUOTE_MAIL_TOKEN;
  if (!token || !timingSafeEqual(digest(request.headers.get("authorization") || ""), digest("Bearer " + token))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const mailer = workshopMailer();
  if (!mailer) {
    return Response.json({ error: "Sender is not configured" }, { status: 503 });
  }
  const mail = await request.json().catch(() => null);
  if (!mail || typeof mail.to !== "string" || !mailbox.test(mail.to) ||
      typeof mail.replyTo !== "string" || !mailbox.test(mail.replyTo) ||
      typeof mail.subject !== "string" || /[\r\n]/.test(mail.subject) || mail.subject.length > 180 ||
      typeof mail.text !== "string" || !mail.text || mail.text.length > 12000) {
    return Response.json({ error: "Invalid quote email" }, { status: 400 });
  }
  try {
    const result = await mailer.transport.sendMail({
      from: mailer.from,
      to: mail.to, replyTo: mail.replyTo, subject: mail.subject, text: mail.text,
    });
    if (result.accepted.length === 1) return Response.json({ accepted: true });
  } catch (error) {
    console.error("Quote email rejected", error.code || "SEND_FAILED", error.responseCode || "");
  }
  return Response.json({ error: "The sender did not accept the message" }, { status: 502 });
}
