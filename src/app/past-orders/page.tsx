"use client";
import {useEffect,useState} from "react";
import {Header} from "@/components/layout/header";
import {Footer} from "@/components/layout/footer";
import {DeliverySection} from "@/components/sections/delivery-section";
import { catalogueRequest } from "@/lib/catalogue";
import type {PastOrder} from "@/lib/past-orders";

export default function PastOrders() {
  const [lang,setLang]=useState<"en"|"hi">("en");
  const [orders,setOrders]=useState<PastOrder[]>([]);
  const [status,setStatus]=useState("loading");
  useEffect(()=>{
    let controller:AbortController;
    function refresh() {
      controller?.abort();
      const request=new AbortController();
      controller=request;
      catalogueRequest("past-orders",{signal:request.signal}).then(items=>{
        if(!request.signal.aborted){ setOrders(items); setStatus("ready"); }
      }).catch(()=>{if(!request.signal.aborted)setStatus("error");});
    }
    refresh();
    window.addEventListener("focus",refresh);
    return ()=>{controller.abort();window.removeEventListener("focus",refresh);};
  },[]);
  return <div lang={lang} className="shop foundry flex flex-col min-h-screen">
    <Header lang={lang} setLang={setLang}/>
    <main className="order-gallery flex-1">{status==="ready" ? <DeliverySection orders={orders} lang={lang}/> : <p className="shop-width order-sheet" role="status">{status==="loading" ? (lang==="hi"?"ऑर्डर लोड हो रहे हैं…":"Loading orders…") : (lang==="hi"?"ऑर्डर अभी उपलब्ध नहीं हैं।":"Orders are temporarily unavailable.")}</p>}</main>
    <Footer lang={lang}/>
  </div>;
}
