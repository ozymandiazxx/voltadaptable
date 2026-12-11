import type { Metadata, Viewport } from "next";
import { Anton, Inter } from "next/font/google";
import "./globals.css";
import { TIENDA } from "@/lib/tienda";

const anton = Anton({ variable: "--font-anton", weight: "400", subsets: ["latin"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITIO_URL || "http://localhost:3000"),
  title: { default: `${TIENDA.nombre} · Zapatillas y ropa deportiva original`, template: `%s · ${TIENDA.nombre}` },
  description: TIENDA.descripcion,
  openGraph: { siteName: TIENDA.nombre, locale: "es_EC", type: "website" },
};

export const viewport: Viewport = { themeColor: "#111111" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${anton.variable} ${inter.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col font-sans">{children}</body>
    </html>
  );
}
