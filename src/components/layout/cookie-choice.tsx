"use client";
import { useEffect, useRef, useState } from "react";
import { chooseSourceCookies, rememberVisit, sourceChoice } from "@/lib/lead-source";

export function CookieChoice({lang}: {lang:"en"|"hi"}) {
  const hi = lang === "hi";
  const [open,setOpen] = useState(false);
  const settings = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const openedFromSettings = useRef(false);
  useEffect(()=>{
    if (sourceChoice() === null) setOpen(true);
    else rememberVisit();
  },[]);
  useEffect(()=>{
    if (open && openedFromSettings.current) heading.current?.focus();
  },[open]);
  function choose(choice:"allow"|"decline") {
    chooseSourceCookies(choice);
    setOpen(false);
    if (openedFromSettings.current) settings.current?.focus();
    openedFromSettings.current = false;
  }
  return <>
    <button type="button" ref={settings} aria-expanded={open} onClick={()=>{
      openedFromSettings.current = true; setOpen(true);
    }}>{hi ? "कुकी सेटिंग" : "Cookie settings"}</button>
    {open && <section className="cookie-notice" aria-labelledby="cookie-heading">
      <h2 id="cookie-heading" ref={heading} tabIndex={-1}>{hi ? "वैकल्पिक कुकी" : "Optional cookie"}</h2>
      <p>{hi ? "अगर आप अनुमति दें, तो हम याद रखेंगे कि आप यहाँ कैसे पहुँचे। कोटेशन माँगने पर यह जानकारी आपकी पूछताछ के साथ सहेजी जाएगी।" : "May we remember how you found our workshop? If you request a quote, we’ll save that source with your enquiry."}</p>
      <a href="/privacy">{hi ? "गोपनीयता जानकारी" : "Privacy details"}</a>
      <div><button type="button" onClick={()=>choose("decline")}>{hi ? "अस्वीकार करें" : "Decline"}</button>
        <button type="button" onClick={()=>choose("allow")}>{hi ? "अनुमति दें" : "Allow"}</button></div>
    </section>}
  </>;
}
