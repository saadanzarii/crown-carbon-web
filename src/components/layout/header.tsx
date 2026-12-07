"use client";
import { Languages, Menu, Phone } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const links = [
  ["/#products", "Carbon brushes", "कार्बन ब्रश"],
  ["/#match", "Our process", "हमारी प्रक्रिया"],
  ["/past-orders", "Past orders", "पिछले ऑर्डर"],
  ["/#contact", "Contact", "संपर्क"],
];

type HeaderProps = { lang: "en" | "hi"; setLang: (lang: "en" | "hi") => void };

export function Header({ lang, setLang }: HeaderProps) {
  const hi = lang === "hi";
  const path = usePathname();
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      if (menu.current?.open && !menu.current.contains(event.target as Node)) menu.current.open = false;
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);
  const navigation = links.map(([href, en, hindi]) =>
    <a key={href} href={href} aria-current={path === href ? "page" : undefined}>{hi ? hindi : en}</a>
  );
  return <header className="shop-head"><div className="shop-width">
    <a href="/" className="shop-brand" aria-label="Crown Carbon Brushes">
      <img src="/final_logo.svg" alt="" width="42" height="42"/>
      <span>CROWN<small>CARBON BRUSHES</small></span>
    </a>
    <nav className="desktop-links" aria-label={hi ? "मुख्य मेनू" : "Main menu"}>{navigation}</nav>
    <div className="shop-actions">
      <button onClick={() => setLang(hi ? "en" : "hi")}><Languages size={17}/>{hi ? "English" : "हिन्दी"}</button>
      <a href="tel:+917400202234" aria-label={hi ? "वर्कशॉप को कॉल करें" : "Call the workshop"}><Phone size={16}/><span>+91 74002 02234</span></a>
      <details ref={menu} className="workshop-menu" onKeyDown={e => {
        if (e.key === "Escape") {e.currentTarget.open = false; e.currentTarget.querySelector("summary")?.focus();}
      }}>
        <summary aria-label={hi ? "मेनू" : "Menu"}><Menu size={22}/></summary>
        <div onClick={() => {if (menu.current) menu.current.open = false;}}>{navigation}</div>
      </details>
    </div>
  </div></header>;
}
