import type {Metadata} from "next";
import QuoteGuide from "./quote-guide";

const title = "How to Request a Replacement Motor Carbon Brush | Crown Carbon Brushes";
const description = "Which carbon brush dimensions, markings and photos to send for a batch quotation from our Mumbai workshop.";
const path = "/guides/carbon-brush-quote";
export const metadata: Metadata = {title, description, alternates:{canonical:path},
  openGraph:{title,description,url:path,images:["/assets/carbon_image/carbonheader.jpeg"]},
  twitter:{card:"summary",title,description,images:["/assets/carbon_image/carbonheader.jpeg"]}};
export default function Page() { return <QuoteGuide/>; }
