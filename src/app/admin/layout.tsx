import type { Metadata } from "next";
import type { ReactNode } from "react";
import { MotionProvider } from "@/components/ui/MotionProvider";
import { siteUrl } from "@/lib/site";
import { fontVariables } from "../fonts";
import "../globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Espace de pilotage", template: "%s | Kortex Admin" },
  robots: { index: false, follow: false, nocache: true },
};

/** Layout racine de l'admin : mêmes polices et styles que le site, sans bannière cookies ni mesure d'audience. */
export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className={fontVariables}>
      <body>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
