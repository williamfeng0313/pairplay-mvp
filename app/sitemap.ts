import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base =
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://twolumi.com";

  const routes = [
    "",
    "/daily-secret-question",
    "/ai-message-helper",
    "/journey",
    "/next-hug",
    "/time-zone-date-ideas",
    "/video-call-date-ideas",
    "/open-when",
    "/open-when-letter-ideas",
    "/couple-escape-room",
    "/games",
    "/couple-card-game",
    "/photo-booth",
    "/days-together",
    "/games-for-new-couples",
    "/games-for-married-couples",
    "/would-you-rather-questions-for-couples",
    "/this-or-that-for-couples",
    "/couple-questions",
    "/couple-quiz",
    "/couple-compatibility-test",
    "/long-distance-couple-games",
    "/long-distance-date-ideas",
    "/questions-for-long-distance-couples",
    "/date-night-games",
    "/about",
    "/privacy",
    "/terms",
  ];

  return routes.map((route) => ({
    url: `${base}${route}`,
    changeFrequency:
      route === ""
        ? "weekly"
        : "monthly",
    priority:
      route === ""
        ? 1
        : 0.8,
  }));
}
