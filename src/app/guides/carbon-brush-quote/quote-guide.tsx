"use client";
import {useState} from "react";
import {Header} from "@/components/layout/header";
import {Footer} from "@/components/layout/footer";

export default function QuoteGuide() {
  const [lang,setLang] = useState<"en"|"hi">("en");
  const hi = lang === "hi";
  const message = hi ? "मुझे कार्बन ब्रश का कोटेशन चाहिए।\nमाप (mm) –\nग्रेड (अगर पता हो) –\nमात्रा –\nडिलीवरी शहर –"
    : "Please quote for replacement carbon brushes.\nSize (mm) –\nGrade (if known) –\nPieces –\nDelivery city –";
  return <div lang={lang} className="shop foundry">
    <Header lang={lang} setLang={setLang}/>
    <main className="brush-quote-guide">
      <a href="/#products">{hi ? "← ब्रश सूची" : "← Brush catalogue"}</a>
      <h1>{hi ? "बदले जाने वाले कार्बन ब्रश का कोटेशन कैसे लें" : "How to request a replacement motor carbon brush"}</h1>
      <p>{hi ? "पुराना ब्रश, स्पेयर या ड्रॉइंग हाथ में है? हमारी मुंबई वर्कशॉप को ये तीन जानकारियाँ भेजें।" : "Have a loose brush, spare or drawing? Send our Mumbai workshop these three details so we can quote for your batch."}</p>
      <ol>
        <li><h2>{hi ? "माप और ग्रेड" : "Block size and grade"}</h2>
          <p>{hi ? "ब्रश की मोटाई, चौड़ाई और लंबाई मिलीमीटर में लिखें। अगर ब्रश घिसा हुआ है, हमें बताएँ। ब्रश या पैकेट पर ग्रेड लिखा हो तो वही भेजें।" : "Give the block thickness, width and length in millimetres. If your sample is worn, tell us. Copy the grade from the brush or its packaging if you can read it."}</p></li>
        <li><h2>{hi ? "ब्रश और तार की तस्वीर" : "Photos of the block and lead"}</h2>
          <p>{hi ? "एक तस्वीर में पूरा ब्रश, तांबे का तार और उसका सिरा दिखाएँ। दूसरी तस्वीर में ब्रश की सतह और उस पर लिखे निशान दिखाएँ।" : "Take one photo showing the whole brush, copper lead and terminal together. Take a second photo of the contact face and any markings. Include the motor make and model if you have them."}</p></li>
        <li><h2>{hi ? "मात्रा और डिलीवरी" : "Batch quantity and delivery"}</h2>
          <p>{hi ? "कितने पीस चाहिए और किस शहर में चाहिए, यह बताएँ। कोई तय तारीख है तो उसे भी लिखें।" : "Tell us how many pieces you need and the delivery city. If the batch is for a planned shutdown, include the date your team needs it."}</p></li>
      </ol>
      <div className="cc-tools"><a className="cc-action" href={"https://wa.me/917400202234?text="+encodeURIComponent(message)}>{hi ? "WhatsApp पर जानकारी भेजें" : "Send details on WhatsApp"}</a>
        <a href="/#contact">{hi ? "कोटेशन फ़ॉर्म खोलें" : "Use the quote form"} ↗</a></div>
    </main><Footer lang={lang}/></div>;
}
