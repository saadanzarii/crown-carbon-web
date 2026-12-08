import { ArrowUpRight } from "lucide-react";

export function Footer({lang}: {lang:"en"|"hi"}) {
  const hi = lang === "hi";
  return <footer className="crown-footer"><div className="shop-width">
    <a href="/" className="footer-brand" aria-label="Crown Carbon Brushes">
      <span className="footer-mark"><img src="/final_logo.svg" width="53" height="53" alt=""/></span>
      <span>CROWN<small>CARBON BRUSHES</small></span>
    </a>
    <div className="footer-links">
      <a href="/#products">{hi?"ब्रश सूची":"Brush catalogue"}</a>
      <a href="/past-orders">{hi?"पिछले ऑर्डर":"Past orders"}</a>
      <a href="mailto:crowncarbonbrush@gmail.com">crowncarbonbrush@gmail.com <ArrowUpRight size={15}/></a>
    </div>
  </div></footer>;
}
