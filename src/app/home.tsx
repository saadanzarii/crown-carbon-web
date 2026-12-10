"use client";

import { useEffect, useState } from "react";
import { useSiteMedia } from "@/lib/use-site-media";
import { SampleSection } from "@/components/sections/sample-section";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import {
  ContactSection,
  EnquiryPrefill,
} from "@/components/sections/contact-section";
import { HeroSection } from "@/components/sections/hero-section";
import { ProductsSection } from "@/components/sections/products-section";


import type { CataloguePage, Product } from "@/lib/catalogue";

export default function Home({catalogue, page}: {catalogue: CataloguePage<Product> | null; page: number}) {
  const [lang, setLang] = useState<"en" | "hi">("en");
  const media = useSiteMedia();
  const [enquiryPrefill, setEnquiryPrefill] = useState<EnquiryPrefill | null>(
    null
  );

  useEffect(() => {
    if(window.location.hash === "#past-orders") window.location.replace("/past-orders");
  }, []);
  const handleEnquire = (category: string, message: string) => {
    setEnquiryPrefill({
      category,
      message,
      timestamp: Date.now(),
    });
  };

  return (
    <div lang={lang} className="shop foundry flex flex-col min-h-screen">
      <Header lang={lang} setLang={setLang} />
      <main className="flex-1">
        <HeroSection lang={lang} media={media} />
        <ProductsSection
          lang={lang} catalogue={catalogue} page={page}
          onEnquire={handleEnquire}
        />
        <SampleSection lang={lang}/>
        <ContactSection lang={lang} prefill={enquiryPrefill} />
      </main>
      <Footer lang={lang} />
    </div>
  );
}
