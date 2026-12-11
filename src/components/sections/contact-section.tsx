"use client";

import { ArrowUpRight, Phone, Mail, MapPin } from "lucide-react";
import { workshopEmail, workshopMap } from "@/lib/workshop";
import { categories } from "@/lib/catalogue";
import { useState, useEffect, ChangeEvent, FormEvent } from "react";
import { translations } from "@/lib/translations";
import { submitInquiry } from "@/lib/api";

export interface EnquiryPrefill {
  category: string;
  message: string;
  timestamp: number;
}

interface ContactSectionProps {
  lang: "en" | "hi";
  prefill?: EnquiryPrefill | null;
}

interface FormData {
  name: string;
  company: string;
  email: string;
  phone: string;
  message: string;
  category: string;
}

interface SubmitStatus {
  type: "success" | "error";
  message: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactSection({ lang, prefill }: ContactSectionProps) {
  const [formData, setFormData] = useState<FormData>({
    name: "",
    company: "",
    email: "",
    phone: "",
    message: "",
    category: "carbon-brushes",
  });
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus | null>(null);

  const t = translations[lang].contact;

  useEffect(() => {
    if (!prefill) return;
    setFormData((prev) => ({
      ...prev,
      category: prefill.category || prev.category,
      message: prefill.message || prev.message,
    }));
    setSubmitStatus(null);
  }, [prefill]);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitStatus(null);

    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedMessage = formData.message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setSubmitStatus({
        type: "error",
        message: t.requiredMsg,
      });
      return;
    }

    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setSubmitStatus({
        type: "error",
        message:
          lang === "hi"
            ? "कृपया एक मान्य ईमेल पता दर्ज करें।"
            : "Please enter a valid email address.",
      });
      return;
    }

    if (trimmedMessage.length < 5) {
      setSubmitStatus({
        type: "error",
        message:
          lang === "hi"
            ? "कृपया अपनी आवश्यकता का थोड़ा और विवरण दर्ज करें।"
            : "Please enter at least 5 characters describing your requirement.",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await submitInquiry({
        name: trimmedName,
        company: formData.company.trim(),
        email: trimmedEmail,
        phone: formData.phone.trim(),
        category: formData.category,
        message: trimmedMessage,
      });

      if (result.ok) {
        setSubmitStatus({
          type: "success",
          message: t.successMsg,
        });
        setFormData({
          name: "",
          company: "",
          email: "",
          phone: "",
          message: "",
          category: "carbon-brushes",
        });
      } else {
        setSubmitStatus({
          type: "error",
          message: result.error || t.errorMsg,
        });
      }
    } catch {
      setSubmitStatus({
        type: "error",
        message: t.errorMsg,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const hi = lang === "hi";
  return <section id="contact" className="shop-contact"><div className="shop-width contact-grid">
    <div><h2>{hi?"वर्कशॉप से बात करें":"Talk to the workshop"}</h2>
    <p>{hi?"कोटेशन के लिए ब्रश का माप, मात्रा और डिलीवरी का शहर बताएँ।":"For a quote, share the brush size, quantity and delivery city."}</p>
    <address><a href="tel:+917400202234"><Phone size={18}/> +91 74002 02234</a><a href="tel:+919224245981"><Phone size={18}/> +91 92242 45981</a><a href={"mailto:" + workshopEmail}><Mail size={18} aria-hidden="true"/>{workshopEmail}</a><a href={workshopMap} className="workshop-location"><MapPin size={18} aria-hidden="true"/><span>{t.officeVal}<br/><u>{hi ? "Google Maps पर देखें" : "View workshop on Google Maps"}</u></span></a></address></div>
    <form onSubmit={handleSubmit}><h3>{hi?"कोटेशन माँगें":"Request a quote"}</h3>
    <div className="contact-fields">{(["name","email","phone","company"] as const).map((id,i)=><label key={id}>{[t.formName,t.formEmail,t.formPhone,t.formCompany][i]}
    <input id={id} name={id} type={id==="phone"?"tel":id==="email"?"email":"text"} autoComplete={["name","email","tel","organization"][i]} required={i<2} value={formData[id]} onChange={handleChange}/></label>)}</div>
    <label>{hi?"पार्ट":"Part"}<select id="category" value={formData.category} onChange={handleChange}>{Object.entries(categories).map(([id,names])=><option key={id} value={id}>{names[hi?1:0]}</option>)}</select></label>
    <label>{hi?"आपको क्या चाहिए?":"What do you need?"}<textarea id="message" rows={3} required minLength={5} placeholder={hi?"पार्ट, साइज़ और मात्रा":"Part, size and quantity"} value={formData.message} onChange={handleChange}/></label>
    <small>{hi ? "हम आपकी जानकारी का उपयोग इस कोटेशन के लिए करेंगे।" : "We’ll use your details to respond to this quote request."} <a href="/privacy">{hi ? "गोपनीयता" : "Privacy details"}</a></small>
    {submitStatus && <p role="status">{submitStatus.message}</p>}
    <button disabled={isSubmitting} className="shop-primary">{isSubmitting?t.formSubmitting:hi?"पूछताछ भेजें":"Send enquiry"}<ArrowUpRight size={18}/></button>
    </form></div></section>;
}
