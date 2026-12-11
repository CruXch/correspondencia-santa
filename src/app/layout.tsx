import type { Metadata } from "next";
import { Cinzel, Courier_Prime, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const courierPrime = Courier_Prime({
  variable: "--font-courier",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "La Correspondencia de Santa | Silent Hill",
  description:
    "Envía tu carta a Santa Pyramid Head desde la niebla de Silent Hill y recibe su postal navideña.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${inter.variable} ${cinzel.variable} ${courierPrime.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#0a0c0e] text-[#f2ece1]">
        {children}
      </body>
    </html>
  );
}
