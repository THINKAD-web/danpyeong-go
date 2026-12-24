import type { MetadataRoute } from "next";
import { allPracticeParams, getUnitItems, subjectFromSlug } from "@/lib/practice-bank";
import { SITE_URL } from "@/lib/site";

const PAGES = ["/", "/practice", "/play", "/demo", "/pricing", "/terms", "/privacy", "/refund"];

export default function sitemap(): MetadataRoute.Sitemap {
  // 문항이 없는 단원은 404 이므로 뺀다
  const units = allPracticeParams().filter((p) => {
    const subject = subjectFromSlug(p.subject);
    const [term, order] = p.unit.split("-").map(Number);
    return subject && getUnitItems(subject, Number(p.grade), term, order).length > 0;
  });
  return [...PAGES, ...units.map((p) => `/practice/${p.subject}/${p.grade}/${p.unit}`)].map((path) => ({
    url: `${SITE_URL}${path}`,
  }));
}
