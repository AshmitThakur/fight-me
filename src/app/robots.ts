import type { MetadataRoute } from "next";

/** Search engines may read the maps, but not make them or make us search for posts. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: ["/api/", "/map/new", "/posts"] } };
}
