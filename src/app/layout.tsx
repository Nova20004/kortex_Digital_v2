import type { Metadata } from "next";
import { Caveat, Inter, Patrick_Hand, Plus_Jakarta_Sans } from "next/font/google";
import { CookieBanner } from "@/components/ui/CookieBanner";
import { MotionProvider } from "@/components/ui/MotionProvider";
import { defaultContent } from "@/lib/content";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-caveat",
  display: "swap",
});

const patrick = Patrick_Hand({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-patrick",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.AUTH_URL || "http://localhost:3000"),
  title: defaultContent.seo.title,
  description: defaultContent.seo.description,
  openGraph: {
    title: defaultContent.seo.title,
    description: defaultContent.seo.description,
    locale: "fr_FR",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${inter.variable} ${jakarta.variable} ${caveat.variable} ${patrick.variable}`}>
      <body>
        <MotionProvider>
          {children}
          <CookieBanner />
        </MotionProvider>
      </body>
    </html>
  );
}