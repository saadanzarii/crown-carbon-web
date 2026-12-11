import { workshopEmail } from "@/lib/workshop";
import type { Metadata } from "next";
import { CookieChoice } from "@/components/layout/cookie-choice";
export const metadata: Metadata = {title:"Privacy and cookies | Crown Carbon Brush",alternates:{canonical:"/privacy"}};

export default function Privacy() {
  return <main className="privacy-page">
    <a href="/">← Crown Carbon Brush</a><h1>Privacy and cookies</h1>
    <h2>When you request a quote</h2>
    <p>We save your name, email and brush requirements, along with any company name and phone number you provide. Our workshop uses these details to respond, prepare a quotation and follow up on your request. Our hosting and email providers help us store and deliver enquiries.</p>
    <h2>How you found us</h2>
    <p>If you allow the optional cookie, it remembers a source such as Google, WhatsApp or a directory for this browser session. We save that label with a quote only when you submit it. You can still request a quote if you decline.</p>
    <p>We remember your cookie choice for 180 days. You can change it below. Declining clears the source cookie for future requests. To ask about an enquiry already sent, contact the workshop.</p>
    <CookieChoice lang="en"/>
    <h2>Contact the workshop</h2>
    <a href={"mailto:" + workshopEmail}>{workshopEmail}</a>
  </main>;
}
