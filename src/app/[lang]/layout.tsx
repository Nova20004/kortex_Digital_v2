import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnalyticsTracker } from "@/components/analytics/AnalyticsTracker";
import { CookieBanner } from "@/components/ui/CookieBanner";
import { MotionProvider } from "@/components/ui/MotionProvider";
import { isLocale, localeMeta, locales } from "@/i18n/config";
import { LocaleProvider } from "@/i18n/LocaleProvider";
import { getDefaultContent } from "@/lib/content";
import { ogImage, siteName, siteUrl } from "@/lib/site";
import { fontVariables } from "../fonts";
import "../globals.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { seo } = getDefaultContent(lang);
  return {
    metadataBase: new URL(siteUrl),
    title: seo.title,
    description: seo.description,
    openGraph: {
      title: seo.title,
      description: seo.description,
      locale: localeMeta[lang].ogLocale,
      siteName,
      images: [ogImage],
      type: "website",
    },
  };
}

export default async function PublicRootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  return (
    <html lang={localeMeta[lang].htmlLang} className={fontVariables}>
      <body>
        <LocaleProvider locale={lang}>
          <MotionProvider>
            {children}
            <CookieBanner />
            <AnalyticsTracker />
          </MotionProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
