"use client";
import {useEffect,useState} from "react";
import {Header} from "@/components/layout/header";
import {Footer} from "@/components/layout/footer";
import {DeliverySection} from "@/components/sections/delivery-section";
import {PageControls} from "@/components/ui/page-controls";
import {cataloguePage, CataloguePage} from "@/lib/catalogue";
import type {PastOrder} from "@/lib/past-orders";

export default function PastOrders() {
  const [lang,setLang] = useState<"en"|"hi">("en");
  const [page,setPage] = useState(1);
  const [category,setCategory] = useState("");
  const [result,setResult] = useState<CataloguePage<PastOrder> | null>(null);
  const [failed,setFailed] = useState(false);
  const [attempt,setAttempt] = useState(0);
  const hi = lang === "hi";
  useEffect(()=>{
    const request = new AbortController();
    setResult(null); setFailed(false);
    cataloguePage<PastOrder>("past-orders",page,{signal:request.signal},category)
      .then(data=>{if (!request.signal.aborted) setResult(data);})
      .catch(()=>{if (!request.signal.aborted) setFailed(true);});
    return ()=>request.abort();
  },[page,category,attempt]);

  return <div lang={lang} className="shop foundry flex flex-col min-h-screen">
    <Header lang={lang} setLang={setLang}/>
    <main className="order-gallery flex-1">{result ? <>
      <DeliverySection orders={result.items} lang={lang} category={category} onCategory={value=>{setCategory(value);setPage(1);}}/>
      <div className="shop-width"><PageControls page={page} hasNext={result.has_next} onPage={setPage} hi={hi}/></div>
    </> : <p className="shop-width order-sheet" role="status">{failed ? <>
      {hi ? "ऑर्डर अभी उपलब्ध नहीं हैं। " : "Orders are temporarily unavailable. "}
      <button onClick={()=>setAttempt(n=>n+1)}>{hi ? "फिर कोशिश करें" : "Try again"}</button>
    </> : hi ? "ऑर्डर लोड हो रहे हैं…" : "Loading orders…"}</p>}</main>
    <Footer lang={lang}/>
  </div>;
}
