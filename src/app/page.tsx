import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Home from "./home";
import { workshopMap } from "@/lib/workshop";
import { cataloguePath } from "@/lib/catalogue";
import { publishedBrushes, siteUrl } from "@/lib/public-catalogue";

type Props = {searchParams: Promise<{page?: string | string[]}>};
function pageNumber(value: string | string[] | undefined) {
  if (value === undefined) return 1;
  if (typeof value !== "string" || !/^[1-9]\d{0,6}$/.test(value) || Number(value) > 1_000_000) notFound();
  return Number(value);
}
const title = "Industrial Carbon Brush Manufacturer in Mumbai | Crown Carbon Brushes";
const description = "Industrial carbon brushes made in Malad, Mumbai, with dispatch across India. Send your brush photo, dimensions and batch quantity for a quote from the workshop.";

export async function generateMetadata({searchParams}: Props): Promise<Metadata> {
  const page = pageNumber((await searchParams).page);
  const pageTitle = page === 1 ? title : `Industrial Carbon Brush Catalogue · Page ${page} | Crown Carbon Brushes`;
  return {title:pageTitle, description, alternates:{canonical:cataloguePath(page)},
    openGraph:{title:pageTitle,description,url:cataloguePath(page),images:["/og-image.png"]},
    twitter:{card:"summary_large_image",title:pageTitle,description,images:["/og-image.png"]}};
}

const workshop = {
  "@context":"https://schema.org", "@type":"LocalBusiness", "@id":siteUrl + "/#workshop",
  name:"Crown Carbon Brushes", url:siteUrl, telephone:"+917400202234",
  email:"crowncarbonbrush@gmail.com", image:siteUrl + "/og-image.png",
  address:{"@type":"PostalAddress",streetAddress:"Malad West",addressLocality:"Mumbai",addressRegion:"Maharashtra",postalCode:"400095",addressCountry:"IN"},
  areaServed:"India", hasMap:workshopMap, description,
};

export default async function Page({searchParams}: Props) {
  const page = pageNumber((await searchParams).page);
  const catalogue = await publishedBrushes(page).catch(() => null);
  if (catalogue && !catalogue.items.length && page > 1) notFound();
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(workshop)}}/>
    <Home page={page} catalogue={catalogue}/></>;
}
