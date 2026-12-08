"use client";
import { FormEvent, useRef, useState } from "react";
import { catalogueRequest, categories } from "@/lib/catalogue";
import { dispatchDate, ManagedOrder } from "@/lib/past-orders";

export function DeliveryEditor({adminKey}:{adminKey:string}) {
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");
  const [entries,setEntries]=useState<ManagedOrder[]>([]);
  const [loaded,setLoaded]=useState(false);
  const requestId = useRef("");
  const headers = {"X-Admin-Key": adminKey};
  async function refresh() {
    setEntries(await catalogueRequest("admin/past-orders",{headers}));
    setLoaded(true);
  }
  async function publish(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form=event.currentTarget;
    const data=new FormData(form);
    if (!requestId.current) requestId.current=crypto.randomUUID();
    data.set("request_id",requestId.current);
    setBusy(true);
    try {
      const saved:ManagedOrder=await catalogueRequest("admin/past-orders",{method:"POST",headers,body:data});
      setEntries(previous=>[saved,...previous.filter(item=>item.id!==saved.id)]);
      requestId.current="";
      form.reset();
      setNotice("Order #"+saved.id+" published.");
    } catch(e) {setNotice(e instanceof Error?e.message:"Could not save the order.");}
    finally {setBusy(false);}
  }
  async function remove(order:ManagedOrder) {
    if (!window.confirm("Remove this order and photo from the website?")) return;
    setBusy(true);
    try {
      await catalogueRequest("media/"+order.id,{method:"DELETE",headers});
      setEntries(previous=>previous.filter(item=>item.id!==order.id));
      setNotice("Order removed.");
    } catch(e) {setNotice(e instanceof Error?e.message:"Could not remove this order.");}
    finally {setBusy(false);}
  }
  return <details className="cc-delivery-admin" onToggle={e=>{
    if(e.currentTarget.open && !loaded) refresh().catch(()=>setNotice("Could not load published orders."));
  }}><summary>Past orders</summary><form onSubmit={publish} onChange={()=>{requestId.current="";}}><fieldset disabled={busy}>
    <label>Title<input name="title" required maxLength={160}/></label>
    <label>Category<select name="category" defaultValue="carbon-brushes">{Object.entries(categories).map(([value,labels])=><option key={value} value={value}>{labels[0]}</option>)}</select></label>
    <label>User or customer ID · private, optional<input name="user_id" maxLength={120}/></label>
    <label>Batch size (pieces)<input name="batch_size" type="number" inputMode="numeric" min="1" max="999999999" step="1" required/></label>
    <label>Dispatch month<input name="dispatch_month" type="month" required/></label>
    <label>Description · optional<textarea name="description" rows={2} maxLength={2000}/></label>
    <label>Batch photo<input name="file" type="file" accept="image/jpeg,image/png,image/webp" required/></label>
    <button disabled={busy} className="cc-action">Publish past order</button>
  </fieldset></form>{notice && <p role="status">{notice}</p>}
  <a href="/past-orders">View published orders ↗</a>
  {entries.length>0 && <ul>{entries.map(order=><li key={order.id}><span>#{order.id} · {order.title}<small>{[order.batch_size && order.batch_size.toLocaleString("en-IN")+" pieces",order.dispatch_month && dispatchDate(order.dispatch_month,"en"),order.user_id].filter(Boolean).join(" · ")}</small></span>
    <button disabled={busy} onClick={()=>remove(order)}>Remove</button></li>)}</ul>}</details>;
}
