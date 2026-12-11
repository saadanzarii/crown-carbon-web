export const workshopEmail = "saad@crowncarbonbrush.in";
export const workshopMap = "https://www.google.com/maps/place/crown+carbon+brush/data=!4m2!3m1!1s0x0:0x6f760eeeec3d1c6b";

export function brushQuoteChat(lang: "en" | "hi") {
  const message = lang === "hi"
    ? "मुझे कार्बन ब्रश का कोटेशन चाहिए।\nमाप (mm) –\nग्रेड (अगर पता हो) –\nमात्रा –\nडिलीवरी शहर या पिन कोड –"
    : "Please quote for replacement carbon brushes.\nSize (mm) –\nGrade (if known) –\nQuantity –\nDelivery city or PIN code –";

  return "https://wa.me/917400202234?text=" + encodeURIComponent(message);
}
