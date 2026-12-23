import type { MetadataRoute } from "next";
import { absoluteUrl, siteLocale } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const home = absoluteUrl("/");

  return [
    {
      url: home,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
      alternates: {
        languages: {
          [siteLocale]: home,
          "x-default": home,
        },
      },
    },
  ];
}
