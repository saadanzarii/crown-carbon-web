"use client";
import { useState } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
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
      <h1>{hi?"कार्बन ब्रश":"Carbon brushes,"}<br/><em>{hi?"आपके माप के अनुसार।":"made to fit."}</em></h1>
      <p>{hi?"कार्बन ब्रश बनाने का 25 साल से ज़्यादा अनुभव। हर बैच में ब्रश का माप और तार की पकड़ जाँचते हैं।":"Over 25 years making carbon brushes. We check brush size and lead strength before dispatch."}</p>
      <div className="hero-links"><a className="shop-primary" href="#products">{hi?"कार्बन ब्रश देखें":"View brushes"}<ArrowDownRight size={18}/></a>
      <a className="shop-secondary" href="#contact">{hi?"बैच के लिए पूछें":"Request a quote"}<ArrowUpRight size={18}/></a></div></div>
    </section>
    <dl className="production-totals shop-width">
      <div><dt>{hi?"वर्ष कार्बन ब्रश बनाने का अनुभव":"Years making carbon brushes"}</dt><dd>25<span>+</span></dd></div>
      <div><dt>{hi?"अब तक फैक्ट्रियों को भेजे गए पार्ट":"Parts delivered to factories to date"}</dt><dd>5,00,000<span>+</span></dd></div>
      <div><dt>{hi?"मुंबई से सीधी सप्लाई":"Direct supply from Mumbai"}</dt><dd>{hi?"पूरे भारत में":"Pan-India"}</dd></div>
    </dl></>;
}
