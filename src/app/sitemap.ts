import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { projects } from "@/content/work";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", ...projects.filter((p) => p.kind === "real").map((p) => `/work/${p.slug}`)].map((path) => ({ url: `${site.url}${path}` }));
}
