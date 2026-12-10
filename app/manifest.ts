import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "คำนวณต้นทุนเฉลี่ยหุ้น | Stock Average Calculator",
    short_name: "StockCal",
    description: "คำนวณต้นทุนเฉลี่ยต่อหุ้นใหม่เมื่อซื้อหุ้นเพิ่ม ข้อมูลเก็บไว้ในเครื่องของคุณเท่านั้น",
    lang: "th",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: "#171717",
    categories: ["finance", "utilities"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
