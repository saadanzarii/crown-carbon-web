"use client";
import { useEffect, useState } from "react";
import { catalogueRequest, Product } from "@/lib/catalogue";
import { readBrushGrades } from "@/lib/brush-grades";
import { getApiBaseUrl } from "@/lib/api";
import defaults from "../../../backend/app/catalogue_seed.json";

type Props = {lang: "en" | "hi"; onEnquire: (category: string, message: string) => void};

export function ProductsSection({lang, onEnquire}: Props) {
  const hi = lang === "hi";
  const [rows, setRows] = useState<Product[]>([]);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const request = getApiBaseUrl() ? catalogueRequest("products", {signal: controller.signal})
      : Promise.resolve(defaults.map(item => ({...item, revision: 1})));
    request.then(items => {if (!controller.signal.aborted) {setRows(items); setStatus("ready");}})
      .catch(() => {if (!controller.signal.aborted) setStatus("error");});
    return () => controller.abort();
  }, [attempt]);
  return <section id="products" className="cc-catalogue">
    <div className="cc-inner">
      <header className="section-intro"><div><h2>{hi ? "ब्रश सूची" : "Brush catalogue"}</h2>
      </div></header>
      {status === "loading" && <p role="status">{hi ? "लोड हो रहा है…" : "Loading products…"}</p>}
      {status === "error" && <p role="alert">{hi ? "सूची लोड नहीं हुई। " : "The catalogue could not be loaded. "}
        <button onClick={() => {setStatus("loading"); setAttempt(attempt + 1);}}>{hi ? "फिर कोशिश करें" : "Try again"}</button></p>}
      {status === "ready" && !rows.some(p=>p.category==="carbon-brushes") && <p>{hi ? "उपलब्धता के लिए संपर्क करें।" : "Contact us for component availability."}</p>}
      <div className="cc-grid" aria-live="polite">{rows.filter(p=>p.category==="carbon-brushes").map(item => {
        const name = (hi && item.name_hi) || item.name;
        const grades = readBrushGrades(item.specifications);
        const description = (hi && item.description_hi) || item.description;
        const original = defaults.find(p=>p.id===item.id);
        const seedDescription = hi ? original?.description_hi : original?.description;
        const summary = description === seedDescription
          ? (hi ? "मोटर और जनरेटर के लिए। सामान्य और विशेष माप में उपलब्ध।" : "For motors and generators. Standard sizes and custom fits.")
          : description;
        return <article key={item.id} className="brush-listing">
          <figure><img src={item.image_url} alt={name} loading="lazy"/></figure>
          <div className="brush-copy"><h3>{name}</h3><p>{summary}</p>
          {grades.length > 0 && <div className="brush-grades"><h4>{hi ? "ग्रेड" : "Brush grades"}</h4>
            <ul>{grades.map(grade=><li key={grade}>{grade}</li>)}</ul>
          </div>}
          <button className="cc-action" onClick={() => {
            onEnquire(item.category, hi ? `मुझे ${name} का कोटेशन चाहिए।` : `Please quote for ${name}.`);
            document.getElementById("contact")?.scrollIntoView({behavior:"smooth"});
          }}>{hi ? "कोटेशन माँगें" : "Request a quote"} <span aria-hidden="true">↗</span></button></div>
        </article>;
      })}</div>
      <aside className="related-parts"><h3>{hi?"साथ में उपलब्ध":"Also available"}</h3>
        <ul>{(hi ? ["ब्रश होल्डर","स्प्रिंग","स्लिप रिंग"] : ["Brush holders","Springs","Slip rings"]).map(part=><li key={part}>{part}</li>)}</ul>
      </aside>
    </div>
  </section>;
}
