"use client";
import { useState } from "react";
import { ArrowDownRight, ArrowUpRight, MessageCircle } from "lucide-react";
import { brushQuoteChat } from "@/lib/workshop";
import type { MediaAsset } from "@/lib/api";

export function HeroSection({lang,media=[]}: {lang:"en"|"hi"; media?:MediaAsset[]}) {
  const hi=lang==="hi";
  const custom=media.find(item=>item.section==="hero" && item.slot_key==="hero-1" && !item.storage_key.startsWith("seeded/"));
  const [failed,setFailed]=useState("");
  const photo=custom && custom.url!==failed ? custom.url : "/product-imgs/carbon_brush.png";
  return <>
    <section className="foundry-cover">
      <img src={photo} alt={custom?.url===photo ? custom.alt_text : hi?"कॉपर तार और टर्मिनल वाले कार्बन ब्रश":"Carbon brush bodies with copper leads and terminals"} onError={()=>setFailed(photo)}/>
      <div className="shop-width cover-inner">
        <h1>
          {hi ? "औद्योगिक कार्बन ब्रश।" : "Industrial carbon brushes."}{" "}
          <em>{hi ? "मुंबई में निर्मित।" : "Made in Mumbai."}</em>
        </h1>
        <p>{hi
          ? "हम पूरे भारत में सप्लाई करते हैं। सीधे वर्कशॉप से कोटेशन के लिए ब्रश की फ़ोटो, माप और मात्रा भेजें।"
          : "We dispatch across India. Send a photo, size and quantity for a quote directly from our workshop."}</p>
        <div className="hero-links">
          <a className="shop-primary" href={brushQuoteChat(lang)}>
            <MessageCircle size={18} aria-hidden="true"/>{hi ? "WhatsApp पर ब्रश की फ़ोटो भेजें" : "Send a brush photo on WhatsApp"}
          </a>
          <a className="shop-secondary" href="#contact">
            {hi ? "कोटेशन माँगें" : "Request a quote"}<ArrowUpRight size={18} aria-hidden="true"/>
          </a>
          <a className="hero-catalogue" href="#products">
            {hi ? "ब्रश देखें" : "View brushes"}<ArrowDownRight size={16} aria-hidden="true"/>
          </a>
        </div>
      </div>
    </section>
    <dl className="production-totals shop-width">
      <div><dt>{hi?"वर्ष कार्बन ब्रश बनाने का अनुभव":"Years making carbon brushes"}</dt><dd>25<span>+</span></dd></div>
      <div><dt>{hi?"अब तक फैक्ट्रियों को भेजे गए पार्ट":"Parts delivered to factories to date"}</dt><dd>5,00,000<span>+</span></dd></div>
      <div><dt>{hi?"मुंबई से सीधी सप्लाई":"Direct supply from Mumbai"}</dt><dd>{hi?"पूरे भारत में":"Pan-India"}</dd></div>
    </dl></>;
}
