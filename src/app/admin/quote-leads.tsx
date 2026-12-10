"use client";
import {useEffect, useState} from "react";
import {PageControls} from "@/components/ui/page-controls";
import {catalogueRequest, categories} from "@/lib/catalogue";
import {leadSources, type LeadSource} from "@/lib/lead-source";

type Lead = {
  id:number; name:string; company:string|null; email:string; phone:string|null;
  message:string; category:string; source:LeadSource|null; created_at:string;
};
type SourceCount = {source:LeadSource|null; count:number};
type Result = {items:Lead[]; has_next:boolean; last_30_days?:SourceCount[]};
const date = new Intl.DateTimeFormat("en-IN",{dateStyle:"medium",timeZone:"Asia/Kolkata"});
const channel = (source:LeadSource|null) => source ? leadSources[source] : "Source not recorded";

export function QuoteLeads({adminKey}:{adminKey:string}) {
  const [open,setOpen] = useState(false);
  const [page,setPage] = useState(1);
  const [source,setSource] = useState("");
  const [result,setResult] = useState<Result|null>(null);
  const [totals,setTotals] = useState<SourceCount[]>([]);
  const [attempt,setAttempt] = useState(0);
  const [error,setError] = useState(false);
  useEffect(()=>{
    if (!open) return;
    const controller = new AbortController();
    setResult(null); setError(false);
    const query = new URLSearchParams({page:String(page)});
    if (source) query.set("source",source);
    catalogueRequest("admin/leads?" + query, {signal:controller.signal,headers:{"X-Admin-Key":adminKey}})
      .then((data:Result)=>{
        if (controller.signal.aborted) return;
        setResult(data);
        if (data.last_30_days) setTotals(data.last_30_days);
      })
      .catch(()=>{if (!controller.signal.aborted) setError(true);});
    return ()=>controller.abort();
  },[open,page,source,attempt,adminKey]);

  return <details className="quote-leads" onToggle={e=>setOpen(e.currentTarget.open)}>
    <summary>Quote enquiries</summary>
    {open && <>
      {totals.length > 0 && <div className="lead-totals"><h3>Enquiries in the last 30 days</h3>
        <ul>{totals.map(row=><li key={row.source || "none"}>{channel(row.source)} <strong>{row.count}</strong></li>)}</ul></div>}
      <label>Filter enquiries by source <select value={source} onChange={e=>{setSource(e.target.value);setPage(1);}}>
        <option value="">All sources</option>
        {Object.entries(leadSources).map(([key,label])=><option key={key} value={key}>{label}</option>)}
      </select></label>
      {error ? <p role="alert">Could not load enquiries. <button onClick={()=>setAttempt(n=>n+1)}>Try again</button></p>
        : !result ? <p role="status">Loading enquiries…</p>
        : <>
          {!result.items.length && <p>No enquiries to show.</p>}
          {result.items.map(lead=><article key={lead.id} className="lead-entry">
            <small>#{lead.id} · {date.format(new Date(lead.created_at))} · {channel(lead.source)}</small>
            <h3>{lead.name}{lead.company && " · " + lead.company}</h3>
            <p>{categories[lead.category as keyof typeof categories]?.[0] || lead.category}</p>
            <p className="lead-message">{lead.message}</p>
            <a href={"mailto:"+lead.email}>{lead.email}</a>{lead.phone && <> · <a href={"tel:"+lead.phone.replace(/[^\d+]/g,"")}>{lead.phone}</a></>}
          </article>)}
          <PageControls page={page} hasNext={result.has_next} onPage={setPage}/>
        </>}
    </>}
  </details>;
}
