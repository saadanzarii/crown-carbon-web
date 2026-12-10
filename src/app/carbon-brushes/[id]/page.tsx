import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import { brushPath } from "@/lib/catalogue";
import { publishedBrush, siteUrl } from "@/lib/public-catalogue";
import BrushDetails from "./brush-details";

type Props = {params: Promise<{id:string}>};
const getBrush = cache(async (id: string) => {
  const product = await publishedBrush(id);
  if (!product) notFound();
  return product;
});

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const product = await getBrush((await params).id);
  const title = product.name + " | Crown Carbon Brushes";
  const description = product.description.slice(0, 180);
  const canonical = brushPath(product.id);
  return {title, description, alternates:{canonical},
    openGraph:{title,description,url:canonical,images:[product.image_url]},
    twitter:{card:"summary_large_image",title,description,images:[product.image_url]}};
}

export default async function BrushPage({params}: Props) {
  const product = await getBrush((await params).id);
  const structured = {"@context":"https://schema.org","@type":"Product",name:product.name,
    description:product.description, image:new URL(product.image_url,siteUrl).href,
    url:siteUrl+brushPath(product.id),brand:{"@type":"Brand",name:"Crown Carbon Brushes"}};
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structured).replace(/</g,"\\u003c")}}/>
    <BrushDetails product={product}/></>;
}
